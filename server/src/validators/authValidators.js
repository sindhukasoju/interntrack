const { body } = require('express-validator');

const email = () =>
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required').bail()
    .isEmail().withMessage('Please provide a valid email')
    .toLowerCase();

const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required').bail()
    .isLength({ max: 50 }).withMessage('Name can be at most 50 characters'),
  email(),
  body('password')
    .isString().withMessage('Password is required').bail()
    .isLength({ min: 6, max: 100 }).withMessage('Password must be 6 to 100 characters'),
];

const loginRules = [
  email(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

module.exports = { registerRules, loginRules };
