import 'dotenv/config';
import app        from './app.js';
import sequelize  from './config/database.js';
import logger     from './utils/logger.js';

// Load models so associations are registered before sync
import './models/index.js';

const PORT = process.env.PORT || 4001;

async function start() {
  try {
    // Verify DB connection
    await sequelize.authenticate();
    logger.info('[DB] PostgreSQL connection established successfully.');

    // Do NOT alter tables — schema is managed by schema.sql migrations
    // sequelize.sync({ alter: false }) would be used only in dev if needed

    app.listen(PORT, () => {
      logger.info(`[Server] TaskBoard API running on http://localhost:${PORT}`);
      logger.info(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    logger.error('[Server] Failed to start:', { message: err.message, stack: err.stack });
    process.exit(1);
  }
}

// Handle uncaught errors gracefully
process.on('unhandledRejection', (reason) => {
  logger.error('[Process] Unhandled Promise Rejection:', { reason: String(reason) });
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('[Process] Uncaught Exception:', { message: err.message, stack: err.stack });
  process.exit(1);
});

start();
