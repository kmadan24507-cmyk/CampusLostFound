// Handle unknown API routes (404)
function notFound(req, res, next) {
  const error = new Error('Route not found - ' + req.originalUrl);
  res.status(404);
  next(error);
}

// Global error-handling middleware
function errorHandler(err, req, res, next) {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // Handle invalid MongoDB ObjectId error
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format provided.';
  }

  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  }

  res.status(statusCode).json({
    success: false,
    message: message
  });
}

module.exports = {
  notFound,
  errorHandler
};
