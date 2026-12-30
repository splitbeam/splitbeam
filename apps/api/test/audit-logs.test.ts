import { describe, expect, it } from 'vitest';
import { createRunningExperiment, signUp } from './helpers.ts';

describe('GET /projects/:id/audit-logs', () => {
  it('filters by type', async () => {
    const { agent, projectId } = await createRunningExperiment();

    const goals = (await agent.get(`/projects/${projectId}/audit-logs?type=goals`).expect(200)).body.auditLogs;
    expect(goals.length).toBeGreaterThan(0);
    expect(goals.every((log: { entity_type: string }) => log.entity_type === 'goal')).toBe(true);

    const experiments = (await agent.get(`/projects/${projectId}/audit-logs?type=experiments`).expect(200)).body
      .auditLogs;
    expect(experiments.every((log: { entity_type: string }) => ['experiment', 'folder'].includes(log.entity_type))).toBe(
      true,
    );
  });

  it('filters by person', async () => {
    const { agent, projectId } = await createRunningExperiment();

    const mine = (await agent.get(`/projects/${projectId}/audit-logs?user=sam@example.com`).expect(200)).body.auditLogs;
    expect(mine.length).toBeGreaterThan(0);

    const nobody = (await agent.get(`/projects/${projectId}/audit-logs?user=nobody@example.com`).expect(200)).body
      .auditLogs;
    expect(nobody).toEqual([]);
  });

  it('rejects an unknown type', async () => {
    const { agent, projectId } = await createRunningExperiment();
    await agent.get(`/projects/${projectId}/audit-logs?type=nope`).expect(400);
  });

  it('lists the people who made changes', async () => {
    const { agent, projectId } = await createRunningExperiment();
    const { people } = (await agent.get(`/projects/${projectId}/audit-logs/people`).expect(200)).body;
    expect(people).toEqual([{ email: 'sam@example.com', name: 'Sam' }]);
  });

  it("doesn't show another project's people", async () => {
    const { projectId } = await createRunningExperiment();
    const stranger = await signUp('Jon', 'jon@example.com');
    await stranger.get(`/projects/${projectId}/audit-logs/people`).expect(404);
  });
});
