// End-to-end tests for /api/applications against a real (in-memory) MongoDB.
const request = require('supertest');
const mongoose = require('mongoose');
const db = require('../helpers/db');
const app = require('../../src/app');
const Application = require('../../src/models/Application');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

// Registers a user and returns a helper that sends authenticated requests as them.
async function loginAs(name) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email: `${name.toLowerCase()}@example.com`, password: 'secret123' });
  const token = res.body.data.token;
  const auth = (req) => req.set('Authorization', `Bearer ${token}`);
  return {
    userId: res.body.data.user._id,
    get: (url) => auth(request(app).get(url)),
    post: (url, body) => auth(request(app).post(url)).send(body),
    patch: (url, body) => auth(request(app).patch(url)).send(body),
    del: (url) => auth(request(app).delete(url)),
  };
}

function daysFromNow(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD in UTC, matching how the API stores dates
}

describe('creating applications', () => {
  it('saves the application for the logged-in user', async () => {
    const asha = await loginAs('Asha');
    const res = await asha.post('/api/applications', {
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      status: 'Assessment',
      stipend: 30000,
      deadline: '2026-12-18',
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ company: 'Frigga Cloud Labs', status: 'Assessment', priority: 'Medium', stipend: 30000 });
    expect(res.body.data.statusHistory).toHaveLength(1);

    const saved = await Application.findById(res.body.data._id);
    expect(saved.user.toString()).toBe(asha.userId);
    expect(saved.deadline.toISOString()).toBe('2026-12-18T00:00:00.000Z');
  });

  it('saves a valid priority when provided', async () => {
    const asha = await loginAs('Asha');
    const res = await asha.post('/api/applications', {
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      priority: 'High',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.priority).toBe('High');

    const saved = await Application.findById(res.body.data._id);
    expect(saved.priority).toBe('High');
  });

  it('rejects an invalid priority with 400', async () => {
    const asha = await loginAs('Asha');
    const res = await asha.post('/api/applications', {
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      priority: 'Urgent',
    });

    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(['priority']);
    expect(await Application.countDocuments()).toBe(0);
  });

  it('ignores a "user" field in the body (cannot create for someone else)', async () => {
    const asha = await loginAs('Asha');
    const ravi = await loginAs('Ravi');
    const res = await asha.post('/api/applications', { company: 'X', role: 'Y', user: ravi.userId });
    const saved = await Application.findById(res.body.data._id);
    expect(saved.user.toString()).toBe(asha.userId);
  });

  it('returns field errors for invalid input', async () => {
    const asha = await loginAs('Asha');
    const res = await asha.post('/api/applications', { company: '', role: 'Intern', jobLink: 'not a url' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field).sort()).toEqual(['company', 'jobLink']);
    expect(await Application.countDocuments()).toBe(0);
  });
});

describe('listing applications', () => {
  let asha;

  beforeEach(async () => {
    asha = await loginAs('Asha');
    const ravi = await loginAs('Ravi');
    await asha.post('/api/applications', { company: 'Zomato', role: 'Backend Intern', status: 'Applied' });
    await asha.post('/api/applications', { company: 'Atlassian', role: 'C++ Developer Intern', status: 'Interview' });
    await asha.post('/api/applications', { company: 'Google', role: 'STEP Intern', status: 'Applied' });
    await ravi.post('/api/applications', { company: 'Ravi Corp', role: 'Intern' });
  });

  it('only returns the user\'s own applications', async () => {
    const res = await asha.get('/api/applications');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(3);
    expect(res.body.data.map((a) => a.company)).not.toContain('Ravi Corp');
  });

  it('filters by status', async () => {
    const res = await asha.get('/api/applications?status=Applied');
    expect(res.body.data.map((a) => a.company).sort()).toEqual(['Google', 'Zomato']);
  });

  it('searches company and role, case-insensitive, with special characters', async () => {
    const byCompany = await asha.get('/api/applications?search=goo');
    expect(byCompany.body.data.map((a) => a.company)).toEqual(['Google']);

    const byRole = await asha.get(`/api/applications?search=${encodeURIComponent('c++')}`);
    expect(byRole.body.data.map((a) => a.company)).toEqual(['Atlassian']);
  });

  it('sorts by company name', async () => {
    const res = await asha.get('/api/applications?sort=company');
    expect(res.body.data.map((a) => a.company)).toEqual(['Atlassian', 'Google', 'Zomato']);
  });

  it('sorts by deadline with undated applications last', async () => {
    await asha.patch(`/api/applications/${(await asha.get('/api/applications?search=Zomato')).body.data[0]._id}`, { deadline: '2026-12-20' });
    await asha.patch(`/api/applications/${(await asha.get('/api/applications?search=Google')).body.data[0]._id}`, { deadline: '2026-12-17' });
    const res = await asha.get('/api/applications?sort=deadline');
    expect(res.body.data.map((a) => a.company)).toEqual(['Google', 'Zomato', 'Atlassian']);
  });

  it('rejects an unknown sort option', async () => {
    const res = await asha.get('/api/applications?sort=random');
    expect(res.status).toBe(400);
  });
});

describe('reading, updating and deleting one application', () => {
  let asha;
  let ravi;
  let id;

  beforeEach(async () => {
    asha = await loginAs('Asha');
    ravi = await loginAs('Ravi');
    const res = await asha.post('/api/applications', {
      company: 'Frigga Cloud Labs',
      role: 'SDE Intern',
      status: 'Applied',
      deadline: '2026-12-18',
    });
    id = res.body.data._id;
  });

  it('gets an application by id', async () => {
    const res = await asha.get(`/api/applications/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(id);
  });

  it('returns 404 for another user\'s application', async () => {
    const res = await ravi.get(`/api/applications/${id}`);
    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id and 404 for an unknown one', async () => {
    expect((await asha.get('/api/applications/abc')).status).toBe(400);
    const unknown = new mongoose.Types.ObjectId().toString();
    expect((await asha.get(`/api/applications/${unknown}`)).status).toBe(404);
  });

  it('records each status change in the history', async () => {
    await asha.patch(`/api/applications/${id}`, { status: 'Assessment' });
    await asha.patch(`/api/applications/${id}`, { status: 'Assessment' }); // no change, no new entry
    const res = await asha.patch(`/api/applications/${id}`, { status: 'Interview' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Interview');
    expect(res.body.data.statusHistory.map((h) => h.status)).toEqual(['Applied', 'Assessment', 'Interview']);
  });

  it('updates only the fields that were sent and can clear a date', async () => {
    const res = await asha.patch(`/api/applications/${id}`, { notes: 'Submitted repo', deadline: null });
    expect(res.body.data).toMatchObject({ company: 'Frigga Cloud Labs', notes: 'Submitted repo', deadline: null });
  });

  it('persists a priority update when the application is retrieved again', async () => {
    const updated = await asha.patch(`/api/applications/${id}`, { priority: 'High' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.priority).toBe('High');

    const reloaded = await asha.get(`/api/applications/${id}`);
    expect(reloaded.body.data.priority).toBe('High');
  });

  it('rejects an invalid priority on update', async () => {
    const res = await asha.patch(`/api/applications/${id}`, { priority: 'Urgent' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(['priority']);
    const saved = await Application.findById(id);
    expect(saved.priority).toBe('Medium');
  });

  it('rejects an invalid status on update', async () => {
    const res = await asha.patch(`/api/applications/${id}`, { status: 'Ghosted' });
    expect(res.status).toBe(400);
    const saved = await Application.findById(id);
    expect(saved.status).toBe('Applied');
  });

  it('does not let another user update it', async () => {
    const res = await ravi.patch(`/api/applications/${id}`, { status: 'Rejected' });
    expect(res.status).toBe(404);
    expect((await Application.findById(id)).status).toBe('Applied');
  });

  it('deletes it', async () => {
    const res = await asha.del(`/api/applications/${id}`);
    expect(res.status).toBe(200);
    expect(await Application.findById(id)).toBeNull();
    expect((await asha.del(`/api/applications/${id}`)).status).toBe(404);
  });

  it('does not let another user delete it', async () => {
    const res = await ravi.del(`/api/applications/${id}`);
    expect(res.status).toBe(404);
    expect(await Application.findById(id)).not.toBeNull();
  });
});

describe('GET /api/applications/stats', () => {
  it('counts by status and lists open applications due within 7 days', async () => {
    const asha = await loginAs('Asha');
    await asha.post('/api/applications', { company: 'Due soon', role: 'R', status: 'Assessment', deadline: daysFromNow(3) });
    await asha.post('/api/applications', { company: 'Due later', role: 'R', status: 'Applied', deadline: daysFromNow(20) });
    await asha.post('/api/applications', { company: 'Already past', role: 'R', status: 'Applied', deadline: daysFromNow(-2) });
    await asha.post('/api/applications', { company: 'Closed', role: 'R', status: 'Rejected', deadline: daysFromNow(2) });
    await asha.post('/api/applications', { company: 'No date', role: 'R', status: 'Wishlist' });

    const res = await asha.get('/api/applications/stats');

    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(5);
    expect(res.body.data.byStatus).toEqual({
      Wishlist: 1, Applied: 2, Assessment: 1, Interview: 0, Offer: 0, Rejected: 1,
    });
    expect(res.body.data.upcoming.map((a) => a.company)).toEqual(['Due soon']);
  });
});
