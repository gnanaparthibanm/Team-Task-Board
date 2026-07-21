import { Router } from 'express';
import { body }   from 'express-validator';
import * as AuthController from '../controllers/auth.controller.js';
import { validate }        from '../middleware/validate.js';
import { authenticate }    from '../middleware/auth.js';
import { authLimiter }     from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  [
    body('workspaceName').trim().notEmpty().withMessage('Workspace name is required.'),
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  ],
  validate,
  AuthController.register
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    body('workspaceName').optional({ nullable: true }).trim(),
  ],
  validate,
  AuthController.login
);

// GET /api/auth/me
router.get('/me', authenticate, AuthController.getMe);

export default router;
