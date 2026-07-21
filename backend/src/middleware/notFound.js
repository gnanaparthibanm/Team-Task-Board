import AppError from '../utils/AppError.js';

/**
 * Catch-all for unmatched routes — raises a 404 AppError
 * which is then handled by the central errorHandler.
 */
export function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}
