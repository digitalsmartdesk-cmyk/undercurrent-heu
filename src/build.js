'use strict';
// Wires the pieces together. Tests call this with their own config and clock.

const { openDb } = require('./db');
const { createCrypto } = require('./crypto');
const { loadContent } = require('./content');
const { createPayments } = require('./payments');
const { createMailer } = require('./mailer');
const { createService } = require('./service');
const { createApp } = require('./app');

function build(cfg, { now, fetchImpl, log = console } = {}) {
  const db = openDb(cfg.dbFile);
  const content = loadContent(cfg);
  const cryptoBox = createCrypto(cfg.dataKey);
  const payments = createPayments(cfg, { fetchImpl });
  const mailer = createMailer(cfg, { fetchImpl, log });
  const service = createService({ db, cfg, cryptoBox, content, payments, mailer, now, log });
  const app = createApp({ cfg, service, content, log });
  return { db, content, service, mailer, payments, handler: app.handler };
}

module.exports = { build };
