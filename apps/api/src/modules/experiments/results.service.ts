import { pool } from '../../db.ts';
import { AppError } from '../../lib/errors.ts';
import { HttpStatus } from '../../lib/http-status.ts';
import { analyzeExperiment } from '@splitbeam/stats-engine';

export async function getResults(projectId: number, experimentId: number) {
  // 1. The experiment, scoped by project
  const { rows: [experiment] } = await pool.query(
    'SELECT id, key, name, status FROM experiments WHERE id = $1 AND project_id = $2',
    [experimentId, projectId],
  );

  if (!experiment) {
    throw new AppError(HttpStatus.NOT_FOUND, 'EXPERIMENT_NOT_FOUND', 'Experiment not found');
  }

  // 2. Its primary goal
  const { rows: [goal] } = await pool.query(
    `SELECT g.id, g.key, g.name
     FROM experiment_goals eg
     JOIN goals g ON g.id = eg.goal_id
     WHERE eg.experiment_id = $1 AND eg.is_primary`,
    [experimentId],
  );

  if (!goal) {
    throw new AppError(HttpStatus.CONFLICT, 'NO_PRIMARY_GOAL', 'This experiment has no primary goal');
  }

   // 3. Visitors and converted visitors per variant
  const { rows: counts } = await pool.query(
    `SELECT
         v.key        AS variant_key,
         v.is_control,
         count(exposed_users.user_id)                                    AS visitors,
         count(exposed_users.user_id) FILTER (WHERE exposed_users.converted) AS conversions
     FROM variants v
     LEFT JOIN (
         SELECT
             e.variant_id,
             e.user_id,
             EXISTS (
                 SELECT 1
                 FROM conversions c
                 WHERE c.environment_id = e.environment_id
                   AND c.user_id        = e.user_id
                   AND c.goal_id        = $2
                   AND c.occurred_at   >= e.occurred_at
             ) AS converted
         FROM exposures e
         WHERE e.experiment_id = $1
     ) exposed_users ON exposed_users.variant_id = v.id
     WHERE v.experiment_id = $1
     GROUP BY v.id
     ORDER BY v.position`,
    [experimentId, goal.id],
  );

  // 4. Compare each variant with the control
  const control = counts.find((row) => row.is_control);
  const others = counts.filter((row) => !row.is_control);

if (!control) {
    throw new AppError(HttpStatus.CONFLICT, 'NO_CONTROL_VARIANT', 'This experiment has no control variant');
  }

  const stats = analyzeExperiment(
    { variantKey: control.variant_key, visitors: control.visitors, conversions: control.conversions },
    others.map((row) => ({ variantKey: row.variant_key, visitors: row.visitors, conversions: row.conversions })),
  );

  // 5. One entry per variant: its counts plus its statistics
  const variants = counts.map((row) => {
    const result = stats.find((s) => s.variantKey === row.variant_key);
    return {
      key: row.variant_key,
      isControl: row.is_control,
      visitors: row.visitors,
      conversions: row.conversions,
      conversionRate: result?.conversionRate,
      relativeLift: result?.relativeLift,
      pValue: result?.pValue,
      isSignificant: result?.isSignificant,
      confidenceInterval: [result?.confidenceIntervalLower, result?.confidenceIntervalUpper],
    };
  });

  return { experiment, goal, variants };
}