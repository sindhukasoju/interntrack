const express = require('express');
const {
  listApplications,
  getStats,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idRule, createRules, updateRules, listRules } = require('../validators/applicationValidators');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

// "/stats" must come before "/:id", otherwise Express would treat "stats" as an id.
router.get('/stats', getStats);

router.route('/')
  .get(validate(listRules), listApplications)
  .post(validate(createRules), createApplication);

router.route('/:id')
  .get(validate(idRule), getApplication)
  .patch(validate(updateRules), updateApplication)
  .delete(validate(idRule), deleteApplication);

module.exports = router;
