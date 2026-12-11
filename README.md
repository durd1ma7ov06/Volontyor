# UrDU Volontyor

Abu Rayhon Beruniy nomidagi Urganch davlat universiteti volontyorlik platformasi (volontyor.uz asosida).
Server: Node.js + Express. Baza: SQLite (bitta fayl, alohida dastur o‘rnatish shart emas).

## Imkoniyatlar

- Ro‘yxatdan o‘tish va login (parollar bcrypt bilan saqlanadi), uch til: o‘zbek, rus, ingliz
- Tadbirlar: qidiruv, filtr, ariza berish va bekor qilish, o‘rinlar soni cheklovi
- Ariza berishdan oldin: profil to‘ldirilgan va majburiy asosiy kurs tugatilgan bo‘lishi shart
- Tashkilotchi arizalarni tasdiqlaydi/rad etadi, qatnashganlarga soat kiritadi
- Ezgu soat, daraja (Bronza 0, Kumush 50, Oltin 150, Platina 300 soat), reyting (shu oy / barcha vaqt)
- Sertifikat: qatnashuv tasdiqlangach avtomatik beriladi, noyob kod bilan. Kod `/verify/<KOD>` sahifasida tekshiriladi
- Volontyorlar maktabi: kurslar va darslar, tugatgani uchun coin
- Market: Ezgu coin (1 soat = 10 coin) evaziga sovg‘alar, buyurtmalarni admin topshiradi
- Admin panel: tadbirlar, yangiliklar, kurslar, sovg‘alar, foydalanuvchilar, parolni tiklash, CSV hisobot

## Rollar

| Rol | Nima qila oladi |
|---|---|
| `volunteer` | Ro‘yxatdan o‘tgan har kim. Ariza beradi, kurs o‘qiydi, coin almashtiradi |
| `organizer` | Tadbir yaratadi va **faqat o‘z** tadbirlariga kelgan arizalarni boshqaradi |
| `admin` | Hamma narsa: kontent, foydalanuvchilar, rollar, buyurtmalar, hisobot |

Rolni admin panelda «Foydalanuvchilar» bo‘limida o‘zgartiradi. Birinchi administrator server birinchi ishga tushganda yaratiladi (pastga qarang).

## Tez ishga tushirish (kompyuteringizda)

Kerak: Node.js 20.12 yoki yangiroq (tavsiya: 22).

```bash
npm install
cp .env.example .env        # kerak bo‘lsa tahrirlang
npm start
```

Brauzerda http://localhost:3000 ni oching.

Birinchi ishga tushishda konsolda administrator logini va paroli chiqadi. Parolni o‘zingiz belgilash uchun `.env` ga `ADMIN_PASSWORD=...` yozing. Lokal sinovda HTTPS yo‘q, shuning uchun `.env` da `COOKIE_SECURE=0` va `NODE_ENV` qatorini olib tashlang (aks holda login cookie ishlamaydi).

Boshqa administrator qo‘shish yoki parolni tiklash:

```bash
npm run create-admin -- login "yangiParol123" "Ism Familiya"
```

## Serverga joylashtirish (Docker + Nginx + HTTPS)

Misol: Ubuntu server, domen `volontyor.example.uz` serverning IP manziliga yo‘naltirilgan.

1. Docker o‘rnating: https://docs.docker.com/engine/install/ubuntu/
2. Loyiha papkasini serverga ko‘chiring (masalan `/opt/urdu-volontyor`).
3. Sozlamalar:
   ```bash
   cd /opt/urdu-volontyor
   cp .env.example .env
   nano .env     # JWT_SECRET va ADMIN_PASSWORD ni to‘ldiring
   ```
4. Ishga tushiring:
   ```bash
   docker compose up -d --build
   docker compose logs -f      # administrator ma’lumotlari shu yerda chiqadi
   ```
   Ilova faqat `127.0.0.1:3000` da tinglaydi, tashqariga Nginx orqali chiqadi.
5. Nginx va HTTPS: `deploy/nginx.conf.example` ni `/etc/nginx/sites-available/` ga nusxalab domeningizga moslang, so‘ng `sudo certbot --nginx -d volontyor.example.uz`.
6. Brauzerda https://volontyor.example.uz ni oching va admin sifatida kiring.

Docker ishlatmasangiz: `deploy/urdu-volontyor.service.example` (systemd) dan foydalaning.

Yangilash: yangi fayllarni ko‘chiring va `docker compose up -d --build`. Baza `data/` papkasida qoladi.

## Zaxira nusxa

Barcha ma’lumot `data/urdu.db` faylida. Kunlik zaxira uchun `deploy/backup.sh.example` ni cron ga qo‘ying (`sqlite3` kerak: `sudo apt install sqlite3`). Zaxirani boshqa serverga ham nusxalab turing.

