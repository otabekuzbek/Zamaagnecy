// routes/settings.js — site settings (contact info, theme tokens, hero text…)
// Stored as JSONB key/value. Public can read; only admins can write.
const express = require('express');
const db = require('../db/pool');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/settings → { contact: {...}, theme: {...}, ... }
router.get('/', async (_req, res) => {
  try {
    const { rows } = await db.query('SELECT key, value FROM site_settings');
    const out = {};
    rows.forEach((r) => { out[r.key] = r.value; });
    res.json(out);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server xatosi' }); }
});

// PUT /api/settings/:key  body: { value: <any JSON> }   (admin only)
router.put('/:key', requireAuth, async (req, res) => {
  if (!('value' in req.body)) return res.status(400).json({ error: '"value" kerak' });
  try {
    const { rows } = await db.query(
      `INSERT INTO site_settings (key, value) VALUES ($1, $2::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = $2::jsonb, updated_at = now()
       RETURNING key, value`,
      [req.params.key, JSON.stringify(req.body.value)]
    );
    res.json(rows[0]);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server xatosi' }); }
});

module.exports = router;
