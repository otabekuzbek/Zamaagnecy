// routes/leads.js — public lead capture + protected CRM operations
const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db/pool');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const STATUSES = ['new', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost'];

/* ===========================================================
   PUBLIC — the landing-page form posts here
   POST /api/leads
   =========================================================== */
router.post(
  '/',
  body('fullName').trim().isLength({ min: 2 }).withMessage('Ism juda qisqa'),
  body('phone').trim().isLength({ min: 7 }).withMessage("Telefon noto'g'ri"),
  body('company').optional().trim().escape(),
  body('businessType').optional().trim().escape(),
  body('budget').optional().trim().escape(),
  body('message').optional().trim().escape(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { fullName, phone, company, businessType, budget, message } = req.body;
    try {
      const { rows } = await db.query(
        `INSERT INTO leads (full_name, phone, company, business_type, budget, message)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING id, created_at`,
        [fullName, phone, company || null, businessType || null, budget || null, message || null]
      );
      // (hook point) notify a Telegram bot / email here if desired
      res.status(201).json({ ok: true, id: rows[0].id });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server xatosi' });
    }
  }
);

/* ===========================================================
   Everything below requires a valid admin token
   =========================================================== */
router.use(requireAuth);

// GET /api/leads?status=&businessType=&budget=&from=&to=&q=
router.get('/', async (req, res) => {
  const { status, businessType, budget, from, to, q } = req.query;
  const where = [];
  const args = [];
  const p = (val) => { args.push(val); return `$${args.length}`; };

  if (status && STATUSES.includes(status)) where.push(`status = ${p(status)}`);
  if (businessType) where.push(`business_type = ${p(businessType)}`);
  if (budget) where.push(`budget = ${p(budget)}`);
  if (from) where.push(`created_at >= ${p(from)}`);
  if (to) where.push(`created_at <= ${p(to)}`);
  if (q) {
    const like = `%${q}%`;
    where.push(`(full_name ILIKE ${p(like)} OR phone ILIKE ${p(like)} OR company ILIKE ${p(like)})`);
  }

  const sql =
    `SELECT * FROM leads ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY created_at DESC LIMIT 500`;
  const { rows } = await db.query(sql, args);
  res.json(rows);
});

// GET /api/leads/analytics/summary  — powers the dashboard charts
router.get('/analytics/summary', async (_req, res) => {
  const [total, byStatus, monthly, bySource] = await Promise.all([
    db.query('SELECT count(*)::int AS n FROM leads'),
    db.query('SELECT status, count(*)::int AS n FROM leads GROUP BY status'),
    db.query(
      `SELECT to_char(date_trunc('month', created_at),'YYYY-MM') AS month,
              count(*)::int AS n
       FROM leads
       WHERE created_at > now() - interval '12 months'
       GROUP BY 1 ORDER BY 1`
    ),
    db.query('SELECT source, count(*)::int AS n FROM leads GROUP BY source'),
  ]);

  const statusMap = Object.fromEntries(byStatus.rows.map((r) => [r.status, r.n]));
  const totalN = total.rows[0].n;
  const won = statusMap.won || 0;

  res.json({
    total: totalN,
    new: statusMap.new || 0,
    conversionRate: totalN ? +((won / totalN) * 100).toFixed(1) : 0,
    byStatus: statusMap,
    monthly: monthly.rows,      // [{month:'2026-01', n:42}, ...]  -> line chart
    bySource: bySource.rows,    // [{source:'website', n:120}, ...] -> pie chart
  });
});

// GET /api/leads/:id  (lead + its notes)
router.get('/:id', async (req, res) => {
  const lead = await db.query('SELECT * FROM leads WHERE id = $1', [req.params.id]);
  if (!lead.rows[0]) return res.status(404).json({ error: 'Topilmadi' });
  const notes = await db.query(
    'SELECT * FROM lead_notes WHERE lead_id = $1 ORDER BY created_at DESC',
    [req.params.id]
  );
  res.json({ ...lead.rows[0], notes: notes.rows });
});

// PATCH /api/leads/:id  (status, assignment, editable fields)
router.patch('/:id', async (req, res) => {
  const allowed = ['status', 'full_name', 'phone', 'company', 'business_type', 'budget', 'message', 'assigned_to'];
  const sets = [];
  const args = [];
  for (const k of allowed) {
    if (k in req.body) {
      if (k === 'status' && !STATUSES.includes(req.body[k]))
        return res.status(400).json({ error: 'Yaroqsiz status' });
      args.push(req.body[k]);
      sets.push(`${k} = $${args.length}`);
    }
  }
  if (!sets.length) return res.status(400).json({ error: "O'zgartirish yo'q" });
  args.push(req.params.id);
  const { rows } = await db.query(
    `UPDATE leads SET ${sets.join(', ')} WHERE id = $${args.length} RETURNING *`,
    args
  );
  if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
  res.json(rows[0]);
});

// DELETE /api/leads/:id
router.delete('/:id', async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM leads WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'Topilmadi' });
  res.json({ ok: true });
});

// POST /api/leads/:id/notes
router.post('/:id/notes', body('body').trim().notEmpty(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { rows } = await db.query(
    `INSERT INTO lead_notes (lead_id, author_id, body)
     VALUES ($1,$2,$3) RETURNING *`,
    [req.params.id, req.user.id, req.body.body]
  );
  res.status(201).json(rows[0]);
});

module.exports = router;
