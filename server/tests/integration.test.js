import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { Task } from '../src/models/Task.js';

let mongoServer;

describe('TidyTrack task workflow with MongoDB', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 120000);

  beforeEach(async () => {
    await Task.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('creates, lists, filters, updates, and deletes a task', async () => {
    const created = await request(app).post('/api/tasks').send({
      title: 'Replace hallway lightbulb',
      description: 'Use a warm LED bulb.',
      category: 'Maintenance',
      priority: 'High',
      status: 'Todo',
      dueDate: '2030-01-02',
    });

    expect(created.status).toBe(201);
    expect(created.body.task.title).toBe('Replace hallway lightbulb');
    expect(created.body.task.completedAt).toBeNull();

    const filtered = await request(app).get('/api/tasks?priority=High&search=hallway');
    expect(filtered.status).toBe(200);
    expect(filtered.body.tasks).toHaveLength(1);

    const updated = await request(app)
      .patch(`/api/tasks/${created.body.task._id}`)
      .send({ status: 'Completed' });
    expect(updated.status).toBe(200);
    expect(updated.body.task.status).toBe('Completed');
    expect(updated.body.task.completedAt).toBeTruthy();

    const removed = await request(app).delete(`/api/tasks/${created.body.task._id}`);
    expect(removed.status).toBe(204);

    const remaining = await request(app).get('/api/tasks');
    expect(remaining.body.tasks).toHaveLength(0);
  });

  it('rejects invalid task data with validation details', async () => {
    const response = await request(app).post('/api/tasks').send({ title: 'x', priority: 'Urgent' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
    expect(response.body.details).toEqual(expect.arrayContaining([
      'Title must be at least 3 characters',
      '`Urgent` is not a valid enum value for path `priority`.',
    ]));
  });

  it('returns a client error for malformed task ids', async () => {
    const response = await request(app).patch('/api/tasks/not-a-mongo-id').send({ status: 'Completed' });
    expect(response.status).toBe(400);
    expect(response.body.error).toContain('invalid');
  });
});
