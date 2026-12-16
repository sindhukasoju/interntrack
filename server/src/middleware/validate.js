const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

// Runs a list of express-validator rules, then stops the request with a 400
// and a list of { field, message } errors if any rule failed.
function validate(rules) {
  return [
    ...rules,
    (req, res, next) => {
      const result = validationResult(req);
      if (result.isEmpty()) return next();

      const errors = result.array({ onlyFirstError: true }).map((err) => ({
        field: err.path,
        message: err.msg,
      }));
      return next(new AppError('Validation failed', 400, errors));
    },
  ];
}

module.exports = validate;
