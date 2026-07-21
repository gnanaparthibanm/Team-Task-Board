import { validationResult } from 'express-validator';
import logger from '../utils/logger.js';

/**
 * Runs express-validator checks and returns 422 on any error.
 */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn(`[Validate] ${req.method} ${req.path} — validation failed: ${JSON.stringify(errors.array())}`);
    return res.status(422).json({ errors: errors.array() });
  }
  next();
}
