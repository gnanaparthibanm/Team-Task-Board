import logger from '../utils/logger.js';

/**
 * Central error handler.
 * - AppError (isOperational=true)  → forward message + statusCode to client
 * - Sequelize errors                → map to friendly messages
 * - Unknown errors                  → log full stack, return generic 500
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Sequelize unique constraint
  if (err.name === 'SequelizeUniqueConstraintError') {
    logger.warn(`[ErrorHandler] UniqueConstraint — ${req.method} ${req.path}`);
    return res.status(409).json({ error: 'A record with that value already exists.' });
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map(e => e.message);
    logger.warn(`[ErrorHandler] ValidationError — ${messages.join(', ')}`);
    return res.status(422).json({ errors: messages });
  }

  // Operational app errors (AppError instances)
  if (err.isOperational) {
    logger.warn(`[ErrorHandler] ${err.code || 'APP_ERROR'} [${err.statusCode}] — ${err.message}`);
    return res.status(err.statusCode).json({ error: err.message, code: err.code });
  }

  // Unknown / programming errors
  logger.error(`[ErrorHandler] Unhandled error — ${req.method} ${req.path}`, {
    message: err.message,
    stack:   err.stack,
  });
  res.status(500).json({ error: 'Internal server error.' });
}
