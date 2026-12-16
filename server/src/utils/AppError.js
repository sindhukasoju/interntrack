// An error we throw on purpose, carrying the HTTP status code to send back.
// The central error handler (middleware/errorHandler.js) turns it into a JSON response.
class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details; // optional list of field errors
  }
}

module.exports = AppError;
