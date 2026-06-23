// db/pool.js — PostgreSQL pool, tuned for serverless (Vercel).
// The module is cached while the function instance is warm, so this single
// pool is reused across invocations. Keep `max` small to respect Postgres
// connection limits — and prefer your provider's POOLED connection string
// (Neon / Supabase both offer one).
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false },
  max: 3,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => console.error('Unexpected PG pool error:', err));

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