## Muhit o‘zgaruvchilari

`.env.example` faylida izohlari bilan berilgan: `PORT`, `NODE_ENV`, `TRUST_PROXY`, `COOKIE_SECURE`, `JWT_SECRET`, `ADMIN_LOGIN`, `ADMIN_PASSWORD`, `SEED_DEMO`, `DB_FILE`.

`SEED_DEMO=1` bo‘lsa, bo‘sh bazaga namunaviy tadbirlar, yangiliklar, kurslar va sovg‘alar qo‘shiladi. Real ma’lumotlarni admin panelda kiriting yoki namunalarni o‘chiring. Boshidan `SEED_DEMO=0` qilsangiz, baza bo‘sh boshlanadi.

## Tuzilma

```
server.js            Express serveri, xavfsizlik sarlavhalari
src/db.js            SQLite sxemasi (jadvallar)
src/api.js           Barcha API yo‘llari va ruxsat qoidalari
src/seed.js          Birinchi administrator va namunaviy kontent
src/util.js          Tekshiruv yordamchilari
scripts/create-admin.js
public/              Sayt: index.html, style.css, app.js
deploy/              Nginx, systemd, zaxira namunalari
```

## Xavfsizlik

Qilingan:
- Parollar bcrypt bilan; login va ro‘yxatdan o‘tishga urinishlar cheklangan (15 daqiqada 40 ta)
- Sessiya `httpOnly`, `SameSite=Lax` cookie ichidagi imzolangan token (30 kun). Parol o‘zgarganda eski sessiyalar bekor bo‘ladi
- Barcha o‘zgartiruvchi so‘rovlarda maxsus sarlavha talab qilinadi (CSRF himoyasi)
- Barcha ruxsatlar serverda tekshiriladi, SQL so‘rovlar parametrli
- Helmet va qat’iy Content-Security-Policy (faqat o‘z skriptlari)
- Foydalanuvchi matnlari sahifaga chiqarilganda eskeyp qilinadi

Siz qilishingiz kerak:
- Faqat HTTPS orqali ishlating
- `JWT_SECRET` va admin parolini kuchli qiling, `.env` va `data/` ni hech kimga bermang
- Zaxira nusxa oling, serverni yangilab turing

Maxfiylik: reytingda ism, fakultet va guruh hamma uchun ochiq ko‘rinadi, telefon esa faqat admin va tashkilotchiga. Talabalarga bu haqda ro‘yxatdan o‘tishda ogohlantirish matni qo‘shing.

## Hozircha yo‘q (keyingi bosqich)

- HEMIS yoki OneID orqali kirish. Hozir login va parol platformaning o‘zida. `src/api.js` dagi `/auth/*` yo‘llari shu joyga ulanadi
- Parolni email/SMS orqali tiklash. Hozir parolni admin tiklaydi (Foydalanuvchilar → Parol)
- Bildirishnomalar (Telegram, email)
- Sertifikatni PDF qilib berish. Hozir SVG, uni brauzerda ochib PDF qilib chop etish mumkin
- Katta yuklama uchun PostgreSQL. Bir universitet hajmida SQLite yetarli

## API (qisqacha)

Hammasi `/api` ostida, JSON. O‘zgartiruvchi so‘rovlarga `X-Requested-With: urdu` sarlavhasi kerak.

| Yo‘l | Kim | Vazifa |
|---|---|---|
| `GET /bootstrap` | hamma | Tadbirlar, yangiliklar, kurslar, market, reyting, mening ma’lumotlarim |
| `POST /auth/register`, `/auth/login`, `/auth/logout` | hamma | Kirish |
| `PUT /me`, `PUT /me/password` | kirgan | Profil, parol |
| `POST/DELETE /events/:id/apply` | kirgan | Ariza berish / bekor qilish |
| `POST /courses/:id/lessons/:i/toggle` | kirgan | Darsni belgilash |
| `POST /market/:id/redeem` | kirgan | Sovg‘a olish |
| `GET /manage`, `PATCH /applications/:id` | tashkilotchi, admin | Arizalarni boshqarish |
| `POST/PUT/DELETE /events` | tashkilotchi (o‘ziniki), admin | Tadbirlar |
| `/news`, `/courses`, `/market` (CRUD) | admin | Kontent |
| `PATCH /users/:id/role`, `/users/:id/password`, `DELETE /users/:id` | admin | Foydalanuvchilar |
| `GET /export/volunteers.csv` | admin | Hisobot |
| `GET /verify/:kod` (API emas, sahifa) | hamma | Sertifikatni tekshirish |
