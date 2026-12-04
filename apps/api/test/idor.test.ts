import { describe, expect, it } from 'vitest';
import { signUp } from './helpers.ts';

describe('project isolation (IDOR)', () => {
  it("a user can't read another user's project or experiment", async () => {
    // Sam: a project with one experiment
    const sam = await signUp('Sam', 'sam@example.com');
    const samProject = (await sam.post('/projects').send({ name: 'Sam shop' }).expect(201)).body.project;
    const samEnvs = (await sam.get(`/projects/${samProject.id}/environments`).expect(200)).body.environments;
    const samExperiment = (
      await sam
        .post(`/projects/${samProject.id}/experiments`)
        .send({ key: 'checkout', name: 'Checkout', environmentId: samEnvs[0].id })
        .expect(201)
    ).body.experiment;

    // Jon: his own project
    const jon = await signUp('Jon', 'jon@example.com');
    const jonProject = (await jon.post('/projects').send({ name: 'Jon shop' }).expect(201)).body.project;

    // Jon asks for Sam's project directly → 404, not 403
    await jon.get(`/projects/${samProject.id}`).expect(404);

    // Jon asks for Sam's experiment through HIS OWN project → 404
    await jon.get(`/projects/${jonProject.id}/experiments/${samExperiment.id}`).expect(404);

    // Sam can still read it
    await sam.get(`/projects/${samProject.id}/experiments/${samExperiment.id}`).expect(200);
  });
});