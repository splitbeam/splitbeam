import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.ts';
import { pool } from '../src/db.ts';
import { createRunningExperiment } from './helpers.ts';

describe('event ingestion', () => {
  it('stores a conversion once, even when the same eventId is sent twice', async () => {
    const { apiKey } = await createRunningExperiment();

    const batch = {
      conversions: [
        {
          eventId: '11111111-1111-4111-8111-111111111111',
          userId: 'visitor-1',
          goalKey: 'purchase',
          value: 10,
          occurredAt: new Date().toISOString(),
        },
      ],
    };

    // the SDK retries the same batch
    await request(app).post('/api/v1/events').set('Authorization', `Bearer ${apiKey}`).send(batch).expect(200);
    await request(app).post('/api/v1/events').set('Authorization', `Bearer ${apiKey}`).send(batch).expect(200);

    const { rows } = await pool.query('SELECT count(*)::int AS count FROM conversions');
    expect(rows[0].count).toBe(1);
  });
});

  it('counts a conversion only if it happened after the first exposure', async () => {
    const { agent, projectId, experimentId, apiKey } = await createRunningExperiment();
    const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

    await request(app)
      .post('/api/v1/events')
      .set('Authorization', `Bearer ${apiKey}`)
      .send({
        exposures: [
          { userId: 'visitor-1', experimentKey: 'checkout', variantKey: 'control', occurredAt: minutesAgo(5) },
          { userId: 'visitor-2', experimentKey: 'checkout', variantKey: 'control', occurredAt: minutesAgo(5) },
        ],
        conversions: [
          // visitor-1 bought BEFORE seeing the experiment → must not count
          { eventId: crypto.randomUUID(), userId: 'visitor-1', goalKey: 'purchase', occurredAt: minutesAgo(10) },
          // visitor-2 bought AFTER seeing it → counts
          { eventId: crypto.randomUUID(), userId: 'visitor-2', goalKey: 'purchase', occurredAt: minutesAgo(1) },
        ],
      })
      .expect(200);

    const res = await agent.get(`/projects/${projectId}/experiments/${experimentId}/results`).expect(200);
    const control = res.body.results.variants.find((v: { key: string }) => v.key === 'control');

    expect(control.visitors).toBe(2);
    expect(control.conversions).toBe(1);
  });