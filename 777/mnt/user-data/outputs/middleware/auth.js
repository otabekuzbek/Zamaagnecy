// middleware/auth.js — verify JWT and attach req.user
const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token talab qilinadi' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Yaroqsiz yoki muddati o'tgan token" });
  }
}

// optional role gate, e.g. requireRole('admin')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role))
      return res.status(403).json({ error: 'Ruxsat berilmagan' });
    next();
  };
}

module.exports = { requireAuth, requireRole };
