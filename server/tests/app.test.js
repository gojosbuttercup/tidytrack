import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { Task } from '../src/models/Task.js';

describe('TidyTrack API', () => {
  it('reports service health even when MongoDB is not configured', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ ok: true, service: 'tidytrack-api' });
  });

  it('returns a useful error for an unknown route', async () => {
    const response = await request(app).get('/api/nope');
    expect(response.status).toBe(404);
    expect(response.body.error).toContain('Route not found');
  });

  it('does not hide database availability problems', async () => {
    const response = await request(app).get('/api/tasks');
    expect([200, 503]).toContain(response.status);
    if (response.status === 503) expect(response.body.error).toContain('Database is not connected');
  });

  it('enforces the task rules before persistence', async () => {
    const task = new Task({ title: 'x', priority: 'Urgent' });
    await expect(task.validate()).rejects.toMatchObject({ name: 'ValidationError' });
    expect(task.errors.title.message).toContain('at least 3 characters');
    expect(task.errors.priority.message).toContain('`Urgent` is not a valid enum value');
  });
});
