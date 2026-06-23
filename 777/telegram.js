// routes/telegram.js — Telegram bot (serverless webhook on Vercel).
// Customers can register through Telegram; their data is saved as a lead
// (source = 'telegram') into the same database the CRM reads.
//
// Required env var:  TELEGRAM_BOT_TOKEN   (from @BotFather)
// Optional:          TELEGRAM_WEBHOOK_SECRET   (protects the webhook + /setup)
//                    TELEGRAM_ADMIN_CHAT_ID    (gets a ping on every new lead)
const express = require('express');
const db = require('../db/pool');

const router = express.Router();
const TG = process.env.TELEGRAM_BOT_TOKEN;

// ---- Telegram API helper (Node 18+ has global fetch) ----
async function tg(method, payload) {
  if (!TG) return null;
  try {
    const r = await fetch(`https://api.telegram.org/bot${TG}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return await r.json();
  } catch (e) {
    console.error('telegram api error:', e.message);
    return null;
  }
}

// ---- conversation state (stored in DB so it survives serverless cold starts) ----
async function getSession(chatId) {
  const { rows } = await db.query('SELECT step, data FROM bot_sessions WHERE chat_id = $1', [chatId]);
  return rows[0] || null;
}
async function setSession(chatId, step, data) {
  await db.query(
    `INSERT INTO bot_sessions (chat_id, step, data, updated_at)
     VALUES ($1, $2, $3::jsonb, now())
     ON CONFLICT (chat_id) DO UPDATE SET step = $2, data = $3::jsonb, updated_at = now()`,
    [chatId, step, JSON.stringify(data || {})]
  );
}
async function clearSession(chatId) {
  await db.query('DELETE FROM bot_sessions WHERE chat_id = $1', [chatId]);
}

const BUSINESS_OPTIONS = [
  'E-commerce / Onlayn do\'kon', 'HoReCa (restoran, kafe)', 'Ta\'lim',
  'Tibbiyot / Klinika', 'Ko\'chmas mulk', 'Xizmat ko\'rsatish',
  'Ishlab chiqarish', 'Boshqa',
];

async function handleUpdate(update) {
  const msg = update.message;
  if (!msg) return; // ignore edits, callbacks, etc.
  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();
  const contact = msg.contact;

  // /start (or restart at any time)
  if (/^\/start/.test(text)) {
    await setSession(chatId, 'name', {});
    return tg('sendMessage', {
      chat_id: chatId,
      text:
        'Assalomu alaykum! 👋\nZaman Marketing Agency — bepul marketing auditi uchun ' +
        'ma\'lumotlaringizni qoldiring.\n\nIltimos, ism va familiyangizni yozing:',
      reply_markup: { remove_keyboard: true },
    });
  }

  const sess = await getSession(chatId);
  if (!sess) {
    return tg('sendMessage', { chat_id: chatId, text: 'Boshlash uchun /start buyrug\'ini yuboring.' });
  }
  const data = sess.data || {};

  if (sess.step === 'name') {
    if (text.length < 2) return tg('sendMessage', { chat_id: chatId, text: 'Iltimos, to\'liq ismingizni yozing:' });
    data.full_name = text;
    await setSession(chatId, 'phone', data);
    return tg('sendMessage', {
      chat_id: chatId,
      text: `Rahmat, ${data.full_name}!\nEndi telefon raqamingizni yuboring 👇`,
      reply_markup: {
        keyboard: [[{ text: '📱 Raqamni yuborish', request_contact: true }]],
        resize_keyboard: true, one_time_keyboard: true,
      },
    });
  }

  if (sess.step === 'phone') {
    let phone = (contact ? contact.phone_number : text || '').trim();
    if (!phone || phone.replace(/\D/g, '').length < 7) {
      return tg('sendMessage', { chat_id: chatId, text: 'To\'g\'ri telefon raqam yuboring (masalan +998 90 123 45 67):' });
    }
    data.phone = phone;
    await setSession(chatId, 'business', data);
    return tg('sendMessage', {
      chat_id: chatId,
      text: 'Biznesingiz qaysi sohada? Tanlang yoki yozing:',
      reply_markup: { keyboard: BUSINESS_OPTIONS.map((o) => [{ text: o }]), resize_keyboard: true, one_time_keyboard: true },
    });
  }

  if (sess.step === 'business') {
    data.business_type = text || 'Boshqa';
    try {
      await db.query(
        `INSERT INTO leads (full_name, phone, business_type, message, source)
         VALUES ($1, $2, $3, $4, 'telegram')`,
        [data.full_name, data.phone, data.business_type, 'Telegram bot orqali yuborilgan']
      );
    } catch (e) {
      console.error('telegram lead insert failed:', e.message);
    }
    await clearSession(chatId);

    const adminChat = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (adminChat) {
      tg('sendMessage', {
        chat_id: adminChat,
        text: `🔔 Yangi lid (Telegram)\n👤 ${data.full_name}\n📞 ${data.phone}\n🏢 ${data.business_type}`,
      });
    }
    return tg('sendMessage', {
      chat_id: chatId,
      text: `Rahmat, ${data.full_name}! ✅\nArizangiz qabul qilindi. Jamoamiz 24 soat ichida siz bilan bog\'lanadi.`,
      reply_markup: { remove_keyboard: true },
    });
  }
}

// ---- webhook endpoint (Telegram POSTs updates here) ----
router.post('/', async (req, res) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && req.get('X-Telegram-Bot-Api-Secret-Token') !== secret) {
    return res.status(401).json({ ok: false });
  }
  try {
    if (TG) await handleUpdate(req.body);
  } catch (e) {
    console.error('bot handle error:', e.message);
  }
  res.json({ ok: true });
});

// ---- one-time setup: register the webhook with Telegram ----
// GET /api/telegram/setup?secret=YOUR_WEBHOOK_SECRET
router.get('/setup', async (req, res) => {
  if (!TG) return res.status(400).json({ error: 'TELEGRAM_BOT_TOKEN sozlanmagan' });
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) return res.status(400).json({ error: 'Avval TELEGRAM_WEBHOOK_SECRET ni sozlang (xavfsizlik uchun)' });
  if (req.query.secret !== secret) return res.status(401).json({ error: 'secret noto\'g\'ri' });

  const base = (req.query.url || `https://${req.get('host')}`).replace(/\/$/, '');
  const hookUrl = `${base}/api/telegram`;
  const r = await tg('setWebhook', { url: hookUrl, secret_token: secret });
  res.json({ set_to: hookUrl, telegram: r });
});

// GET /api/telegram/info — check webhook status
router.get('/info', async (_req, res) => {
  if (!TG) return res.status(400).json({ error: 'TELEGRAM_BOT_TOKEN sozlanmagan' });
  res.json(await tg('getWebhookInfo', {}));
});

module.exports = router;
