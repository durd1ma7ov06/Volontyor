'use strict';
try { process.loadEnvFile && process.loadEnvFile(); } catch (e) { /* .env yo'q bo'lishi mumkin */ }

const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { api, loadUser, csrfGuard, verifyPage } = require('./src/api');
const { ensureAdmin, seedDemo } = require('./src/seed');

ensureAdmin();
seedDemo();

const app = express();
// Nginx/Caddy orqasida ishlasa: TRUST_PROXY=1
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'https://fonts.gstatic.com'],
      'img-src': ["'self'", 'data:'],
      'connect-src': ["'self'"],
      'frame-ancestors': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"]
    }
  }
}));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many', code: 'too_many' } }));
app.use('/api', csrfGuard, loadUser, api);
app.get('/verify/:code', verifyPage);
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h', etag: true }));

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid', code: 'invalid' });
  console.error(err);
  res.status(500).json({ error: 'server', code: 'server' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`UrDU Volontyor: http://localhost:${port}`));
