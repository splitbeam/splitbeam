import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.ts';
import { signUp } from './helpers.ts';

const user = { name: 'Sam', email: 'sam@example.com', password: 'longenough' };

describe('auth', () => {
  it('signs up, and the session works for /auth/me', async () => {
    const agent = request.agent(app);

    const signup = await agent.post('/auth/signup').send(user);
    expect(signup.status).toBe(201);
    expect(signup.body.user.email).toBe('sam@example.com');

    // the agent sends the session cookie it just received
    const me = await agent.get('/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('sam@example.com');
  });

  it('creates a first project, with the new user as admin', async () => {
    const agent = await signUp('Jon Smith', 'jon@example.com');
    const { projects } = (await agent.get('/projects').expect(200)).body;
    expect(projects).toHaveLength(1);
    expect(projects[0]).toMatchObject({ name: "Jon's project", role: 'admin' });
  });

  it('rejects /auth/me without a session', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it('rejects a wrong password', async () => {
    await request(app).post('/auth/signup').send(user);

    const res = await request(app)
      .post('/auth/login')
      .send({ email: user.email, password: 'wrong-password' });

    expect(res.status).toBe(401);
  });
});