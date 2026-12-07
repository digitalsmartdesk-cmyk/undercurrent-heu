'use strict';
// Encryption at rest (AES-256-GCM) and keyed hashing. One master key (DATA_KEY)
// is expanded with HKDF into separate keys, so the email index cannot be used
// to decrypt anything and vice versa.

const crypto = require('node:crypto');

function createCrypto(dataKeyB64) {
  const master = Buffer.from(dataKeyB64, 'base64');
  if (master.length !== 32) throw new Error('DATA_KEY must be 32 bytes, base64-encoded (openssl rand -base64 32)');
  const derive = (info) => Buffer.from(crypto.hkdfSync('sha256', master, Buffer.alloc(0), info, 32));
  const encKey = derive('undercurrent:enc:v1');
  const emailKey = derive('undercurrent:email:v1');

  return {
    encrypt(plain) {
      const iv = crypto.randomBytes(12);
      const c = crypto.createCipheriv('aes-256-gcm', encKey, iv);
      const body = Buffer.concat([c.update(String(plain), 'utf8'), c.final()]);
      return Buffer.concat([Buffer.from([1]), iv, c.getAuthTag(), body]).toString('base64');
    },
    decrypt(blob) {
      const b = Buffer.from(blob, 'base64');
      if (b[0] !== 1) throw new Error('Unknown ciphertext version');
      const d = crypto.createDecipheriv('aes-256-gcm', encKey, b.subarray(1, 13));
      d.setAuthTag(b.subarray(13, 29));
      return Buffer.concat([d.update(b.subarray(29)), d.final()]).toString('utf8');
    },
    // The email address itself is never stored: only this keyed hash, used to find the account.
    emailHash(email) {
      return crypto.createHmac('sha256', emailKey).update(normalizeEmail(email)).digest('hex');
    },
  };
}

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

const randomToken = () => crypto.randomBytes(32).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const randomId = (prefix) => `${prefix}_${crypto.randomBytes(12).toString('hex')}`;

function safeEqualHex(a, b) {
  const x = Buffer.from(String(a), 'utf8');
  const y = Buffer.from(String(b), 'utf8');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = { createCrypto, normalizeEmail, randomToken, sha256, randomId, safeEqualHex };
