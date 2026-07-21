import { Router } from 'express';
import { body, query, param } from 'express-validator';
import * as TaskController from '../controllers/task.controller.js';
import { authenticate }    from '../middleware/auth.js';
import { validate }        from '../middleware/validate.js';

const router = Router();
router.use(authenticate);

// GET /api/tasks
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('status').optional().isIn(['Todo', 'In Progress', 'Done']),
    query('assigneeId').optional().isUUID(),
    query('sortBy').optional().isIn(['due_date', 'created_at', 'updated_at', 'title']),
    query('sortOrder').optional().isIn(['asc', 'desc', 'ASC', 'DESC']),
    query('parentId').optional().isUUID(),
  ],
  validate,
  TaskController.listTasks
);

// GET /api/tasks/:id
router.get(
  '/:id',
  [param('id').isUUID().withMessage('Invalid task ID.')],
  validate,
  TaskController.getTask
);

// POST /api/tasks
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('description').optional({ nullable: true }).trim(),
    body('status').optional().isIn(['Todo', 'In Progress', 'Done']).withMessage('Invalid status.'),
    body('assigneeId').optional({ nullable: true }).isUUID().withMessage('assigneeId must be a valid UUID.'),
    body('dueDate').optional({ nullable: true }).isISO8601(),
    body('parentId').optional({ nullable: true }).isUUID().withMessage('parentId must be a valid UUID.'),
  ],
  validate,
  TaskController.createTask
);

// PATCH /api/tasks/:id
router.patch(
  '/:id',
  [
    param('id').isUUID().withMessage('Invalid task ID.'),
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty.'),
    body('description').optional({ nullable: true }).trim(),
    body('status').optional().isIn(['Todo', 'In Progress', 'Done']).withMessage('Invalid status.'),
    body('assigneeId').optional({ nullable: true }).isUUID().withMessage('assigneeId must be a valid UUID.'),
    body('dueDate').optional({ nullable: true }).isISO8601(),
  ],
  validate,
  TaskController.updateTask
);

// DELETE /api/tasks/:id
router.delete(
  '/:id',
  [param('id').isUUID().withMessage('Invalid task ID.')],
  validate,
  TaskController.deleteTask
);

// GET /api/tasks/:id/subtasks
router.get(
  '/:id/subtasks',
  [param('id').isUUID().withMessage('Invalid task ID.')],
  validate,
  TaskController.listSubtasks
);

export default router;
