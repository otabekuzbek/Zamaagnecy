// scripts/setup-db.js — create all tables by running db/schema.sql.
// Usage (locally, after setting DATABASE_URL in .env):  npm run db:setup
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

(async () => {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL topilmadi. .env faylini to\'ldiring.');
    process.exit(1);
  }
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false },
  });
  try {
    await pool.query(sql);
    console.log('✓ Jadvallar muvaffaqiyatli yaratildi.');
  } catch (e) {
    console.error('✗ Xato:', e.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
