const { body, param, query } = require('express-validator');
const { STATUSES, WORK_MODES, PRIORITIES, SORT_OPTIONS } = require('../constants');

const idRule = [param('id').isMongoId().withMessage('Invalid application id')];

// Rules for the fields a user may set. `isUpdate` makes company and role optional,
// because an update may change just one field (e.g. only the status).
function fieldRules({ isUpdate }) {
  const requiredText = (field, label) => {
    const chain = body(field);
    return (isUpdate ? chain.optional() : chain)
      .isString().withMessage(`${label} must be text`).bail()
      .trim()
      .notEmpty().withMessage(`${label} is required`).bail()
      .isLength({ max: 100 }).withMessage(`${label} can be at most 100 characters`);
  };

  // Optional fields accept null or "" to mean "clear this value".
  const clearable = { values: 'falsy' };

  return [
    requiredText('company', 'Company'),
    requiredText('role', 'Role'),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('workMode').optional().isIn(WORK_MODES).withMessage(`Work mode must be one of: ${WORK_MODES.join(', ')}`),
    body('priority').optional().isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
    body('location').optional({ values: 'null' }).isString().trim()
      .isLength({ max: 100 }).withMessage('Location can be at most 100 characters'),
    body('stipend').optional(clearable)
      .isFloat({ min: 0, max: 10000000 }).withMessage('Stipend must be a positive number').toFloat(),
    body('jobLink').optional(clearable).isString().trim()
      .isURL({ require_protocol: true, protocols: ['http', 'https'] })
      .withMessage('Job link must be a full URL starting with http:// or https://'),
    body('deadline').optional(clearable)
      .isISO8601().withMessage('Deadline must be a valid date (YYYY-MM-DD)').toDate(),
    body('appliedOn').optional(clearable)
      .isISO8601().withMessage('Applied-on must be a valid date (YYYY-MM-DD)').toDate(),
    body('notes').optional({ values: 'null' }).isString().trim()
      .isLength({ max: 1000 }).withMessage('Notes can be at most 1000 characters'),
  ];
}

const createRules = fieldRules({ isUpdate: false });
const updateRules = [...idRule, ...fieldRules({ isUpdate: true })];

const listRules = [
  query('status').optional().isIn(STATUSES).withMessage('Unknown status filter'),
  query('sort').optional().isIn(Object.keys(SORT_OPTIONS))
    .withMessage(`Sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`),
  query('search').optional().isString().isLength({ max: 100 }).withMessage('Search text is too long'),
];

module.exports = { idRule, createRules, updateRules, listRules };
