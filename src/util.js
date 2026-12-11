'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const LANGS = ['uz', 'ru', 'en'];

/** Bugungi sana (serverning mahalliy vaqti bo'yicha) YYYY-MM-DD */
function today() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/** Matnni tekshiradi: satr bo'lmasa yoki uzunligi mos kelmasa null qaytaradi */
function str(v, max, min = 0) {
  if (typeof v !== 'string') return null;
  v = v.trim();
  if (v.length < min || v.length > max) return null;
  return v;
}
/** Ixtiyoriy matn: bo'sh bo'lsa '' */
function optStr(v, max) {
  if (v == null || v === '') return '';
  return str(v, max);
}
/** {uz,ru,en} obyekti. required=true bo'lsa uz majburiy. Noto'g'ri bo'lsa null. */
function i18n(o, required, max = 4000) {
  if (o == null && !required) return {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const out = {};
  for (const l of LANGS) {
    if (o[l] == null || o[l] === '') continue;
    const s = str(o[l], max);
    if (s === null) return null;
    if (s) out[l] = s;
  }
  if (required && !out.uz) return null;
  return out;
}
function isDate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}
function num(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}
function parse(json, fallback) {
  try { return JSON.parse(json); } catch (e) { return fallback; }
}

/** JWT sirini oladi: .env dan yoki data/.jwt_secret faylidan (birinchi ishga tushishda yaratiladi) */
function jwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) return process.env.JWT_SECRET;
  const f = path.join(__dirname, '..', 'data', '.jwt_secret');
  try { return fs.readFileSync(f, 'utf8').trim(); } catch (e) { /* yaratamiz */ }
  const s = crypto.randomBytes(48).toString('hex');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, s, { mode: 0o600 });
  return s;
}

function certCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.randomBytes(10);
  let s = '';
  for (let i = 0; i < 10; i++) s += A[b[i] % A.length];
  return 'URDU-' + s.slice(0, 5) + '-' + s.slice(5);
}

module.exports = { LANGS, today, addDays, str, optStr, i18n, isDate, num, parse, jwtSecret, certCode };
