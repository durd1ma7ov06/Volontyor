'use strict';
// Foydalanish: npm run create-admin -- <login> <parol> ["Ism Familiya"]
// Mavjud foydalanuvchi bo'lsa, uni administrator qiladi va parolini yangilaydi.
try { process.loadEnvFile && process.loadEnvFile(); } catch (e) {}
const bcrypt = require('bcryptjs');
const db = require('../src/db');
const [login, pass, name] = process.argv.slice(2);
if (!login || !pass || pass.length < 8) {
  console.error('Foydalanish: npm run create-admin -- <login> <parol (kamida 8 belgi)> ["Ism Familiya"]');
  process.exit(1);
}
const hash = bcrypt.hashSync(pass, 10);
const ex = db.prepare('SELECT id FROM users WHERE login = ?').get(login);
if (ex) {
  db.prepare("UPDATE users SET role='admin', pass=? WHERE id=?").run(hash, ex.id);
  console.log(`"${login}" administrator qilindi, parol yangilandi.`);
} else {
  db.prepare('INSERT INTO users (login, pass, role, name, faculty, created_at) VALUES (?,?,?,?,?,?)')
    .run(login, hash, 'admin', name || 'Administrator', 'Volontyorlar markazi', Date.now());
  console.log(`Administrator "${login}" yaratildi.`);
}
