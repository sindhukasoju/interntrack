// Checks request handling that happens before any database access:
// routing, JSON parsing, request validation and the auth guard.
// Runs without MongoDB.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'unit-test-secret';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');

describe('basic routing', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('unknown routes return a JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, message: 'Route not found: GET /api/does-not-exist' });
  });

  it('malformed JSON returns 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Request body is not valid JSON');
  });
});

describe('auth request validation', () => {
  it('register with an empty body lists every missing field', async () => {
    const res = await request(app).post('/api/auth/register').send({});
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field).sort();
    expect(fields).toEqual(['email', 'name', 'password']);
  });

  it('register rejects an invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'not-an-email', password: 'secret123' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual([{ field: 'email', message: 'Please provide a valid email' }]);
  });

  it('register rejects a short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'asha@example.com', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('password');
  });

  it('login requires a password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'asha@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('password');
  });
});

describe('protected routes', () => {
  it('reject requests without a token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('reject a malformed token', async () => {
    const res = await request(app)
      .get('/api/applications')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('reject a token signed with a different secret', async () => {
    const forged = jwt.sign({ id: '64b7f0c2a1b2c3d4e5f60718' }, 'some-other-secret');
    const res = await request(app).get('/api/applications').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('reject an expired token', async () => {
    const expired = jwt.sign({ id: '64b7f0c2a1b2c3d4e5f60718' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/expired/);
  });

  it('reject a non-Bearer scheme', async () => {
    const res = await request(app).get('/api/applications').set('Authorization', 'Basic abc');
    expect(res.status).toBe(401);
  });
});
