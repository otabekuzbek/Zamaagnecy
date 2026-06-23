// app.js — builds the Express app (no listen here, so it works on Vercel)
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const leadRoutes = require('./routes/leads');
const contentRoutes = require('./routes/content');
const settingsRoutes = require('./routes/settings');
const telegramRoutes = require('./routes/telegram');

const app = express();
app.set('trust proxy', 1); // correct client IPs behind Vercel's proxy

// ---- security & parsing ----
app.use(helmet({ contentSecurityPolicy: false })); // CSP off: API only, frontend is separate static
app.use(express.json({ limit: '6mb' }));            // 6mb so base64 image uploads fit
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || '*').split(','),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

// ---- rate limits (note: in serverless these are per-instance) ----
const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 600 });
app.use((req, res, next) => {
  // Telegram's servers send many webhook calls — don't rate-limit the bot.
  if (req.path.startsWith('/api/telegram')) return next();
  return globalLimiter(req, res, next);
});

// brute-force protection on login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: { error: "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring." },
});
app.use('/api/auth/login', loginLimiter);

// public lead form throttle
const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  message: { error: "Juda ko'p so'rov. Birozdan keyin urinib ko'ring." },
});
app.use('/api/leads', (req, res, next) =>
  req.method === 'POST' && (req.path === '/' || req.path === '') ? formLimiter(req, res, next) : next()
);

// ---- health check ----
app.get('/api/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

// ---- routes ----
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/telegram', telegramRoutes);

// ---- 404 + error handler (only for /api/*) ----
app.use('/api', (_req, res) => res.status(404).json({ error: 'Topilmadi' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server xatosi' });
});

module.exports = app;
