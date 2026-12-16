// Runs the application validation rules against fake requests. No database needed.
const { validationResult } = require('express-validator');
const { createRules, updateRules, listRules } = require('../../src/validators/applicationValidators');

async function check(rules, req) {
  const fullReq = { body: {}, params: {}, query: {}, ...req };
  for (const rule of rules) {
    await rule.run(fullReq);
  }
  const errors = validationResult(fullReq).array({ onlyFirstError: true });
  return { req: fullReq, fields: errors.map((e) => e.path) };
}

const VALID_ID = '64b7f0c2a1b2c3d4e5f60718';

describe('create rules', () => {
  it('require company and role', async () => {
    const { fields } = await check(createRules, { body: {} });
    expect(fields.sort()).toEqual(['company', 'role']);
  });

  it('reject whitespace-only company', async () => {
    const { fields } = await check(createRules, { body: { company: '   ', role: 'SDE Intern' } });
    expect(fields).toEqual(['company']);
  });

  it('reject an unknown status and work mode', async () => {
    const { fields } = await check(createRules, {
      body: { company: 'Frigga', role: 'SDE Intern', status: 'Ghosted', workMode: 'Moon' },
    });
    expect(fields.sort()).toEqual(['status', 'workMode']);
  });

  it('reject a job link without http(s)', async () => {
    const { fields } = await check(createRules, {
      body: { company: 'Frigga', role: 'SDE Intern', jobLink: 'frigga.cloud/careers' },
    });
    expect(fields).toEqual(['jobLink']);
  });

  it('reject a negative stipend and a bad date', async () => {
    const { fields } = await check(createRules, {
      body: { company: 'Frigga', role: 'SDE Intern', stipend: -5, deadline: '18/12/2026' },
    });
    expect(fields.sort()).toEqual(['deadline', 'stipend']);
  });

  it('accept a full valid body and convert types', async () => {
    const { fields, req } = await check(createRules, {
      body: {
        company: '  Frigga Cloud Labs ',
        role: 'Software Developer Intern',
        status: 'Assessment',
        workMode: 'Remote',
        location: 'Hyderabad',
        stipend: '30000',
        jobLink: 'https://www.frigga.cloud/careers',
        deadline: '2026-12-18',
        appliedOn: '2026-12-14',
        notes: 'MERN take-home, 72 hours',
      },
    });
    expect(fields).toEqual([]);
    expect(req.body.company).toBe('Frigga Cloud Labs'); // trimmed
    expect(req.body.stipend).toBe(30000); // string -> number
    expect(req.body.deadline).toBeInstanceOf(Date); // string -> Date
  });

  it('allow optional fields to be empty', async () => {
    const { fields } = await check(createRules, {
      body: { company: 'Frigga', role: 'SDE Intern', jobLink: '', deadline: '', stipend: null, notes: '' },
    });
    expect(fields).toEqual([]);
  });
});

describe('update rules', () => {
  it('allow changing only the status', async () => {
    const { fields } = await check(updateRules, { params: { id: VALID_ID }, body: { status: 'Interview' } });
    expect(fields).toEqual([]);
  });

  it('still reject an empty company when it is sent', async () => {
    const { fields } = await check(updateRules, { params: { id: VALID_ID }, body: { company: '' } });
    expect(fields).toEqual(['company']);
  });

  it('reject an invalid id', async () => {
    const { fields } = await check(updateRules, { params: { id: '123' }, body: {} });
    expect(fields).toEqual(['id']);
  });
});

describe('list rules', () => {
  it('accept known filters', async () => {
    const { fields } = await check(listRules, { query: { status: 'Offer', sort: 'deadline', search: 'google' } });
    expect(fields).toEqual([]);
  });

  it('reject unknown sort and status', async () => {
    const { fields } = await check(listRules, { query: { status: 'Maybe', sort: 'random' } });
    expect(fields.sort()).toEqual(['sort', 'status']);
  });
});
