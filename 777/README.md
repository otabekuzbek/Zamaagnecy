# Zaman Agency

A premium marketing-agency website, a CRM admin panel, and a lead API — all in
**one project that deploys to Vercel as a single app**. The website, the admin
panel, and the API all live on the same domain, so everything connects with zero
configuration (no CORS, no separate backend URL).

> 🇺🇿 **Bosqichma-bosqich o'rnatish qo'llanmasi (o'zbekcha):** `DEPLOYMENT.md` faylini oching.

## What's inside

| Part | File(s) | Status |
|------|---------|--------|
| Landing page (10 sections, Uzbek, dark/light, responsive) | `index.html` → served at `/` | ✅ Done |
| CRM admin panel (login, dashboard, charts, lead management) | `admin.html` → served at `/admin` | ✅ Done |
| Lead + CRM API (Express, JWT, validation) as a Vercel function | `api/`, `app.js`, `routes/` | ✅ Done & tested |
| PostgreSQL schema (CRM + content tables) | `db/schema.sql` | ✅ Done |
| SEO (`robots.txt`, `sitemap.xml`, meta, JSON-LD) | root + in `index.html` | ✅ Done |
| Admin content editing (services/portfolio/FAQ CRUD) | "Kontent" tab placeholder | ⛓️ Next build |
| Theme builder | — | ⛓️ Next build |

The whole API was tested end-to-end against a real PostgreSQL database: env-var
admin login (no DB/registration needed), public lead submission, authenticated CRM
listing, analytics, status updates, notes, delete, content CRUD, large base64 image
upload (~800 KB stored intact), site/contact/integration settings, and the full
**Telegram bot** conversation creating a lead (both typed phone and contact-share) —
all pass, with no secrets exposed via the public settings endpoint. Edits in the
admin "Kontent" tab appear live on the landing page (it fetches content + settings
from the API, with the built-in content as a fallback).

## Project structure

```
.
├── index.html            # landing page        → /
├── admin.html            # CRM / admin panel    → /admin
├── robots.txt            # → /robots.txt
├── sitemap.xml           # → /sitemap.xml
├── api/
│   └── index.js          # Vercel serverless entry (runs the Express app)
├── app.js                # Express app (routes, security) — no listen()
├── server.local.js       # local dev server (npm run dev)
├── routes/
│   ├── auth.js           # admin register (bootstrap) + login
│   ├── leads.js          # public submit + CRM CRUD + notes + analytics
│   ├── content.js        # content CRUD (services/projects/testimonials/faqs)
│   ├── settings.js       # site settings (texts, contact, Facebook Pixel)
│   └── telegram.js       # Telegram bot webhook (lead capture)
├── middleware/auth.js    # JWT verify + role gate
├── db/
│   ├── schema.sql        # full PostgreSQL schema
│   ├── seed.sql          # current site content (optional, recommended)
│   └── pool.js           # pg pool (serverless-tuned)
├── scripts/setup-db.js   # create tables without psql (npm run db:setup)
├── vercel.json           # routes /api/* to the function, /admin → admin.html
├── package.json
└── .env.example
```

## Deploy to Vercel (summary)

Full beginner walkthrough with every click is in **`DEPLOYMENT.md`**. Short version:

1. **Database** — create a free PostgreSQL on [Neon](https://neon.tech) or
   [Supabase](https://supabase.com). Copy its **pooled** connection string.
2. **Load the schema** — paste the contents of `db/schema.sql` into the
   provider's SQL editor and run it (creates all 11 tables; re-running is safe).
   Then optionally run `db/seed.sql` to pre-load the current site content.
3. **Set env vars** — at minimum `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`,
   `JWT_SECRET`. Optional: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`,
   `TELEGRAM_ADMIN_CHAT_ID`. See `.env.example` and `DEPLOYMENT.md`.
3. **Push to GitHub** — commit this folder to a new repo.
4. **Import to Vercel** — New Project → import the repo → **Add Environment
   Variables**:
   - `DATABASE_URL` = your pooled connection string
   - `JWT_SECRET` = a long random string
   - `CORS_ORIGIN` = your site URL (e.g. `https://your-project.vercel.app`)
   Deploy.
5. **Create your admin** — open `https://your-site/admin`, click **"Admin
   hisobini yarating"**, enter name/email/password. (This works only once.)

Done — the landing form saves leads to your database, and they appear in the
admin panel in real time.

## Run locally (optional)

```bash
npm install
cp .env.example .env        # fill DATABASE_URL + JWT_SECRET
npm run db:setup            # create tables
npm run dev                 # API at http://localhost:4000
```
Open `index.html` / `admin.html` directly, or serve the folder with `npx serve`.
The admin panel also has a **demo mode** (sample data, no server) — just click
"Demo rejimida ko'rish" on the login screen.

## API reference

Base: same domain as the site (e.g. `https://your-site/api`).

**Public**
- `POST /api/leads` — landing form (`fullName, phone, company?, businessType?, budget?, message?`), rate-limited.
- `GET /api/health`

**Auth**
- `POST /api/auth/register` — first admin only (locks afterward).
- `POST /api/auth/login` → `{ token, user }`

**CRM** (header `Authorization: Bearer <token>`)
- `GET /api/leads` — filter: `?status=&businessType=&budget=&from=&to=&q=`
- `GET /api/leads/:id` · `PATCH /api/leads/:id` · `DELETE /api/leads/:id`
- `POST /api/leads/:id/notes`
- `GET /api/leads/analytics/summary`

**Content** — `:type` ∈ `services | projects | testimonials | faqs | case_studies`
- `GET /api/content/:type` — public (landing page reads this)
- `POST /api/content/:type` · `PATCH /api/content/:type/:id` · `DELETE /api/content/:type/:id` — admin
- `GET /api/settings` (public; returns `contact`, `site`, `integrations`, `theme`) · `PUT /api/settings/:key` (admin)

**Telegram bot** (set `TELEGRAM_BOT_TOKEN`)
- `POST /api/telegram` — webhook (Telegram calls this; verified by secret header)
- `GET /api/telegram/setup?secret=...` — register the webhook to this domain
- `GET /api/telegram/info` — webhook status

Login note: `POST /api/auth/login` takes `{ login, password }` and matches the
`ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars — no registration step is required.

Statuses: `new · contacted · qualified · proposal_sent · won · lost`.

## Security

JWT auth (7-day tokens), bcrypt password hashing (12 rounds), `express-validator`
on all writes, parameterized SQL everywhere, `helmet` headers, rate limiting, and
a register endpoint that disables itself after the first admin. Tokens are sent in
the `Authorization` header (not cookies), so CSRF doesn't apply.

## Optional next steps

- **Theme builder** — edits `site_settings.theme`; both pages already use CSS
  variables, so it wires in cleanly.
- **Case-studies editor** — the API + table already exist; add a tab like the
  others to manage them (currently the case-studies section is static).
- **Media uploads** — add an upload endpoint writing to the `media` table.
- **React/Vite conversion**, if you want one buildable codebase.
