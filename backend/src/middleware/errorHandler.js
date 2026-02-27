/**
 * Centralised Express error handler.
 *
 * Must be registered LAST with app.use() after all routes.
 * Formats all errors into the standard Turismo error envelope.
 */

'use strict';

const logger = require('../utils/logger');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  // Log the full error internally
  logger.error(err.message, { stack: err.stack });

  const statusCode = err.statusCode || err.status || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'An unexpected error occurred'
      : err.message;

  res.status(statusCode).json({
    success: false,
    data: null,
    error: { code, message, statusCode },
  });
}

module.exports = errorHandler;
