import { Router } from 'express';
import { body, param } from 'express-validator';
import * as AssigneeController from '../controllers/assignee.controller.js';
import { authenticate }        from '../middleware/auth.js';
import { validate }            from '../middleware/validate.js';

const router = Router();
router.use(authenticate);

// GET /api/assignees
router.get('/', AssigneeController.listAssignees);

// POST /api/assignees
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required.'),
    body('avatarColor').optional().matches(/^#[0-9a-fA-F]{6}$/).withMessage('Invalid hex color.'),
  ],
  validate,
  AssigneeController.createAssignee
);

// PATCH /api/assignees/:id
router.patch(
  '/:id',
  [
    param('id').isUUID().withMessage('Invalid assignee ID.'),
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail().normalizeEmail(),
    body('avatarColor').optional().matches(/^#[0-9a-fA-F]{6}$/),
  ],
  validate,
  AssigneeController.updateAssignee
);

// DELETE /api/assignees/:id
router.delete(
  '/:id',
  [param('id').isUUID().withMessage('Invalid assignee ID.')],
  validate,
  AssigneeController.deleteAssignee
);

export default router;
