import type pg from 'pg';
import type { ConversionInput, ExposureInput } from './events.schemas.ts';
import { withTransaction } from '../../db.ts';

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Applies the time rules:
 * - in the future (customer's clock runs ahead) → use the server's time
 * - older than 24 hours → null, meaning reject
 * - otherwise → keep the real time
 */
function normalizeTime(occurredAt: string, now: Date): string | null {
  const time = new Date(occurredAt);
  if (time > now) return now.toISOString();
  if (now.getTime() - time.getTime() > MAX_AGE_MS) return null;
  return time.toISOString();
}

export async function ingestExposures(
  client: pg.PoolClient,
  environmentId: number,
  exposures: ExposureInput[],
  now: Date,
) {
  if (exposures.length === 0) return { accepted: 0, rejected: 0 };

  // 1. Look up every experiment key in the batch, in this environment,
  //    running only, with its variants
  const experimentKeys = [...new Set(exposures.map((e) => e.experimentKey))];
  const { rows: found } = await client.query(
    `SELECT e.id AS experiment_id, e.key AS experiment_key,
            v.id AS variant_id,    v.key AS variant_key
     FROM experiments e
     JOIN variants v ON v.experiment_id = e.id
     WHERE e.environment_id = $1
       AND e.key = ANY($2::text[])
       AND e.status = 'running'
       AND e.archived_at IS NULL`,
    [environmentId, experimentKeys],
  );

  const lookup = new Map<string, { experimentId: number; variantId: number }>();
  for (const row of found) {
    lookup.set(`${row.experiment_key}:${row.variant_key}`, {
      experimentId: row.experiment_id,
      variantId: row.variant_id,
    });
  }

  // 2. Keep valid exposures; within the batch, keep the earliest per user + experiment
  const earliest = new Map<string, { experiment_id: number; variant_id: number; user_id: string; occurred_at: string }>();
  let rejected = 0;

  for (const exposure of exposures) {
    const match = lookup.get(`${exposure.experimentKey}:${exposure.variantKey}`);
    const occurredAt = normalizeTime(exposure.occurredAt, now);

    if (!match || !occurredAt) {
      rejected++;
      continue;
    }

    const key = `${match.experimentId}:${exposure.userId}`;
    const existing = earliest.get(key);
    if (!existing || occurredAt < existing.occurred_at) {
      earliest.set(key, {
        experiment_id: match.experimentId,
        variant_id: match.variantId,
        user_id: exposure.userId,
        occurred_at: occurredAt,
      });
    }
  }

  // 3. Insert; on a repeat, move the time earlier only if the new one is earlier
  const rows = [...earliest.values()];
  if (rows.length > 0) {
    await client.query(
      `INSERT INTO exposures (environment_id, experiment_id, variant_id, user_id, occurred_at)
       SELECT $1, x.experiment_id, x.variant_id, x.user_id, x.occurred_at
       FROM jsonb_to_recordset($2::jsonb)
         AS x(experiment_id bigint, variant_id bigint, user_id text, occurred_at timestamptz)
       ON CONFLICT (experiment_id, user_id) DO UPDATE
         SET occurred_at = EXCLUDED.occurred_at
         WHERE EXCLUDED.occurred_at < exposures.occurred_at`,
      [environmentId, JSON.stringify(rows)],
    );
  }

  return { accepted: exposures.length - rejected, rejected };
}

async function ingestConversions(
  client: pg.PoolClient,
  environmentId: number,
  projectId: number,
  conversions: ConversionInput[],
  now: Date,
) {
  if (conversions.length === 0) return { accepted: 0, rejected: 0 };

  // 1. Look up every goal key in the batch, in this project
  const goalKeys = [...new Set(conversions.map((c) => c.goalKey))];
  const { rows: found } = await client.query(
    'SELECT id, key FROM goals WHERE project_id = $1 AND key = ANY($2::text[])',
    [projectId, goalKeys],
  );
  const goalIds = new Map<string, number>(found.map((row) => [row.key, row.id]));

  // 2. Keep valid conversions
  const rows = [];
  let rejected = 0;

  for (const c of conversions) {
    const goalId = goalIds.get(c.goalKey);
    const occurredAt = normalizeTime(c.occurredAt, now);

    if (!goalId || !occurredAt) {
      rejected++;
      continue;
    }

    rows.push({
      event_id: c.eventId,
      goal_id: goalId,
      user_id: c.userId,
      value: c.value ?? null,
      occurred_at: occurredAt,
    });
  }

  // 3. Insert; a repeated event_id in this environment is skipped
  if (rows.length > 0) {
    await client.query(
      `INSERT INTO conversions (project_id, environment_id, event_id, goal_id, user_id, value, occurred_at)
       SELECT $1, $2, x.event_id, x.goal_id, x.user_id, x.value, x.occurred_at
       FROM jsonb_to_recordset($3::jsonb)
         AS x(event_id uuid, goal_id bigint, user_id text, value numeric, occurred_at timestamptz)
       ON CONFLICT (environment_id, event_id) DO NOTHING`,
      [projectId, environmentId, JSON.stringify(rows)],
    );
  }

  return { accepted: conversions.length - rejected, rejected };
}

export async function ingestEvents(
  environmentId: number,
  input: { exposures: ExposureInput[]; conversions: ConversionInput[] },
) {
  const now = new Date();

  return withTransaction(async (client) => {
    const { rows: [environment] } = await client.query(
      'SELECT project_id FROM environments WHERE id = $1',
      [environmentId],
    );

    const exposures = await ingestExposures(client, environmentId, input.exposures, now);
    const conversions = await ingestConversions(client, environmentId, environment.project_id, input.conversions, now);

    return { exposures, conversions };
  });
}