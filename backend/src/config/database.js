import { Sequelize } from 'sequelize';
import logger from '../utils/logger.js';

const isRender = process.env.DATABASE_URL?.includes('render.com');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect:     'postgres',
  dialectOptions: isRender ? { ssl: { rejectUnauthorized: false } } : {},
  logging: (sql, timing) => {
    logger.debug(`[SQL] ${sql}${timing ? ` [${timing}ms]` : ''}`);
  },
  logQueryParameters: process.env.NODE_ENV !== 'production',
  pool: {
    max:     10,
    min:     2,
    acquire: 30000,
    idle:    10000,
  },
  define: {
    underscored:   true,   // snake_case column names
    freezeTableName: false,
    timestamps:    true,
  },
});

export default sequelize;
