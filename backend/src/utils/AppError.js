/**
 * Operational (expected) errors that carry an HTTP status code.
 * Throw these from services/controllers; the global error handler
 * will forward the message to the client.
 */
export class AppError extends Error {
  /**
   * @param {string}  message    - User-facing message
   * @param {number}  statusCode - HTTP status (default 400)
   * @param {string}  [code]     - Optional machine-readable code
   */
  constructor(message, statusCode = 400, code = 'APP_ERROR') {
    super(message);
    this.name       = 'AppError';
    this.statusCode = statusCode;
    this.code       = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
