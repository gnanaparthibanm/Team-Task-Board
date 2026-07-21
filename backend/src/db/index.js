/**
 * Raw pg pool — available for one-off queries or scripts that need
 * direct SQL access outside of Sequelize.
 *
 * The main application uses Sequelize (src/config/database.js) for
 * all ORM operations. This module is used only by migrate.js.
 */
import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const query      = (text, params) => pool.query(text, params);
export const getClient  = ()             => pool.connect();
export default pool;
