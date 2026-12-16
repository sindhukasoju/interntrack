const AppError = require('../utils/AppError');

// Any request that reached here matched no route.
function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// Turns every error into the same JSON shape:
// { success: false, message: "...", errors?: [{ field, message }] }
// Express 5 forwards errors thrown in async handlers here automatically.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  if (err.name === 'CastError') {
    // e.g. a value that cannot be converted to an ObjectId or a Date
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.name === 'ValidationError') {
    // Mongoose schema validation failed
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    // Unique index violation, e.g. two users with the same email
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `An account with this ${field} already exists`;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body is not valid JSON';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (statusCode >= 500) {
    console.error(err);
    // Don't leak internal details to clients in production.
    if (process.env.NODE_ENV === 'production') message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { errors: details } : {}),
  });
}

module.exports = { notFound, errorHandler };
