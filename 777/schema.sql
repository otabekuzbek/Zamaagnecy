-- ============================================================
--  ZAMAN AGENCY — PostgreSQL schema
--  Run once against an empty database:
--    psql "$DATABASE_URL" -f db/schema.sql
-- ============================================================

-- UUIDs for public-facing ids (so they aren't guessable)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------- enums ----------
DO $$ BEGIN
  CREATE TYPE lead_status AS ENUM
    ('new','contacted','qualified','proposal_sent','won','lost');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin','manager');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------- admin / CRM users ----------
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'admin',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- leads (CRM core) ----------
CREATE TABLE IF NOT EXISTS leads (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name      TEXT NOT NULL,
  phone          TEXT NOT NULL,
  company        TEXT,
  business_type  TEXT,
  budget         TEXT,
  message        TEXT,
  status         lead_status NOT NULL DEFAULT 'new',
  source         TEXT DEFAULT 'website',
  assigned_to    UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_leads_status     ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at  ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_business    ON leads(business_type);

-- ---------- lead notes (activity log) ----------
CREATE TABLE IF NOT EXISTS lead_notes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id     UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  author_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notes_lead ON lead_notes(lead_id);

-- ============================================================
--  CONTENT MANAGEMENT  (admin panel edits these, no code needed)
-- ============================================================

CREATE TABLE IF NOT EXISTS services (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  icon        TEXT,
  title       TEXT NOT NULL,
  description TEXT,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS projects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  category    TEXT,
  image_url   TEXT,
  result      TEXT,
  detail      TEXT,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS testimonials (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  company     TEXT,
  avatar_url  TEXT,
  quote       TEXT NOT NULL,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS case_studies (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client      TEXT NOT NULL,
  problem     TEXT,
  solution    TEXT,
  result      TEXT,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS faqs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question    TEXT NOT NULL,
  answer      TEXT NOT NULL,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS media (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url         TEXT NOT NULL,
  filename    TEXT,
  mime_type   TEXT,
  size_bytes  BIGINT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- key/value store for hero text, contact info, theme tokens, etc.
-- value is JSONB so the theme builder can store arbitrary structures.
CREATE TABLE IF NOT EXISTS site_settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Telegram bot conversation state (per chat). Lets the serverless bot
-- remember which step a user is on between messages.
CREATE TABLE IF NOT EXISTS bot_sessions (
  chat_id     BIGINT PRIMARY KEY,
  step        TEXT,
  data        JSONB NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- auto-update updated_at on leads ----------
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leads_touch ON leads;
CREATE TRIGGER trg_leads_touch BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

-- ---------- seed defaults ----------
INSERT INTO site_settings (key, value) VALUES
  ('contact', '{"phone":"+998 90 000 00 00","email":"hello@zaman.agency","address":"Toshkent, O''zbekiston"}'),
  ('site', '{"brand":"ZAMAN","heroBadge":"O''zbekistondagi natijaga yo''naltirilgan agentlik","heroTitle":"Biznesingizni marketing orqali","heroHighlight":"o''stiramiz","heroSubtitle":"Strategiya, dizayn va reklama — o''lchanadigan natija uchun bitta jamoada.","ctaPrimary":"BEPUL AUDIT OLISH","ctaSecondary":"Portfelni ko''rish","contactTitle":"Biznesingiz uchun o''sish rejasini oling","footerAbout":"Biznesingizni marketing orqali o''stiramiz. Strategiya, dizayn va reklama — o''lchanadigan natija uchun bitta jamoada."}'),
  ('integrations', '{"fb_pixel":""}'),
  ('theme',   '{"primary":"#2680FF","bg":"#060910","font":"Inter"}')
ON CONFLICT (key) DO NOTHING;
