/** Wraps async route handlers so thrown errors reach the error handler. */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/** Throw this from anywhere for a controlled, user-safe error message. */
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isAppError = true;
  }
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.isAppError) return res.status(err.statusCode).json({ error: err.message });
  // Never leak stack traces / internal database errors to the client.
  // eslint-disable-next-line no-console
  console.error('[unhandled]', err);
  return res.status(500).json({ error: 'Something went wrong on our end. Please try again shortly.' });
}

module.exports = { asyncHandler, AppError, errorHandler };
