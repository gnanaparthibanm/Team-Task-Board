import morgan from 'morgan';
import logger from '../utils/logger.js';

// Stream morgan output through winston
const stream = {
  write: (message) => logger.http(message.trim()),
};

/**
 * HTTP request logger.
 * Uses 'dev' format in development, compact JSON-like in production.
 */
export const requestLogger = morgan(
  process.env.NODE_ENV === 'production'
    ? ':remote-addr :method :url :status :res[content-length] - :response-time ms'
    : 'dev',
  { stream }
);
