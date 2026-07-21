import 'dotenv/config';
import express      from 'express';
import cors         from 'cors';
import helmet       from 'helmet';

import { requestLogger } from './middleware/requestLogger.js';
import { apiLimiter }    from './middleware/rateLimiter.js';
import { notFound }      from './middleware/notFound.js';
import { errorHandler }  from './middleware/errorHandler.js';

import authRouter      from './routes/auth.routes.js';
import taskRouter      from './routes/task.routes.js';
import assigneeRouter  from './routes/assignee.routes.js';
import workspaceRouter from './routes/workspace.routes.js';

import logger from './utils/logger.js';

const app = express();

// ── Security ──────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin:      process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

// ── Logging & parsing ─────────────────────────────────────────────────────────
app.use(requestLogger);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Rate limiting ─────────────────────────────────────────────────────────────
app.use('/api', apiLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRouter);
app.use('/api/tasks',     taskRouter);
app.use('/api/assignees', assigneeRouter);
app.use('/api/workspace', workspaceRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  logger.debug('[Health] ping');
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── 404 + Global error handler ────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
