import rateLimit from 'express-rate-limit';
import logger from '../utils/logger.js';

/**
 * General API rate limiter — 200 requests per 15 minutes per IP.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      200,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (req, res) => {
    logger.warn(`[RateLimit] Too many requests from ${req.ip}`);
    res.status(429).json({ error: 'Too many requests. Please try again later.' });
  },
});

/**
 * Stricter limiter for auth endpoints — 20 attempts per 15 minutes per IP.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      20,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (req, res) => {
    logger.warn(`[RateLimit] Auth rate limit hit from ${req.ip}`);
    res.status(429).json({ error: 'Too many auth attempts. Please wait and try again.' });
  },
});
