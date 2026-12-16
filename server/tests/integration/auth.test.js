// End-to-end tests for /api/auth against a real (in-memory) MongoDB.
const request = require('supertest');
const db = require('../helpers/db');
const app = require('../../src/app');
const User = require('../../src/models/User');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const asha = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without the password', async () => {
    const res = await request(app).post('/api/auth/register').send(asha);

    expect(res.status).toBe(201);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ name: 'Asha Rao', email: 'asha@example.com' });
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('stores a bcrypt hash, not the plain password', async () => {
    await request(app).post('/api/auth/register').send(asha);
    const saved = await User.findOne({ email: asha.email }).select('+password');
    expect(saved.password).not.toBe(asha.password);
    expect(saved.password).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a duplicate email, ignoring letter case', async () => {
    await request(app).post('/api/auth/register').send(asha);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...asha, email: 'ASHA@example.com' });
    expect(res.status).toBe(409);
    expect(await User.countDocuments()).toBe(1);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(asha);
  });

  it('logs in with the right password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'Asha@Example.com', password: asha.password });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  it('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: asha.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('gives the same message for an unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'whatever1' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});

describe('GET /api/auth/me', () => {
  it('returns the logged-in user', async () => {
    const { body } = await request(app).post('/api/auth/register').send(asha);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.data.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(asha.email);
  });

  it('rejects a token whose user was deleted', async () => {
    const { body } = await request(app).post('/api/auth/register').send(asha);
    await User.deleteMany({});
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.data.token}`);
    expect(res.status).toBe(401);
  });
});
