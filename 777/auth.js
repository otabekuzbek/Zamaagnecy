// routes/auth.js — admin authentication
// Primary login uses ADMIN_USERNAME / ADMIN_PASSWORD env vars (no registration,
// works even if the database is unavailable). A database user is also supported.
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db/pool');

const router = express.Router();

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/auth/login   body: { login (or username/email), password }
router.post('/login', body('password').notEmpty(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Login va parolni kiriting' });

  const login = String(req.body.login || req.body.username || req.body.email || '').trim();
  const password = String(req.body.password || '');
  if (!login) return res.status(400).json({ error: 'Login kiriting' });

  // 1) Environment-variable admin — no DB needed
  const U = process.env.ADMIN_USERNAME;
  const P = process.env.ADMIN_PASSWORD;
  if (U && P && login.toLowerCase() === U.toLowerCase() && password === P) {
    return res.json({
      token: signToken({ sub: 'env-admin', role: 'admin', name: U }),
      user: { full_name: U, role: 'admin' },
    });
  }

  // 2) Database user (optional)
  try {
    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [login.toLowerCase()]);
    const user = rows[0];
    const ok = user && (await bcrypt.compare(password, user.password_hash));
    if (ok) {
      return res.json({
        token: signToken({ id: user.id, email: user.email, role: user.role, name: user.full_name }),
        user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
      });
    }
  } catch (e) {
    // DB might be unreachable — env login above still works; otherwise fail closed
    console.error('login db lookup failed:', e.message);
  }

  return res.status(401).json({ error: "Login yoki parol noto'g'ri" });
});

// POST /api/auth/register — optional: create a FIRST database admin (locks after one exists)
router.post(
  '/register',
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('full_name').trim().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const { rows } = await db.query('SELECT count(*)::int AS n FROM users');
      if (rows[0].n > 0) return res.status(403).json({ error: 'Tizimda allaqachon admin mavjud' });

      const { email, password, full_name } = req.body;
      const hash = await bcrypt.hash(password, 12);
      const ins = await db.query(
        `INSERT INTO users (email, password_hash, full_name, role)
         VALUES ($1,$2,$3,'admin')
         RETURNING id, email, full_name, role`,
        [email.toLowerCase(), hash, full_name]
      );
      res.status(201).json({ token: signToken(ins.rows[0]), user: ins.rows[0] });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Server xatosi' });
    }
  }
);

module.exports = router;
