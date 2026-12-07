'use strict';
const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const { build } = require('../src/build');

const ROOT = path.join(__dirname, '..');

function testConfig(over = {}) {
  return {
    production: false, port: 0, host: '127.0.0.1', baseUrl: 'http://localhost:3000',
    dataDir: '', dbFile: ':memory:',
    contentFile: path.join(ROOT, 'content', 'tests.json'), homeFile: path.join(ROOT, 'content', 'home.json'),
    allowSampleContent: false, dataKey: crypto.randomBytes(32).toString('base64'),
    pricePaise: 9900, retakePricePaise: 0, retakeAfterDays: 14, billingDescriptor: 'NOTEBOOK', unsavedSheetTtlHours: 24,
    sessionDays: 7, loginTokenMinutes: 15, paymentOrderMinutes: 30,
    paymentProvider: 'mock', razorpay: {}, mailProvider: 'memory', mailFrom: 'x', resendApiKey: '', trustProxy: false,
    ...over,
  };
}

const quiet = { log() {}, warn() {}, error() {} };

async function start(over = {}, deps = {}) {
  const clock = { t: Date.UTC(2026, 11, 1, 6, 0, 0) };
  const built = build(testConfig(over), { now: () => clock.t, log: quiet, ...deps });
  const server = http.createServer(built.handler);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  return { ...built, clock, base, close: () => new Promise((r) => server.close(r)) };
}

// A tiny cookie-keeping client, like one browser.
function client(base) {
  let cookie = '';
  const call = async (method, url, body, headers = {}) => {
    const r = await fetch(base + url, {
      method,
      headers: { 'X-Requested-With': 'notebook', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    });
    const sc = r.headers.get('set-cookie');
    if (sc) cookie = sc.split(';')[0].endsWith('=') ? '' : sc.split(';')[0];
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    return { status: r.status, data, headers: r.headers };
  };
  return { call, get cookie() { return cookie; } };
}

async function signedIn(app, email = 'person@example.com') {
  const c = client(app.base);
  await c.call('POST', '/api/age', { day: '01', month: '01', year: '1990' });
  const r = await c.call('POST', '/api/auth/request', { email });
  if (r.status !== 200) throw new Error(`request failed ${r.status}`);
  const link = app.mailer.outbox.at(-1).link;
  const token = link.split('#/signin/')[1];
  const v = await c.call('POST', '/api/auth/verify', { token });
  if (v.status !== 200) throw new Error(`verify failed ${v.status}`);
  return c;
}

async function payAndFinish(app, c, n, label = 'a') {
  const p = await c.call('POST', `/api/tests/${n}/purchase`);
  if (p.data.order) await c.call('POST', `/api/orders/${p.data.order.id}/simulate`);
  const t = await c.call('GET', `/api/tests/${n}`);
  let last;
  for (const q of t.data.questions) last = await c.call('PUT', `/api/tests/${n}/answers/${q.num}`, { label });
  return last;
}

module.exports = { start, client, signedIn, payAndFinish, testConfig, quiet };
