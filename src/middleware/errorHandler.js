const logger = require('../utils/logger');

/**
 * Global error handler middleware
 */
function errorHandler(err, req, res, next) {
  logger.error(`Unhandled Error: ${err.message}`, err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = errorHandler;
