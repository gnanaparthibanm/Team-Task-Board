import { verifyToken } from '../utils/jwt.js';
import logger from '../utils/logger.js';

/**
 * Verifies the Bearer JWT.
 * Attaches { userId, workspaceId, email } to req.user on success.
 */
export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    logger.warn(`[Auth] Missing/malformed Authorization header — ${req.method} ${req.path}`);
    return res.status(401).json({ error: 'Missing or malformed Authorization header.' });
  }
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch (err) {
    logger.warn(`[Auth] Token verification failed — ${err.message}`);
    res.status(401).json({ error: err.message });
  }
}
