import jwt from 'jsonwebtoken';
import AppError from './AppError.js';

/**
 * Sign a JWT with the payload.
 * @param {{ userId: string, workspaceId: string, email: string }} payload
 * @returns {string} signed token
 */
export function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Verify a JWT and return its payload.
 * @param {string} token
 * @returns {{ userId: string, workspaceId: string, email: string }}
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError('Invalid or expired token.', 401, 'TOKEN_INVALID');
  }
}
