'use strict';
// All runtime configuration comes from environment variables (see .env.example).
// Open owner decisions are config, not code: billing descriptor, payment and mail
// providers, retake price, and how long an unsaved sheet is kept.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function int(v, d) {
  if (v === undefined || v === '') return d;
  const n = Number(v);
  if (!Number.isInteger(n)) throw new Error(`Expected an integer, got "${v}"`);
  return n;
}

function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const dataDir = path.resolve(env.DATA_DIR || '.data');

  const cfg = {
    production,
    port: int(env.PORT, 3000),
    host: env.HOST || '127.0.0.1',
    baseUrl: (env.BASE_URL || `http://localhost:${int(env.PORT, 3000)}`).replace(/\/$/, ''),
    dataDir,
    dbFile: env.DB_FILE || path.join(dataDir, 'undercurrent.db'),
    contentFile: path.resolve(env.CONTENT_FILE || path.join(__dirname, '..', 'content', 'tests.json')),
    homeFile: path.resolve(env.HOME_CONTENT_FILE || path.join(__dirname, '..', 'content', 'home.json')),
    allowSampleContent: env.ALLOW_SAMPLE_CONTENT === '1',
    dataKey: env.DATA_KEY || '',

    pricePaise: int(env.PRICE_PAISE, 9900),
    retakePricePaise: int(env.RETAKE_PRICE_PAISE, 0),
    retakeAfterDays: int(env.RETAKE_AFTER_DAYS, 14),
    billingDescriptor: env.BILLING_DESCRIPTOR || 'NOTEBOOK',
    unsavedSheetTtlHours: int(env.UNSAVED_SHEET_TTL_HOURS, 24),

    sessionDays: int(env.SESSION_DAYS, 7),
    loginTokenMinutes: int(env.LOGIN_TOKEN_MINUTES, 15),
    paymentOrderMinutes: int(env.PAYMENT_ORDER_MINUTES, 30),

    paymentProvider: env.PAYMENT_PROVIDER || (production ? '' : 'mock'),
    razorpay: {
      keyId: env.RAZORPAY_KEY_ID || '',
      keySecret: env.RAZORPAY_KEY_SECRET || '',
      webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '',
      qrName: env.RAZORPAY_QR_NAME || 'Notebook',
    },

    mailProvider: env.MAIL_PROVIDER || (production ? '' : 'console'),
    mailFrom: env.MAIL_FROM || 'Notebook <no-reply@localhost>',
    resendApiKey: env.RESEND_API_KEY || '',

    trustProxy: env.TRUST_PROXY === '1',
  };

  if (production) {
    const missing = [];
    if (!cfg.dataKey) missing.push('DATA_KEY');
    if (!env.BASE_URL) missing.push('BASE_URL');
    if (!cfg.paymentProvider) missing.push('PAYMENT_PROVIDER');
    if (!cfg.mailProvider) missing.push('MAIL_PROVIDER');
    if (missing.length) throw new Error(`Missing required settings in production: ${missing.join(', ')}`);
    if (cfg.paymentProvider === 'mock') throw new Error('PAYMENT_PROVIDER=mock is not allowed in production');
    if (cfg.mailProvider === 'console') throw new Error('MAIL_PROVIDER=console is not allowed in production');
  }

  if (!cfg.dataKey) {
    // Development only: create a local key once so restarts can still read old data.
    fs.mkdirSync(dataDir, { recursive: true });
    const keyFile = path.join(dataDir, 'dev-data-key');
    if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('base64'), { mode: 0o600 });
    cfg.dataKey = fs.readFileSync(keyFile, 'utf8').trim();
  }
  return cfg;
}

module.exports = { loadConfig };
