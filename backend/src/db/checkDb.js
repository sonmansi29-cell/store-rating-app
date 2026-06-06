const { Pool } = require('pg');
require('dotenv').config();

(async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const r = await pool.query('select current_database() as db, version() as version');
    console.log(r.rows[0]);
  } catch (e) {
    console.error('DB_ERROR', e.code, e.message);
  } finally {
    await pool.end();
  }
})();

