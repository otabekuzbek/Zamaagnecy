# 🚀 O'rnatish qo'llanmasi — GitHub + Vercel (+ Telegram bot)

Bu qo'llanma saytni, admin panelni, CRM tizimini, kontent boshqaruvini va
**Telegram botni** internetga joylashtirishni **bosqichma-bosqich** tushuntiradi.
Dasturchi bo'lishingiz shart emas — har bir qadamni ketma-ket bajaring.

Hammasi **bepul** tariflarda ishlaydi (Vercel, Neon, GitHub).

Sizga kerak bo'ladi:
- GitHub akkaunti — https://github.com
- Vercel akkaunti — https://vercel.com (GitHub orqali kiring)
- Neon akkaunti (ma'lumotlar bazasi) — https://neon.tech
- (ixtiyoriy) Telegram'da **@BotFather** — bot tokeni uchun

Jami vaqt: ~15–20 daqiqa.

---

## 1-qadam. Ma'lumotlar bazasini yaratish (Neon)

Lidlar, kontent va bot ma'lumotlari shu bazada saqlanadi.

1. https://neon.tech → **Sign up** (GitHub bilan eng oson).
2. **Create project**. Nom: `zaman`.
3. **Connection string** (ulanish manzili) ko'rsatiladi:
   - **"Pooled connection"** (Connection pooling) yoqilganini tanlang — Vercel uchun muhim.
   - Manzilni to'liq nusxalang:
     `postgresql://user:parol@ep-...-pooler.region.aws.neon.tech/zaman?sslmode=require`
4. Bu manzilni vaqtincha saqlab qo'ying.

---

## 2-qadam. Jadvallarni yaratish va kontentni yuklash

1. Neon'da chap menyudan **SQL Editor** ni oching.
2. Loyihadagi **`db/schema.sql`** ichidagi BARCHA matnni nusxalang, SQL Editorga
   joylashtiring va **Run** bosing. Xatosiz natija = jadvallar tayyor (11 ta jadval). ✅
3. **Kontentni yuklash (tavsiya etiladi):** SQL Editorni tozalab, **`db/seed.sql`**
   ichidagi matnni joylashtiring va **Run** bosing. Bu saytdagi joriy kontentni
   (xizmatlar, portfel, sharhlar, FAQ) bazaga yuklaydi — admin paneldagi "Kontent"
   bo'limi to'la holda ochiladi.

> `seed.sql` ishlatmasangiz ham sayt ishlaydi: "Kontent" bo'limi bo'sh bo'ladi va
> sayt o'rnatilgan (built-in) matnlarni ko'rsatadi. Element qo'shsangiz — saytda paydo bo'ladi.

> **Eslatma (mavjud bazani yangilash):** `schema.sql` ni qayta ishga tushirish
> **xavfsiz** — u mavjud ma'lumotlarni o'chirmaydi, faqat yangi jadval/sozlamalarni
> qo'shadi (`bot_sessions` va sayt matnlari). Allaqachon bazangiz bo'lsa, uni
> qaytadan Run qiling.

---

## 3-qadam. Kodni GitHubga yuklash

1. https://github.com/new → Repository nomi: `zaman-agency`. **Create repository**.
2. **"uploading an existing file"** havolasini bosing.
3. Loyiha papkasidagi BARCHA fayl/papkalarni tanlang yoki sudrab tashlang
   (`index.html`, `admin.html`, `app.js`, `api`, `routes`, `db`, `middleware`,
   `scripts`, `package.json`, `vercel.json`, ...).
   - ⚠️ `node_modules` papkasini YUKLAMANG (`.gitignore` uni chetlab o'tadi).
4. **Commit changes**.

> Terminal biladigan bo'lsangiz:
> ```
> git init && git add . && git commit -m "Zaman Agency"
> git branch -M main
> git remote add origin https://github.com/USERNAME/zaman-agency.git
> git push -u origin main
> ```

---

## 4-qadam. Vercelga joylashtirish + sozlamalar (env)

1. https://vercel.com → **Add New… → Project** → `zaman-agency` ni **Import**.
2. Deploy'dan OLDIN **Environment Variables** bo'limini oching va quyidagilarni qo'shing:

   | Name | Value | Izoh |
   |------|-------|------|
   | `DATABASE_URL` | Neon **pooled** manzili | 1-qadamdan |
   | `ADMIN_USERNAME` | masalan `admin` | admin panelga **login** |
   | `ADMIN_PASSWORD` | kuchli parol | admin panelga **parol** |
   | `JWT_SECRET` | uzun tasodifiy matn | sessiyani himoyalaydi |
   | `CORS_ORIGIN` | `*` (yoki sayt manzili) | bir domenda bo'lsa `*` mayli |

   **Telegram bot uchun (ixtiyoriy, lekin siz so'ragansiz):**

   | Name | Value | Izoh |
   |------|-------|------|
   | `TELEGRAM_BOT_TOKEN` | @BotFather bergan token | 7-qadamga qarang |
   | `TELEGRAM_WEBHOOK_SECRET` | tasodifiy matn | botni himoyalaydi |
   | `TELEGRAM_ADMIN_CHAT_ID` | sizning chat id | yangi lid haqida xabar (ixtiyoriy) |

   - `JWT_SECRET` / `TELEGRAM_WEBHOOK_SECRET` uchun uzun tasodifiy matn yozing
     (masalan `zaman_8x4Kq2mP9vLrT6wYbN3sD7fHj1cG5aZ0eU`). Hech kimga aytmang.
   - `ADMIN_USERNAME` va `ADMIN_PASSWORD` — bu sizning admin panelga kirish login/parolingiz.

3. **Deploy** → bir-ikki daqiqa kuting → Vercel manzil beradi:
   `https://zaman-agency.vercel.app` 🎉

---

## 5-qadam. Admin panelga kirish (login + parol, serversiz)

1. `https://SIZNING-SAYT.vercel.app/admin` ni oching.
2. **Login** maydoniga `ADMIN_USERNAME` ni, **Parol** ga `ADMIN_PASSWORD` ni kiriting → **Kirish**.
3. Tugadi — siz admin paneldasiz.

> Ro'yxatdan o'tish (registratsiya) **kerak emas**. Login/parol to'g'ridan-to'g'ri
> Vercel sozlamalaridan (`ADMIN_USERNAME` / `ADMIN_PASSWORD`) olinadi. Parolni
> o'zgartirmoqchi bo'lsangiz — Vercelda shu o'zgaruvchini yangilab, qayta deploy qiling.

---

## 6-qadam. Saytni tahrirlash (kodsiz)

Admin panel → **Kontent** bo'limi:

- **Xizmatlar / Portfel / Sharhlar / FAQ** — qo'shish, tahrirlash, o'chirish.
  Portfel va sharhlarda **rasm yuklash** mavjud (kompyuteringizdan rasm tanlaysiz,
  u avtomatik siqilib bazaga saqlanadi).
- **Sozlamalar** bo'limida saytning matnlarini o'zgartirasiz:
  - **Brend nomi** — logoda va brauzer sarlavhasida (tab'da) ko'rinadigan nom.
  - **Bosh ekran (Hero)** — yorliq, sarlavha, tavsif, tugma matnlari.
  - **Footer** matni, **Aloqa** (telefon/email/manzil).
  - **Facebook Pixel ID** — Pixel'ni ulash uchun (pastga qarang).

O'zgartirib **Saqlash**ni bossangiz, saytni yangilab (refresh) ko'ring — o'zgarish jonli saytda paydo bo'ladi.

### Facebook Pixel ulash
1. Facebook **Events Manager** → Pixel yarating → **Pixel ID** (raqam) ni nusxalang.
2. Admin → **Kontent → Sozlamalar → Facebook Pixel ID** ga joylashtiring → **Saqlash**.
3. Tayyor: sayt har bir tashrifda `PageView`, forma yuborilganda `Lead` hodisasini yuboradi.

---

## 7-qadam. Telegram botni ulash (mijozlar Telegram orqali ro'yxatdan o'tishi uchun)

1. Telegram'da **@BotFather** ni oching → `/newbot` → nom va username bering →
   **token** beradi (masalan `7123456789:AAH...`).
2. Bu tokenni Vercelda `TELEGRAM_BOT_TOKEN` ga, va istalgan tasodifiy matnni
   `TELEGRAM_WEBHOOK_SECRET` ga yozing (4-qadam) → **Redeploy** qiling.
3. Botni saytga "ulash" (webhook). Brauzerda quyidagini oching:
   ```
   https://SIZNING-SAYT.vercel.app/api/telegram/setup?secret=TELEGRAM_WEBHOOK_SECRET_QIYMATI
   ```
   `{"ok":true ...}` ko'rsangiz — bot ulandi. ✅
   (Yoki terminalda: `node scripts/set-webhook.js https://SIZNING-SAYT.vercel.app`)
4. Botni Telegram'da oching, **/start** bosing. Bot ism → telefon → soha so'raydi,
   so'ng mijoz **admin paneldagi "Lidlar"** ro'yxatida paydo bo'ladi (manba: telegram).

> `TELEGRAM_ADMIN_CHAT_ID` ni qo'shsangiz, har yangi lid haqida shu chatga xabar keladi.
> Chat id ni bilish uchun Telegram'da **@userinfobot** ga yozing.
> Holatni tekshirish: `https://SIZNING-SAYT.vercel.app/api/telegram/info`

---

## 8-qadam. Tekshirish

1. Saytda formani to'ldirib **yuboring** → `/admin → Lidlar` da paydo bo'lsin. ✅
2. **Kontent**'da bir matn yoki rasmni o'zgartiring → saytda yangilanishini ko'ring. ✅
3. **Sozlamalar**'da brend nomini o'zgartiring → brauzer tab sarlavhasi va logoda yangilansin. ✅
4. (Bot ulagan bo'lsangiz) Telegram'da **/start** → lid CRM'da paydo bo'lsin. ✅

---

## Xavfsizlik haqida

Saytda quyidagi himoya choralari mavjud:
- **Parol env'da** — admin login/parol kodda emas, Vercel sozlamalarida saqlanadi.
- **JWT sessiya** — admin amallar imzolangan token bilan himoyalangan; `JWT_SECRET` sirli.
- **Brute-force himoya** — login'ga urinishlar cheklangan (15 daqiqada 40 marta).
- **So'rovlar cheklovi (rate limit)** va **Helmet** xavfsizlik sarlavhalari yoqilgan.
- **Bot tokeni hech qachon saytda ko'rinmaydi** — u faqat serverda (env), ommaviy
  `/api/settings` faqat ochiq ma'lumotni (matnlar, Pixel ID) qaytaradi.
- **Webhook himoyasi** — Telegram so'rovlari maxfiy token bilan tekshiriladi.

Maslahat: `ADMIN_PASSWORD`, `JWT_SECRET`, `TELEGRAM_WEBHOOK_SECRET` uzun va tasodifiy bo'lsin.

---

## O'z domeningizni ulash

1. Vercel → loyiha → **Settings → Domains** → domeningizni (masalan `zaman.uz`) qo'shing.
2. Vercel ko'rsatgan DNS yozuvlarini domen provayderingizda kiriting.
3. Domen ulangach, kerak bo'lsa `CORS_ORIGIN` ni yangi domenga to'g'rilab qayta deploy qiling.
4. Bot ishlatsangiz, 7-qadamdagi webhook'ni yangi domen bilan qayta o'rnating
   (`.../api/telegram/setup?secret=...`).

## Keyinchalik o'z serveringizga (VPS) qo'yish

Loyiha oddiy Node.js + PostgreSQL bo'lgani uchun istalgan serverga ham qo'yiladi:
1. Serverga Node.js 18+ va PostgreSQL o'rnating, `.env.example` asosida `.env` yarating.
2. `npm install` → `npm start` (yoki `server.local.js`). Front (`index.html`, `admin.html`)
   shu serverdan yoki Nginx orqali tarqatiladi.
3. Reverse-proxy (Nginx) + SSL (Let's Encrypt) qo'shing; bot webhook'ini domeningizga moslang.

---

## Muammolarni hal qilish

**Forma yuborilmayapti / admin bo'sh:** Vercelda env o'zgaruvchilar to'g'riligini,
`DATABASE_URL` **pooled** + `?sslmode=require` ekanini, 2-qadam bajarilganini tekshiring.

**Login ishlamayapti:** `ADMIN_USERNAME` / `ADMIN_PASSWORD` Vercelda kiritilgani va
oxirgi deploy shu o'zgaruvchilar bilan bo'lganini tekshiring (o'zgartirgach **Redeploy**).

**"Server xatosi":** Vercel → **Deployments → Functions / Logs** ga qarang (ko'pincha
noto'g'ri `DATABASE_URL`).

**Bot javob bermayapti:** `TELEGRAM_BOT_TOKEN` to'g'riligini, 7-qadamdagi `setup`
havolasini ochganingizni va `/api/telegram/info` da `url` ko'rinishini tekshiring.

**Rasm yuklanmayapti:** juda katta rasm bo'lsa, kichikroq (masalan < 5MB) rasm tanlang.
Rasmlar avtomatik siqiladi; baribir muammo bo'lsa, boshqa rasm bilan urinib ko'ring.

**O'zgartirish kiritish:** Faylni GitHubda tahrirlang/qayta yuklang → Vercel avtomatik qayta deploy qiladi.
