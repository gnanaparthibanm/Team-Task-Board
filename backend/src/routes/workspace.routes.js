import { Router } from 'express';
import * as WorkspaceController from '../controllers/workspace.controller.js';
import { authenticate }         from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// GET /api/workspace
router.get('/', WorkspaceController.getWorkspace);

// GET /api/workspace/members
router.get('/members', WorkspaceController.getMembers);

export default router;
