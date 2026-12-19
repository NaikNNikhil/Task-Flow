import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongo;
let token;
let otherToken;
process.env.JWT_SECRET = 'test-secret-with-enough-entropy-for-jest';

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await mongoose.connection.dropDatabase();
  const first = await request(app).post('/api/auth/register').send({ name: 'Alex Morgan', email: 'alex@example.com', password: 'strong-pass-123' });
  token = first.body.data.token;
  const second = await request(app).post('/api/auth/register').send({ name: 'Sam Taylor', email: 'sam@example.com', password: 'another-pass-123' });
  otherToken = second.body.data.token;
});

describe('authentication', () => {
  test('registers a new user and returns only public profile fields', async () => {
    const response = await request(app).post('/api/auth/register').send({ name: 'Jordan Lee', email: 'jordan@example.com', password: 'secure-pass-456' });
    expect(response.status).toBe(201);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user).toEqual(expect.objectContaining({ name: 'Jordan Lee', email: 'jordan@example.com' }));
    expect(response.body.data.user).not.toHaveProperty('password');
  });
  test('registers and logs in without exposing a password hash', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'alex@example.com', password: 'strong-pass-123' });
    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user).not.toHaveProperty('password');
  });
  test('rejects invalid credentials', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'alex@example.com', password: 'wrong-pass' });
    expect(response.status).toBe(401);
  });
  test('rejects invalid registration input', async () => {
    const response = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '123' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toBeDefined();
    expect((await request(app).post('/api/auth/register').send(null)).status).toBe(400);
  });
});

describe('personal tasks', () => {
  test('requires a valid bearer token', async () => {
    expect((await request(app).get('/api/tasks')).status).toBe(401);
  });
  test('creates and lists a task with title search and status filters', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Plan the launch', priority: 'High', status: 'Pending' });
    expect(created.status).toBe(201);
    const found = await request(app).get('/api/tasks?search=launch&status=Pending').set('Authorization', `Bearer ${token}`);
    expect(found.body.data.tasks).toHaveLength(1);
    expect((await request(app).get('/api/tasks?search=launch').set('Authorization', `Bearer ${otherToken}`)).body.data.tasks).toHaveLength(0);
  });
  test('updates and deletes a task', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Write a brief' });
    const id = created.body.data.task._id;
    const updated = await request(app).patch(`/api/tasks/${id}`).set('Authorization', `Bearer ${token}`).send({ status: 'Completed', title: 'Write the brief' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.task.status).toBe('Completed');
    expect((await request(app).delete(`/api/tasks/${id}`).set('Authorization', `Bearer ${token}`)).status).toBe(200);
    expect((await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`)).body.data.tasks).toHaveLength(0);
  });
  test('prevents access to another user task and rejects invalid input', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Private task' });
    const crossUser = await request(app).patch(`/api/tasks/${created.body.data.task._id}`).set('Authorization', `Bearer ${otherToken}`).send({ status: 'Completed' });
    expect(crossUser.status).toBe(404);
    const invalid = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: '' });
    expect(invalid.status).toBe(400);
    expect((await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send(null)).status).toBe(400);
  });
});
