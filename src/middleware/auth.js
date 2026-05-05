const logger = require('../utils/logger');

/**
 * Bearer token auth middleware
 * Checks the Authorization header against the API_SECRET_TOKEN
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    logger.warn('Auth failed: Missing or invalid Authorization header format');
    return res.status(401).json({ error: 'Unauthorized: Missing Bearer token' });
  }

  const token = authHeader.split(' ')[1];
  
  if (token !== process.env.API_SECRET_TOKEN) {
    logger.warn('Auth failed: Invalid token');
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }

  next();
}

module.exports = authMiddleware;
