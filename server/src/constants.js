// Values shared by the models and the request validators,
// so the two can never disagree about what is allowed.

const STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

// Statuses where the application is finished and no deadline matters any more.
const CLOSED_STATUSES = ['Offer', 'Rejected'];

const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];
const PRIORITIES = ['Low', 'Medium', 'High'];

// Sort options the list endpoint accepts (?sort=...) mapped to MongoDB sort objects.
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  deadline: { deadline: 1 },
  company: { company: 1 },
};

module.exports = { STATUSES, CLOSED_STATUSES, WORK_MODES, PRIORITIES, SORT_OPTIONS };
