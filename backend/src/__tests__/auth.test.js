/**
 * Integration tests for /api/auth  (UUID edition)
 * Requires a running PostgreSQL database configured via .env
 * Run: npm test
 */
const request = require('supertest');
const app     = require('../app');

const unique   = Date.now();
const email    = `test_${unique}@example.com`;
const password = 'secret123';
const workspaceName = `WS_${unique}`;

let token;
let workspaceId; // UUID

describe('POST /api/auth/register', () => {
  it('creates a new workspace and user, returns JWT', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ workspaceName, name: 'Tester', email, password });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe(email);
    // id should be a UUID
    expect(res.body.user.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(res.body.user.workspaceId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    token       = res.body.token;
    workspaceId = res.body.user.workspaceId;
  });

  it('rejects missing email with 422', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ workspaceName: 'X', name: 'X', password: 'abc123' });
    expect(res.status).toBe(422);
  });

  it('rejects short password with 422', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ workspaceName: 'X', name: 'X', email: `x_${unique}@x.com`, password: '12' });
    expect(res.status).toBe(422);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with valid credentials (no workspace name)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.workspaceName).toBe(workspaceName);
  });

  it('logs in with correct workspace name', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password, workspaceName });

    expect(res.status).toBe(200);
    expect(res.body.user.workspaceId).toBe(workspaceId);
  });

  it('rejects wrong workspace name with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password, workspaceName: 'NonExistentWorkspace_xyz' });
    expect(res.status).toBe(401);
  });

  it('rejects wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('returns current user when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(email);
    expect(res.body.workspaceName).toBe(workspaceName);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
