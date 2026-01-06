/**
 * Global error handling middleware for Express
 * Catches all errors and returns appropriate responses to the client
 */
function errorHandler(err, req, res, next) {
  // Log the error for debugging (server-side only)
  console.error('Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method
  });

  // Determine status code
  const statusCode = err.statusCode || 500;

  // Send error response to client
  res.status(statusCode).json({
    error: err.message || 'An unexpected error occurred',
    // Only include stack trace in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

module.exports = errorHandler;
