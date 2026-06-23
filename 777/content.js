// routes/content.js — content management (services, projects, testimonials, faqs, case_studies)
// Public can READ (landing page). Only admins can WRITE.
const express = require('express');
const db = require('../db/pool');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Whitelisted resources: table name + allowed columns + the required field.
// Table/column names come ONLY from this fixed map (never user input) → safe to interpolate.
const RESOURCES = {
  services:     { table: 'services',     required: 'title',    cols: ['icon','title','description','sort_order','is_active'] },
  projects:     { table: 'projects',     required: 'title',    cols: ['title','category','image_url','result','detail','sort_order','is_active'] },
  testimonials: { table: 'testimonials', required: 'quote',    cols: ['name','company','avatar_url','quote','sort_order','is_active'] },
  faqs:         { table: 'faqs',         required: 'question', cols: ['question','answer','sort_order','is_active'] },
  case_studies: { table: 'case_studies', required: 'client',   cols: ['client','problem','solution','result','sort_order','is_active'] },
};

function cfgOf(type) { return RESOURCES[type]; }

// ---- PUBLIC: list (landing page reads this) ----
router.get('/:type', async (req, res) => {
  const cfg = cfgOf(req.params.type);
  if (!cfg) return res.status(404).json({ error: 'Topilmadi' });
  try {
    const { rows } = await db.query(`SELECT * FROM ${cfg.table} ORDER BY sort_order ASC, id ASC`);
    res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server xatosi' }); }
});

// ---- everything below requires admin auth ----
router.use(requireAuth);

router.post('/:type', async (req, res) => {
  const cfg = cfgOf(req.params.type);
  if (!cfg) return res.status(404).json({ error: 'Topilmadi' });
  if (!req.body[cfg.required] || String(req.body[cfg.required]).trim() === '')
    return res.status(400).json({ error: `"${cfg.required}" maydoni majburiy` });

  const cols = cfg.cols.filter((c) => c in req.body);
  if (!cols.length) return res.status(400).json({ error: "Hech qanday maydon yo'q" });
  const vals = cols.map((c) => req.body[c]);
  const ph = cols.map((_, i) => `$${i + 1}`).join(',');
  try {
    const { rows } = await db.query(
      `INSERT INTO ${cfg.table} (${cols.join(',')}) VALUES (${ph}) RETURNING *`, vals
    );
    res.status(201).json(rows[0]);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server xatosi' }); }
});

router.patch('/:type/:id', async (req, res) => {
  const cfg = cfgOf(req.params.type);
  if (!cfg) return res.status(404).json({ error: 'Topilmadi' });
  const cols = cfg.cols.filter((c) => c in req.body);
  if (!cols.length) return res.status(400).json({ error: "O'zgartirish yo'q" });
  const sets = cols.map((c, i) => `${c} = $${i + 1}`);
  const vals = cols.map((c) => req.body[c]);
  vals.push(req.params.id);
  try {
    const { rows } = await db.query(
      `UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals
    );
    if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
    res.json(rows[0]);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server xatosi' }); }
});

router.delete('/:type/:id', async (req, res) => {
  const cfg = cfgOf(req.params.type);
  if (!cfg) return res.status(404).json({ error: 'Topilmadi' });
  try {
    const { rowCount } = await db.query(`DELETE FROM ${cfg.table} WHERE id = $1`, [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Topilmadi' });
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server xatosi' }); }
});

module.exports = router;
