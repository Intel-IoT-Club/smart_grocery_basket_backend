/**
 * A wrapper for async route handlers to catch errors and pass them to the next error-handling middleware.
 * This avoids writing try-catch blocks in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;