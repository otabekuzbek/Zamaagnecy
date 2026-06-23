// server.local.js — run the API locally:  npm run dev
require('dotenv').config();
const app = require('./app');
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Zaman API → http://localhost:${PORT}`));
