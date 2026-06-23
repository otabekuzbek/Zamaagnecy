-- ============================================================
--  ZAMAN AGENCY — seed content (optional but recommended)
--  Loads the current landing-page content into the database so the
--  admin "Kontent" panel starts populated and editable.
--  Safe to run once on a fresh database (skips if data already exists).
--    psql "$DATABASE_URL" -f db/seed.sql      (or paste into Neon SQL editor)
--  Uses $$...$$ dollar-quoting so apostrophes need no escaping.
-- ============================================================

-- ---- services ----
INSERT INTO services (icon, title, description, sort_order)
SELECT * FROM (VALUES
  ($$📱$$, $$SMM — Ijtimoiy tarmoqlar$$, $$Instagram, Telegram va TikTok'da brendni boshqarish, kontent va jamoa bilan o'sish. Obunachidan emas — sotuvdan boshlaymiz.$$, 1),
  ($$🎯$$, $$Maqsadli reklama (Target)$$, $$Facebook, Instagram va Google'da aniq auditoriyaga reklama. Har bir so'mning qayerga ketishini va qancha qaytishini ko'rasiz.$$, 2),
  ($$🎨$$, $$Brending va dizayn$$, $$Logo, firma identifikatsiyasi va premium vizual uslub. Birinchi qarashda eslab qoladigan, ishonch uyg'otadigan brend.$$, 3),
  ($$💻$$, $$Veb-sayt yaratish$$, $$Konversiyaga yo'naltirilgan, tez va zamonaviy saytlar. Faqat chiroyli emas — mijozni harakatga undaydigan dizayn.$$, 4),
  ($$🎬$$, $$Kontent ishlab chiqarish$$, $$Professional foto, video va matnli kontent strategiyasi. Auditoriyaga gapiradigan va e'tiborni ushlaydigan materiallar.$$, 5),
  ($$📊$$, $$Marketing strategiya$$, $$Bozor va raqobatchilar tahlili, voronka va o'sish rejasi. Tasodifiy harakatlar emas — aniq yo'l xaritasi.$$, 6)
) AS v(icon,title,description,sort_order)
WHERE NOT EXISTS (SELECT 1 FROM services);

-- ---- projects ----
INSERT INTO projects (title, category, result, detail, sort_order)
SELECT * FROM (VALUES
  ($$Aurora Cosmetics$$, $$Target reklama$$, $$+312% sotuv$$, $$Kosmetika brendi uchun Instagram va Facebook'da to'liq reklama voronkasi qurdik. Auditoriyani segmentlab, remarketing va kreativ A/B testlari orqali xarid narxini sezilarli pasaytirdik.$$, 1),
  ($$Silk Coffee$$, $$SMM$$, $$+180% tashrif$$, $$Qahvaxonalar tarmog'i uchun Instagram va Telegram'da jamoa qurdik. Lokal kontent, influencer hamkorlik va aksiyalar orqali oflayn tashriflarni oshirdik.$$, 2),
  ($$NurFinance$$, $$Veb-sayt$$, $$x2.4 konversiya$$, $$Moliyaviy xizmatlar uchun konversiyaga yo'naltirilgan korporativ sayt ishlab chiqdik. Tezlik, ishonch elementlari va aniq CTA orqali ariza sonini ikki baravardan oshirdik.$$, 3),
  ($$Karvon Logistics$$, $$Brending$$, $$Premium rebrending$$, $$Logistika kompaniyasi uchun to'liq rebrending: yangi logo, firma uslubi va kommunikatsiya tili. Brend bozorda premium segmentga chiqdi.$$, 4),
  ($$EduPro Academy$$, $$Target$$, $$−45% lid narxi$$, $$Ta'lim markazi uchun lid generatsiya voronkasi qurdik. Kontent va remarketing orqali sifatli arizalar sonini oshirib, har bir lid narxini 45% pasaytirdik.$$, 5),
  ($$MediCore Clinic$$, $$SMM$$, $$+140% bron$$, $$Tibbiyot klinikasi uchun ishonchli kontent strategiyasi va target. Mutaxassislar bilan video kontent va aniq voronka orqali onlayn bronlarni oshirdik.$$, 6)
) AS v(title,category,result,detail,sort_order)
WHERE NOT EXISTS (SELECT 1 FROM projects);

-- ---- testimonials ----
INSERT INTO testimonials (name, company, quote, sort_order)
SELECT * FROM (VALUES
  ($$Diyor Rahimov$$, $$Asoschi · Aurora Cosmetics$$, $$Zaman Agency bilan ishlagach, marketing bizning xarajat moddamizdan o'sish dvigateliga aylandi. 3 oyda sotuvimiz uch baravar oshdi.$$, 1),
  ($$Malika Karimova$$, $$Marketing direktori · NurFinance$$, $$Eng yoqqani — har hafta aniq hisobot olamiz. Pul qayerga ketyapti, qancha qaytyapti — hammasi shaffof. Bu darajadagi mas'uliyatni kam uchratganman.$$, 2),
  ($$Jamshid To'rayev$$, $$Direktor · Karvon Logistics$$, $$Rebrendingdan keyin bizni butunlay boshqacha qabul qila boshlashdi. Premium segmentga chiqdik va narxni oshira oldik. Professional jamoa.$$, 3),
  ($$Sevara Yo'ldosheva$$, $$Asoschi · EduPro Academy$$, $$Lid narxini deyarli ikki baravar pasaytirishdi, ariza sifati esa oshdi. Endi to'liq guruhlarni reklama orqali to'ldiryapmiz.$$, 4)
) AS v(name,company,quote,sort_order)
WHERE NOT EXISTS (SELECT 1 FROM testimonials);

-- ---- faqs ----
INSERT INTO faqs (question, answer, sort_order)
SELECT * FROM (VALUES
  ($$Natijani qachon ko'raman?$$, $$Birinchi natijalar odatda 2–4 hafta ichida ko'rina boshlaydi, barqaror o'sish esa 2–3 oyda shakllanadi. Aniq muddat sohaga va byudjetga bog'liq — auditda buni ochiq aytamiz.$$, 1),
  ($$Narxlar qanday shakllanadi?$$, $$Narx tanlangan xizmatlar, ish hajmi va maqsadlarga qarab belgilanadi. Bepul auditdan so'ng sizga aniq, yashirin to'lovlarsiz taklif tayyorlaymiz.$$, 2),
  ($$Reklama byudjeti narxga kiradimi?$$, $$Yo'q. Agentlik xizmati va reklama byudjeti alohida. Reklama puli to'g'ridan-to'g'ri platformaga ketadi va siz uni to'liq nazorat qilasiz — biz esa uni samarali ishlatamiz.$$, 3),
  ($$Qaysi sohalar bilan ishlaysiz?$$, $$E-commerce, HoReCa, ta'lim, tibbiyot, ko'chmas mulk, xizmat ko'rsatish va boshqa ko'plab sohalar bilan tajribamiz bor. Avval sohangizni o'rganamiz, keyin strategiya quramiz.$$, 4),
  ($$Hisobotlarni qanday olaman?$$, $$Har hafta tushunarli hisobot olasiz: sarflangan byudjet, lidlar, konversiya va keyingi qadamlar. Istalgan vaqtda shaxsiy menejeringizga murojaat qilishingiz mumkin.$$, 5),
  ($$Bepul audit nimani o'z ichiga oladi?$$, $$Joriy marketingingizni, raqobatchilaringizni va o'sish imkoniyatlarini tahlil qilamiz. Yakunida aniq tavsiyalar va keyingi qadamlar rejasini beramiz — hech qanday majburiyatsiz.$$, 6)
) AS v(question,answer,sort_order)
WHERE NOT EXISTS (SELECT 1 FROM faqs);
