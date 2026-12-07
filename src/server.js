'use strict';

const http = require('node:http');
const { loadConfig } = require('./config');
const { build } = require('./build');

const cfg = loadConfig();
const { handler, service, content } = build(cfg);

if (content.sample) {
  console.warn('[content] Sample content: tests have fewer than 20 questions. Load the owner\'s full set before launch.');
}

const sweep = () => {
  try {
    service.purgeExpired();
  } catch (e) {
    console.error(`[sweep] ${e.message}`);
  }
};
sweep();
setInterval(sweep, 10 * 60 * 1000).unref();

const server = http.createServer(handler);
server.listen(cfg.port, cfg.host, () => {
  console.log(`Listening on http://${cfg.host}:${cfg.port} (${cfg.production ? 'production' : 'development'}, payments: ${cfg.paymentProvider}, mail: ${cfg.mailProvider})`);
});

const stop = () => server.close(() => process.exit(0));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
