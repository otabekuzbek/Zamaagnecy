#!/usr/bin/env node
// scripts/set-webhook.js — register the Telegram webhook with your deployed URL.
// Usage:
//   TELEGRAM_BOT_TOKEN=xxx TELEGRAM_WEBHOOK_SECRET=yyy \
//   node scripts/set-webhook.js https://your-app.vercel.app
//
// (You can also just open https://your-app.vercel.app/api/telegram/setup?secret=yyy
//  in a browser — it does the same thing.)

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const base = process.argv[2];

if (!token) { console.error('TELEGRAM_BOT_TOKEN kerak'); process.exit(1); }
if (!secret) { console.error('TELEGRAM_WEBHOOK_SECRET kerak'); process.exit(1); }
if (!base) { console.error('Sayt manzilini bering, masalan: node scripts/set-webhook.js https://app.vercel.app'); process.exit(1); }

const url = `${base.replace(/\/$/, '')}/api/telegram`;

(async () => {
  const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, secret_token: secret }),
  });
  const data = await r.json();
  console.log('Webhook →', url);
  console.log(JSON.stringify(data, null, 2));
  if (!data.ok) process.exit(1);
})();
