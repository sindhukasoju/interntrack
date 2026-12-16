const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const { STATUSES, CLOSED_STATUSES, SORT_OPTIONS } = require('../constants');

// Only these fields can be set from a request body. Anything else
// (e.g. "user" or "statusHistory") is ignored, so a client cannot
// assign an application to someone else.
const EDITABLE_FIELDS = [
  'company', 'role', 'status', 'workMode', 'priority', 'location',
  'stipend', 'jobLink', 'deadline', 'appliedOn', 'notes',
];

function pickEditable(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

// Search text is put inside a regular expression, so escape characters
// like "." or "(" that would otherwise have special meaning.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Finds one application that belongs to the logged-in user, or throws 404.
// Another user's application also gives 404, so ids of other users' data are not confirmed.
async function findOwnApplication(req) {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) throw new AppError('Application not found', 404);
  return application;
}

// GET /api/applications?status=Applied&search=google&sort=deadline
async function listApplications(req, res) {
  const { status, search, sort = 'newest' } = req.query;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const applications = await Application.find(filter).sort(SORT_OPTIONS[sort]);

  // MongoDB puts empty values first in an ascending sort, so applications with no
  // deadline would come before urgent ones. Move them to the end instead.
  // Array.prototype.sort is stable, so the deadline order of the rest is kept.
  if (sort === 'deadline') {
    applications.sort((a, b) => Number(!a.deadline) - Number(!b.deadline));
  }

  res.json({ success: true, count: applications.length, data: applications });
}

// GET /api/applications/stats
// Counts per status plus open applications with a deadline in the next 7 days.
async function getStats(req, res) {
  const userId = req.user._id;

  // Dates like "2026-12-18" are stored as midnight UTC, so the window is worked out in UTC too.
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const inSevenDays = new Date(startOfToday);
  inSevenDays.setUTCDate(inSevenDays.getUTCDate() + 8); // up to the end of the 7th day

  const [grouped, upcoming] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.find({
      user: userId,
      status: { $nin: CLOSED_STATUSES },
      deadline: { $gte: startOfToday, $lt: inSevenDays },
    })
      .sort({ deadline: 1 })
      .limit(10),
  ]);

  // Start every status at 0 so the frontend always gets the full set.
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  let total = 0;
  for (const { _id, count } of grouped) {
    byStatus[_id] = count;
    total += count;
  }

  res.json({ success: true, data: { total, byStatus, upcoming } });
}

// GET /api/applications/:id
async function getApplication(req, res) {
  const application = await findOwnApplication(req);
  res.json({ success: true, data: application });
}

// POST /api/applications
async function createApplication(req, res) {
  const data = pickEditable(req.body);
  const status = data.status || 'Applied';

  const application = await Application.create({
    ...data,
    status,
    user: req.user._id,
    statusHistory: [{ status }],
  });

  res.status(201).json({ success: true, data: application });
}

// PATCH /api/applications/:id  (send only the fields you want to change)
async function updateApplication(req, res) {
  const application = await findOwnApplication(req);
  const updates = pickEditable(req.body);

  if (updates.status && updates.status !== application.status) {
    application.statusHistory.push({ status: updates.status });
  }

  Object.assign(application, updates);
  await application.save(); // save() runs the schema validators again

  res.json({ success: true, data: application });
}

// DELETE /api/applications/:id
async function deleteApplication(req, res) {
  const deleted = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) throw new AppError('Application not found', 404);
  res.json({ success: true, message: 'Application deleted' });
}

module.exports = {
  listApplications,
  getStats,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
};
