// api/index.js — Vercel serverless entry.
// An Express app instance is itself a (req, res) handler, so Vercel runs it directly.
// vercel.json rewrites every /api/* request to this function.
module.exports = require('../app');
