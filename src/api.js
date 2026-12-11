'use strict';
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('./db');
const U = require('./util');

const SECRET = U.jwtSecret();
const COOKIE_SECURE = process.env.COOKIE_SECURE === '1' || process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== '0';
const COIN_PER_HOUR = 10;
const LEVELS = [
  { name: 'Bronza', min: 0 }, { name: 'Kumush', min: 50 }, { name: 'Oltin', min: 150 }, { name: 'Platina', min: 300 }
];
const levelName = h => LEVELS.filter(l => h >= l.min).pop().name;
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 10);

const api = express.Router();

/* ---------- umumiy yordamchilar ---------- */
const bad = (res, code = 'invalid', status = 400) => res.status(status).json({ error: code, code });
const idOf = v => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
const sid = n => String(n);
/** Butun son (yo'q bo'lsa 0), chegarada bo'lmasa null */
const intIn = (v, min, max) => { const n = v == null || v === '' ? 0 : Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : null; };

function loadUser(req, res, next) {
  req.user = null;
  const tok = req.cookies && req.cookies.token;
  if (tok) {
    try {
      const p = jwt.verify(tok, SECRET);
      const u = db.prepare('SELECT * FROM users WHERE id = ?').get(p.id);
      if (u && u.pass.slice(-12) === p.v) req.user = u;
    } catch (e) { /* yaroqsiz token: mehmon sifatida davom etamiz */ }
  }
  next();
}
const need = (...roles) => (req, res, next) => {
  if (!req.user) return bad(res, 'login', 401);
  if (roles.length && !roles.includes(req.user.role)) return bad(res, 'forbidden', 403);
  next();
};
/** CSRF himoyasi: o'zgartiruvchi so'rovlarda maxsus sarlavha kerak (boshqa saytdan yuborib bo'lmaydi) */
function csrfGuard(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  if (req.get('X-Requested-With') !== 'urdu') return bad(res, 'forbidden', 403);
  next();
}
function issueToken(res, u) {
  const token = jwt.sign({ id: u.id, v: u.pass.slice(-12) }, SECRET, { expiresIn: '30d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: COOKIE_SECURE, maxAge: 30 * 24 * 3600 * 1000, path: '/' });
}

/* ---------- ma'lumotlarni chiqarish ---------- */
function userStats(userId) {
  const hours = db.prepare("SELECT COALESCE(SUM(hours),0) h FROM applications WHERE user_id=? AND status='done'").get(userId).h;
  let courseCoins = 0;
  const courses = db.prepare('SELECT id, coins, lessons FROM courses').all();
  const prog = db.prepare('SELECT course_id, COUNT(*) n FROM progress WHERE user_id=? GROUP BY course_id').all(userId);
  const pm = Object.fromEntries(prog.map(p => [p.course_id, p.n]));
  for (const c of courses) {
    const n = U.parse(c.lessons, []).length;
    if (n > 0 && (pm[c.id] || 0) >= n) courseCoins += c.coins;
  }
  const spent = db.prepare('SELECT COALESCE(SUM(cost),0) s FROM orders WHERE user_id=?').get(userId).s;
  return { hours, balance: Math.round(hours * COIN_PER_HOUR) + courseCoins - spent };
}
function meOut(u) {
  if (!u) return null;
  const s = userStats(u.id);
  return { id: u.id, login: u.login, role: u.role, name: u.name, faculty: u.faculty, group: u.grp, phone: u.phone, hours: s.hours, balance: s.balance };
}
const evOut = e => ({
  id: sid(e.id), title: U.parse(e.title, {}), desc: U.parse(e.descr, {}), cat: e.cat, date: e.date, time: e.time,
  place: e.place, org: e.org, cap: e.cap, hours: e.hours, featured: !!e.featured, owner: e.owner_id, taken: e.taken || 0
});

function board(month) {
  const sql = `SELECT u.id uid, u.name, u.faculty, u.grp "group", SUM(a.hours) h
    FROM applications a JOIN users u ON u.id = a.user_id JOIN events e ON e.id = a.event_id
    WHERE a.status = 'done' ${month ? 'AND e.date LIKE ?' : ''}
    GROUP BY u.id HAVING h > 0 ORDER BY h DESC, u.name LIMIT 100`;
  const st = db.prepare(sql);
  return month ? st.all(U.today().slice(0, 7) + '%') : st.all();
}

/* ---------- boshlang'ich ma'lumotlar ---------- */
api.get('/bootstrap', (req, res) => {
  const events = db.prepare(`SELECT e.*, (SELECT COUNT(*) FROM applications a WHERE a.event_id = e.id AND a.status IN ('pending','approved','done')) taken
    FROM events e ORDER BY e.date`).all().map(evOut);
  const news = db.prepare('SELECT * FROM news ORDER BY date DESC, id DESC').all()
    .map(n => ({ id: sid(n.id), title: U.parse(n.title, {}), body: U.parse(n.body, {}), date: n.date }));
  const courses = db.prepare('SELECT * FROM courses ORDER BY required DESC, id').all()
    .map(c => ({ id: sid(c.id), title: U.parse(c.title, {}), desc: U.parse(c.descr, {}), required: !!c.required, coins: c.coins, lessons: U.parse(c.lessons, []) }));
  const market = db.prepare('SELECT * FROM market ORDER BY cost, id').all()
    .map(m => ({ id: sid(m.id), title: U.parse(m.title, {}), desc: U.parse(m.descr, {}), cost: m.cost }));
  const stats = {
    volunteers: db.prepare('SELECT COUNT(*) n FROM users').get().n,
    events: events.length,
    hours: db.prepare("SELECT COALESCE(SUM(hours),0) h FROM applications WHERE status='done'").get().h,
    certs: db.prepare('SELECT COUNT(*) n FROM certs').get().n
  };
  const out = { me: meOut(req.user), events, news, courses, market, stats, board: { all: board(false), month: board(true) }, my: null };
  if (req.user) {
    const uid = req.user.id;
    const apps = {};
    for (const a of db.prepare('SELECT id, event_id, status, hours FROM applications WHERE user_id=?').all(uid)) apps[sid(a.event_id)] = { id: a.id, status: a.status, hours: a.hours };
    const progress = {};
    for (const p of db.prepare('SELECT course_id, lesson FROM progress WHERE user_id=? ORDER BY lesson').all(uid)) (progress[sid(p.course_id)] = progress[sid(p.course_id)] || []).push(p.lesson);
    const orders = db.prepare('SELECT id, item_id, title, cost, status, created_at FROM orders WHERE user_id=? ORDER BY id DESC').all(uid)
      .map(o => ({ id: sid(o.id), item: o.item_id, title: o.title, cost: o.cost, given: o.status === 'given', ts: o.created_at }));
    const certs = {};
    for (const c of db.prepare('SELECT c.code, c.hours, c.event_id, e.date FROM certs c JOIN events e ON e.id = c.event_id WHERE c.user_id=?').all(uid)) certs[sid(c.event_id)] = { code: c.code, hours: c.hours, date: c.date };
    out.my = { apps, progress, orders, certs };
  }
  res.json(out);
});

/* ---------- avtorizatsiya ---------- */
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many', code: 'too_many' } });

api.post('/auth/register', authLimiter, (req, res) => {
  const b = req.body || {};
  const login = U.str(b.login, 40, 3), pass = typeof b.password === 'string' && b.password.length >= 8 && b.password.length <= 100;
  const name = U.str(b.name, 80, 2), faculty = U.str(b.faculty, 80, 2);
  const group = U.optStr(b.group, 30), phone = U.optStr(b.phone, 24);
  if (!login || !/^[A-Za-z0-9._@+-]+$/.test(login) || !pass || !name || !faculty || group === null || phone === null) return bad(res);
  try {
    const hash = bcrypt.hashSync(b.password, 10);
    const r = db.prepare('INSERT INTO users (login, pass, role, name, faculty, grp, phone, created_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(login, hash, 'volunteer', name, faculty, group, phone, Date.now());
    const u = db.prepare('SELECT * FROM users WHERE id=?').get(r.lastInsertRowid);
    issueToken(res, u);
    res.json({ me: meOut(u) });
  } catch (e) {
    if (String(e.code).startsWith('SQLITE_CONSTRAINT')) return bad(res, 'taken', 409);
    console.error(e); bad(res, 'server', 500);
  }
});

api.post('/auth/login', authLimiter, (req, res) => {
  const b = req.body || {};
  const login = U.str(b.login, 40, 1), pass = typeof b.password === 'string' ? b.password : '';
  if (!login || !pass || pass.length > 100) return bad(res, 'bad_creds', 401);
  const u = db.prepare('SELECT * FROM users WHERE login = ?').get(login);
  const ok = bcrypt.compareSync(pass, u ? u.pass : DUMMY_HASH);
  if (!u || !ok) return bad(res, 'bad_creds', 401);
  issueToken(res, u);
  res.json({ me: meOut(u) });
});

api.post('/auth/logout', (req, res) => { res.clearCookie('token', { path: '/' }); res.json({ ok: true }); });

api.put('/me', need(), (req, res) => {
  const b = req.body || {};
  const name = U.str(b.name, 80, 2), faculty = U.str(b.faculty, 80, 2), group = U.optStr(b.group, 30), phone = U.optStr(b.phone, 24);
  if (!name || !faculty || group === null || phone === null) return bad(res);
  db.prepare('UPDATE users SET name=?, faculty=?, grp=?, phone=? WHERE id=?').run(name, faculty, group, phone, req.user.id);
  res.json({ me: meOut(db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id)) });
});

api.put('/me/password', need(), authLimiter, (req, res) => {
  const b = req.body || {};
  if (typeof b.old !== 'string' || typeof b.password !== 'string' || b.password.length < 8 || b.password.length > 100) return bad(res);
  if (!bcrypt.compareSync(b.old, req.user.pass)) return bad(res, 'bad_creds', 401);
  db.prepare('UPDATE users SET pass=? WHERE id=?').run(bcrypt.hashSync(b.password, 10), req.user.id);
  issueToken(res, db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id));
  res.json({ ok: true });
});

/* ---------- ariza berish ---------- */
api.post('/events/:id/apply', need(), (req, res) => {
  const eid = idOf(req.params.id), u = req.user;
  const ev = eid && db.prepare('SELECT * FROM events WHERE id=?').get(eid);
  if (!ev) return bad(res, 'not_found', 404);
  if (ev.date < U.today()) return bad(res, 'past_ev');
  if (!u.name || !u.faculty) return bad(res, 'need_profile');
  for (const c of db.prepare('SELECT id, lessons FROM courses WHERE required = 1').all()) {
    const n = U.parse(c.lessons, []).length;
    const done = db.prepare('SELECT COUNT(*) n FROM progress WHERE user_id=? AND course_id=?').get(u.id, c.id).n;
    if (n > 0 && done < n) return bad(res, 'need_course');
  }
  const run = db.transaction(() => {
    const ex = db.prepare('SELECT * FROM applications WHERE user_id=? AND event_id=?').get(u.id, eid);
    if (ex && ex.status !== 'cancelled') return 'exists';
    if (ev.cap > 0) {
      const taken = db.prepare("SELECT COUNT(*) n FROM applications WHERE event_id=? AND status IN ('pending','approved','done')").get(eid).n;
      if (taken >= ev.cap) return 'full';
    }
    const now = Date.now();
    if (ex) db.prepare("UPDATE applications SET status='pending', hours=0, updated_at=? WHERE id=?").run(now, ex.id);
    else db.prepare("INSERT INTO applications (user_id, event_id, status, created_at, updated_at) VALUES (?,?,?,?,?)").run(u.id, eid, 'pending', now, now);
    return 'ok';
  });
  const r = run();
  if (r === 'exists') return bad(res, 'exists', 409);
  if (r === 'full') return bad(res, 'full', 409);
  res.json({ ok: true });
});

api.delete('/events/:id/apply', need(), (req, res) => {
  const eid = idOf(req.params.id);
  const r = db.prepare("UPDATE applications SET status='cancelled', updated_at=? WHERE user_id=? AND event_id=? AND status='pending'").run(Date.now(), req.user.id, eid);
  if (!r.changes) return bad(res, 'not_found', 404);
  res.json({ ok: true });
});

/* ---------- tashkilotchi: arizalarni boshqarish ---------- */
api.get('/manage', need('organizer', 'admin'), (req, res) => {
  const admin = req.user.role === 'admin';
  const apps = db.prepare(`SELECT a.id, a.status, a.hours, a.created_at ts, a.event_id, u.name, u.faculty, u.grp "group", u.phone, u.login
    FROM applications a JOIN users u ON u.id = a.user_id JOIN events e ON e.id = a.event_id
    WHERE a.status != 'cancelled' ${admin ? '' : 'AND e.owner_id = ?'} ORDER BY a.created_at`).all(...(admin ? [] : [req.user.id]))
    .map(a => ({ ...a, event_id: sid(a.event_id) }));
  const out = { apps, orders: [], users: [] };
  if (admin) {
    out.orders = db.prepare('SELECT o.id, o.title, o.cost, o.status, o.created_at ts, u.name user_name FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC').all()
      .map(o => ({ ...o, id: sid(o.id), given: o.status === 'given' }));
    out.users = db.prepare(`SELECT u.id, u.login, u.role, u.name, u.faculty, u.grp "group", u.phone, u.created_at,
      (SELECT COALESCE(SUM(hours),0) FROM applications a WHERE a.user_id=u.id AND a.status='done') hours FROM users u ORDER BY u.created_at DESC`).all();
  }
  res.json(out);
});

api.patch('/applications/:id', need('organizer', 'admin'), (req, res) => {
  const id = idOf(req.params.id);
  const a = id && db.prepare('SELECT * FROM applications WHERE id=?').get(id);
  if (!a || a.status === 'cancelled') return bad(res, 'not_found', 404);
  const ev = db.prepare('SELECT * FROM events WHERE id=?').get(a.event_id);
  if (req.user.role !== 'admin' && ev.owner_id !== req.user.id) return bad(res, 'forbidden', 403);
  const st = req.body && req.body.status;
  if (!['pending', 'approved', 'rejected', 'done'].includes(st)) return bad(res);
  let hours = 0;
  if (st === 'done') {
    hours = req.body.hours == null ? ev.hours : U.num(req.body.hours, 0, 200);
    if (hours === null) return bad(res);
  }
  db.transaction(() => {
    db.prepare('UPDATE applications SET status=?, hours=?, updated_at=? WHERE id=?').run(st, hours, Date.now(), id);
    if (st === 'done') {
      const ex = db.prepare('SELECT code FROM certs WHERE user_id=? AND event_id=?').get(a.user_id, a.event_id);
      if (ex) db.prepare('UPDATE certs SET hours=? WHERE code=?').run(hours, ex.code);
      else db.prepare('INSERT INTO certs (code, user_id, event_id, hours, issued_at) VALUES (?,?,?,?,?)').run(U.certCode(), a.user_id, a.event_id, hours, Date.now());
    } else {
      db.prepare('DELETE FROM certs WHERE user_id=? AND event_id=?').run(a.user_id, a.event_id);
    }
  })();
  res.json({ ok: true });
});

/* ---------- tadbirlar CRUD ---------- */
function readEvent(b) {
  b = b || {};
  const title = U.i18n(b.title, true, 200), desc = U.i18n(b.desc, false);
  const place = U.optStr(b.place, 120), org = U.optStr(b.org, 120), time = U.optStr(b.time, 40);
  const cap = intIn(b.cap, 0, 100000);
  const hours = U.num(b.hours, 0.01, 200);
  if (!title || !desc || place === null || org === null || time === null || cap === null || hours === null) return null;
  if (!['campus', 'city', 'mahalla', 'online'].includes(b.cat) || !U.isDate(b.date)) return null;
  return { title: JSON.stringify(title), descr: JSON.stringify(desc), cat: b.cat, date: b.date, time, place, org, cap, hours, featured: b.featured ? 1 : 0 };
}
api.post('/events', need('organizer', 'admin'), (req, res) => {
  const v = readEvent(req.body); if (!v) return bad(res);
  const r = db.prepare('INSERT INTO events (title, descr, cat, date, time, place, org, cap, hours, featured, owner_id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(v.title, v.descr, v.cat, v.date, v.time, v.place, v.org, v.cap, v.hours, v.featured, req.user.id, Date.now());
  res.json({ id: sid(r.lastInsertRowid) });
});
function ownEvent(req, res) {
  const id = idOf(req.params.id);
  const ev = id && db.prepare('SELECT * FROM events WHERE id=?').get(id);
  if (!ev) { bad(res, 'not_found', 404); return null; }
  if (req.user.role !== 'admin' && ev.owner_id !== req.user.id) { bad(res, 'forbidden', 403); return null; }
  return ev;
}
api.put('/events/:id', need('organizer', 'admin'), (req, res) => {
  const ev = ownEvent(req, res); if (!ev) return;
  const v = readEvent(req.body); if (!v) return bad(res);
  db.prepare('UPDATE events SET title=?, descr=?, cat=?, date=?, time=?, place=?, org=?, cap=?, hours=?, featured=? WHERE id=?')
    .run(v.title, v.descr, v.cat, v.date, v.time, v.place, v.org, v.cap, v.hours, v.featured, ev.id);
  res.json({ ok: true });
});
api.delete('/events/:id', need('organizer', 'admin'), (req, res) => {
  const ev = ownEvent(req, res); if (!ev) return;
  db.prepare('DELETE FROM events WHERE id=?').run(ev.id);
  res.json({ ok: true });
});

/* ---------- yangiliklar, kurslar, market CRUD (faqat admin) ---------- */
function crud(table, path, read) {
  api.post('/' + path, need('admin'), (req, res) => {
    const v = read(req.body); if (!v) return bad(res);
    const cols = Object.keys(v);
    const r = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map(c => v[c]));
    res.json({ id: sid(r.lastInsertRowid) });
  });
  api.put('/' + path + '/:id', need('admin'), (req, res) => {
    const id = idOf(req.params.id); const v = read(req.body);
    if (!id || !v) return bad(res);
    const cols = Object.keys(v);
    const r = db.prepare(`UPDATE ${table} SET ${cols.map(c => c + '=?').join(',')} WHERE id=?`).run(...cols.map(c => v[c]), id);
    if (!r.changes) return bad(res, 'not_found', 404);
    res.json({ ok: true });
  });
  api.delete('/' + path + '/:id', need('admin'), (req, res) => {
    const id = idOf(req.params.id);
    if (!id) return bad(res);
    db.prepare(`DELETE FROM ${table} WHERE id=?`).run(id);
    res.json({ ok: true });
  });
}
crud('news', 'news', b => {
  b = b || {};
  const title = U.i18n(b.title, true, 200), body = U.i18n(b.body, true, 8000);
  if (!title || !body || !U.isDate(b.date)) return null;
  return { title: JSON.stringify(title), body: JSON.stringify(body), date: b.date };
});
const textOrI18n = (v, max, required) => {
  if (typeof v === 'string') { const s = U.str(v, max, required ? 1 : 0); return s === null ? null : s; }
  return U.i18n(v, required, max);
};
crud('courses', 'courses', b => {
  b = b || {};
  const title = U.i18n(b.title, true, 200), desc = U.i18n(b.desc, false, 1000);
  const coins = intIn(b.coins, 0, 10000);
  if (!title || !desc || coins === null || !Array.isArray(b.lessons) || b.lessons.length < 1 || b.lessons.length > 60) return null;
  const lessons = [];
  for (const l of b.lessons) {
    if (!l) return null;
    const t = textOrI18n(l.title, 200, true), body = textOrI18n(l.body == null ? '' : l.body, 4000, false);
    if (!t || body === null) return null;
    lessons.push({ title: t, body });
  }
  return { title: JSON.stringify(title), descr: JSON.stringify(desc), required: b.required ? 1 : 0, coins, lessons: JSON.stringify(lessons) };
});
crud('market', 'market', b => {
  b = b || {};
  const title = U.i18n(b.title, true, 200), desc = U.i18n(b.desc, false, 500);
  const cost = b.cost == null ? null : intIn(b.cost, 1, 100000);
  if (!title || !desc || cost === null) return null;
  return { title: JSON.stringify(title), descr: JSON.stringify(desc), cost };
});

/* ---------- maktab va market ---------- */
api.post('/courses/:id/lessons/:i/toggle', need(), (req, res) => {
  const cid = idOf(req.params.id), i = Number(req.params.i);
  const c = cid && db.prepare('SELECT lessons FROM courses WHERE id=?').get(cid);
  if (!c) return bad(res, 'not_found', 404);
  const n = U.parse(c.lessons, []).length;
  if (!Number.isInteger(i) || i < 0 || i >= n) return bad(res);
  const del = db.prepare('DELETE FROM progress WHERE user_id=? AND course_id=? AND lesson=?').run(req.user.id, cid, i);
  if (!del.changes) db.prepare('INSERT INTO progress (user_id, course_id, lesson) VALUES (?,?,?)').run(req.user.id, cid, i);
  res.json({ ok: true });
});

api.post('/market/:id/redeem', need(), (req, res) => {
  const mid = idOf(req.params.id);
  const item = mid && db.prepare('SELECT * FROM market WHERE id=?').get(mid);
  if (!item) return bad(res, 'not_found', 404);
  const r = db.transaction(() => {
    if (userStats(req.user.id).balance < item.cost) return 'poor';
    const t = U.parse(item.title, {});
    db.prepare('INSERT INTO orders (user_id, item_id, title, cost, status, created_at) VALUES (?,?,?,?,?,?)').run(req.user.id, item.id, t.uz || '', item.cost, 'new', Date.now());
    return 'ok';
  })();
  if (r === 'poor') return bad(res, 'too_poor', 409);
  res.json({ ok: true });
});

api.patch('/orders/:id/give', need('admin'), (req, res) => {
  const r = db.prepare("UPDATE orders SET status='given' WHERE id=?").run(idOf(req.params.id));
  if (!r.changes) return bad(res, 'not_found', 404);
  res.json({ ok: true });
});

/* ---------- foydalanuvchilarni boshqarish (admin) ---------- */
api.patch('/users/:id/role', need('admin'), (req, res) => {
  const id = idOf(req.params.id), role = req.body && req.body.role;
  if (!id || !['volunteer', 'organizer', 'admin'].includes(role)) return bad(res);
  if (id === req.user.id) return bad(res, 'forbidden', 403);
  const r = db.prepare('UPDATE users SET role=? WHERE id=?').run(role, id);
  if (!r.changes) return bad(res, 'not_found', 404);
  res.json({ ok: true });
});
api.patch('/users/:id/password', need('admin'), (req, res) => {
  const id = idOf(req.params.id), p = req.body && req.body.password;
  if (!id || typeof p !== 'string' || p.length < 8 || p.length > 100) return bad(res);
  const r = db.prepare('UPDATE users SET pass=? WHERE id=?').run(bcrypt.hashSync(p, 10), id);
  if (!r.changes) return bad(res, 'not_found', 404);
  res.json({ ok: true });
});
api.delete('/users/:id', need('admin'), (req, res) => {
  const id = idOf(req.params.id);
  if (!id || id === req.user.id) return bad(res, 'forbidden', 403);
  db.prepare('DELETE FROM users WHERE id=?').run(id);
  res.json({ ok: true });
});

/* ---------- CSV hisobot (admin) ---------- */
api.get('/export/volunteers.csv', need('admin'), (req, res) => {
  const safe = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const rows = db.prepare(`SELECT u.login, u.name, u.faculty, u.grp, u.phone, u.role,
    (SELECT COALESCE(SUM(hours),0) FROM applications a WHERE a.user_id=u.id AND a.status='done') hours
    FROM users u ORDER BY hours DESC, u.name`).all();
  const head = ['Login', 'Ism', 'Fakultet', 'Guruh', 'Telefon', 'Rol', 'Ezgu soat', 'Daraja'];
  const lines = [head, ...rows.map(r => [r.login, r.name, r.faculty, r.grp, r.phone, r.role, r.hours, levelName(r.hours)])].map(r => r.map(safe).join(','));
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', 'attachment; filename="volontyorlar.csv"');
  res.send('﻿' + lines.join('\r\n'));
});

api.use((req, res) => bad(res, 'not_found', 404));

/* ---------- sertifikatni tekshirish sahifasi ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function verifyPage(req, res) {
  const code = String(req.params.code || '').toUpperCase().slice(0, 30);
  const c = db.prepare(`SELECT c.code, c.hours, c.issued_at, u.name, e.title, e.date FROM certs c
    JOIN users u ON u.id=c.user_id JOIN events e ON e.id=c.event_id WHERE c.code=?`).get(code);
  const ok = !!c;
  const title = c ? (U.parse(c.title, {}).uz || '') : '';
  res.set('Cache-Control', 'no-store');
  res.status(ok ? 200 : 404).type('html').send(`<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sertifikatni tekshirish</title><link rel="stylesheet" href="/style.css"></head><body>
<main class="wrap" style="max-width:640px;padding-top:56px"><div class="card stack">
<a class="brand" href="/" style="margin-bottom:8px"><b>UrDU Volontyor</b></a>
<h1 style="font:600 24px var(--fb)">${ok ? 'Sertifikat haqiqiy' : 'Sertifikat topilmadi'}</h1>
${ok ? `<p><span class="chip b-approved">Tasdiqlangan</span></p>
<p><b>${esc(c.name)}</b></p><p>${esc(title)}</p>
<p class="muted">${esc(c.date)} · ${esc(c.hours)} ezgu soat</p><p class="muted">Kod: ${esc(c.code)}</p>`
 : `<p class="muted">“${esc(code)}” kodi bo‘yicha sertifikat yo‘q. Kodni qayta tekshiring.</p>`}
<p><a class="btn ghost" href="/">Bosh sahifa</a></p></div></main></body></html>`);
}

module.exports = { api, loadUser, csrfGuard, verifyPage };
