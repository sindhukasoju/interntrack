// Checks the Mongoose schemas with doc.validate(), which needs no database connection.
const mongoose = require('mongoose');
const Application = require('../../src/models/Application');
const User = require('../../src/models/User');

const userId = new mongoose.Types.ObjectId();

// Returns the validation errors of a document as { field: error }, or {} if it is valid.
async function errorsOf(doc) {
  try {
    await doc.validate();
    return {};
  } catch (err) {
    return err.errors;
  }
}

describe('Application model', () => {
  it('requires user, company and role', async () => {
    const errors = await errorsOf(new Application({}));
    expect(Object.keys(errors).sort()).toEqual(['company', 'role', 'user']);
  });

  it('applies default status and work mode', async () => {
    const app = new Application({ user: userId, company: 'Frigga', role: 'SDE Intern' });
    expect(await errorsOf(app)).toEqual({});
    expect(app.status).toBe('Applied');
    expect(app.workMode).toBe('On-site');
    expect(app.priority).toBe('Medium');
  });

  it('rejects an unknown status', async () => {
    const errors = await errorsOf(new Application({ user: userId, company: 'A', role: 'B', status: 'Ghosted' }));
    expect(errors.status.message).toBe('Ghosted is not a valid status');
  });

  it('rejects a negative stipend', async () => {
    const errors = await errorsOf(new Application({ user: userId, company: 'A', role: 'B', stipend: -1 }));
    expect(errors.stipend).toBeDefined();
  });

  it('turns an empty date string into null', async () => {
    const app = new Application({ user: userId, company: 'A', role: 'B', deadline: '' });
    expect(await errorsOf(app)).toEqual({});
    expect(app.deadline).toBeNull();
  });
});

describe('User model', () => {
  it('lowercases the email', () => {
    const user = new User({ name: 'Asha', email: 'Asha@Example.COM', password: 'secret123' });
    expect(user.email).toBe('asha@example.com');
  });

  it('rejects an invalid email', async () => {
    const errors = await errorsOf(new User({ name: 'Asha', email: 'nope', password: 'secret123' }));
    expect(errors.email).toBeDefined();
  });

  it('never includes the password in JSON', () => {
    const user = new User({ name: 'Asha', email: 'asha@example.com', password: 'secret123' });
    expect(user.toJSON().password).toBeUndefined();
  });
});
