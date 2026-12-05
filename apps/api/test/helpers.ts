import request from 'supertest';
import { app } from '../src/app.ts';

export async function signUp(name: string, email: string) {
  const agent = request.agent(app);
  await agent.post('/auth/signup').send({ name, email, password: 'longenough' }).expect(201);
  return agent;
}

/**
 * A logged-in user with a project, a goal "purchase", and a running experiment
 * "checkout" (default variants control and variant-b) measuring that goal.
 */
export async function createRunningExperiment() {
  const agent = await signUp('Sam', 'sam@example.com');

  const project = (await agent.post('/projects').send({ name: 'Sam shop' }).expect(201)).body.project;
  const [environment] = (await agent.get(`/projects/${project.id}/environments`).expect(200)).body.environments;

  const goal = (
    await agent.post(`/projects/${project.id}/goals`).send({ key: 'purchase', name: 'Purchase' }).expect(201)
  ).body.goal;

  const experiment = (
    await agent
      .post(`/projects/${project.id}/experiments`)
      .send({ key: 'checkout', name: 'Checkout', environmentId: environment.id })
      .expect(201)
  ).body.experiment;

  await agent
    .put(`/projects/${project.id}/experiments/${experiment.id}/goals`)
    .send({ goals: [{ goalId: goal.id, isPrimary: true }] })
    .expect(200);

  await agent
    .post(`/projects/${project.id}/experiments/${experiment.id}/status`)
    .send({ status: 'running' })
    .expect(200);

  return { agent, projectId: project.id, experimentId: experiment.id, apiKey: environment.api_key };
}