/**
 * Integration tests for /api/tasks  (UUID edition)
 */
const request = require('supertest');
const app     = require('../app');

const unique   = Date.now();
const email    = `tasks_${unique}@example.com`;
const password = 'secret123';

let token;
let taskId;    // UUID
let subTaskId; // UUID

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ workspaceName: `WS_Tasks_${unique}`, name: 'Tester', email, password });
  expect(res.status).toBe(201);
  token = res.body.token;
});

describe('POST /api/tasks', () => {
  it('creates a top-level task and returns a UUID id', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Parent task', description: 'A test task', status: 'Todo' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Parent task');
    expect(res.body.id).toMatch(UUID_RE);
    expect(res.body.parent_id).toBeNull();
    taskId = res.body.id;
  });

  it('rejects task creation without a title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'no title' });
    expect(res.status).toBe(422);
  });

  it('rejects invalid parentId (not a UUID)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Bad parent', parentId: '12345' });
    expect(res.status).toBe(422);
  });
});

describe('GET /api/tasks', () => {
  it('lists tasks for the workspace', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].id).toMatch(UUID_RE);
  });

  it('filters by status=Todo', async () => {
    const res = await request(app)
      .get('/api/tasks?status=Todo')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    res.body.data.forEach((t) => expect(t.status).toBe('Todo'));
  });
});

describe('Business rule: cannot mark Done with open sub-tasks', () => {
  it('creates a sub-task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Sub-task', status: 'Todo', parentId: taskId });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(UUID_RE);
    expect(res.body.parent_id).toBe(taskId);
    subTaskId = res.body.id;
  });

  it('rejects marking parent Done while sub-task is open (409)', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Done' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/open sub-tasks/i);
  });

  it('allows marking parent Done after sub-task is closed', async () => {
    // Close sub-task first
    await request(app)
      .patch(`/api/tasks/${subTaskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Done' });

    const res = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Done' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Done');
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('rejects non-UUID id with 422', async () => {
    const res = await request(app)
      .delete('/api/tasks/not-a-uuid')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(422);
  });

  it('deletes the task (204)', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it('returns 404 for deleted task', async () => {
    const res = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
