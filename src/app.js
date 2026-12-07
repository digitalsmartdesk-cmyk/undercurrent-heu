'use strict';
// HTTP layer: a small router over node:http. No framework, no third-party code.

const fs = require('node:fs');
const path = require('node:path');
const { AppError } = require('./errors');
const { weaveReading, LEAD } = require('./sheet');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json',
};
const COOKIE = 'sid';
const SUPPORT = [
  { name: 'Tele-MANAS', number: '14416', note: 'Free · 24/7' },
  { name: 'AASRA', number: '9820466726', note: '' },
];

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; " +
    "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new AppError(413, 'too_large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function createApp({ cfg, service, content, log = console }) {
  const secureCookie = cfg.baseUrl.startsWith('https://');
  const routes = [];
  const route = (method, pattern, opts, fn) => {
    if (typeof opts === 'function') [fn, opts] = [opts, {}];
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$');
    routes.push({ method, pattern, re, keys, fn, ...opts });
  };

  const setSessionCookie = (res, token, days) => {
    const parts = [`${COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${Math.round(days * 86400)}`];
    if (secureCookie) parts.push('Secure');
    res.setHeader('Set-Cookie', parts.join('; '));
  };
  const clearSessionCookie = (res) =>
    res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureCookie ? '; Secure' : ''}`);

  const needUser = (ctx) => {
    if (!ctx.session?.user_id) throw new AppError(401, 'signed_out');
    return ctx.session.user_id;
  };
  const num = (v) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1) throw new AppError(404, 'not_found');
    return n;
  };

  // ---------- public ----------
  // The home page may only ever show the gateway (test 1): its title and a real
  // sample of one of its questions and the start of a reading.
  const gateway = content.tests[0];
  const preview = (() => {
    const p = content.home.preview;
    const qq = gateway.questions.find((x) => x.num === p.question);
    const picks = {};
    p.sheetPicks.forEach((l, i) => { if (gateway.questions[i]) picks[gateway.questions[i].num] = l; });
    const partial = { questions: gateway.questions.filter((x) => picks[x.num]) };
    return {
      question: { text: qq.text, options: qq.options.map((o) => ({ label: o.label, text: o.text })) },
      questionIndex: gateway.questions.indexOf(qq),
      total: gateway.questions.length,
      selected: p.selected,
      sheet: `${LEAD} ${weaveReading(partial, picks)[0]}`,
    };
  })();

  route('GET', '/api/public', () => ({
    gateway: { num: gateway.num, title: gateway.title, total: gateway.questions.length },
    preview,
    pricePaise: cfg.pricePaise,
    billingDescriptor: cfg.billingDescriptor,
    support: SUPPORT,
    fullQuestionCount: 20,
    sample: content.sample,
    dev: !cfg.production,
    mockPayments: cfg.paymentProvider === 'mock',
    unsavedSheetTtlHours: cfg.unsavedSheetTtlHours,
  }));

  route('GET', '/api/session', (ctx) => service.sessionView(ctx.session));

  route('POST', '/api/age', (ctx) => {
    const r = service.submitAge(ctx.session, ctx.body || {});
    if (r.token) setSessionCookie(ctx.res, r.token, 1);
    return { adult: !!r.adult, denied: !!r.denied };
  });

  route('POST', '/api/auth/request', async (ctx) => {
    await service.requestSignIn(ctx.session, ctx.body?.email);
    return { sent: true };
  });

  route('POST', '/api/auth/verify', (ctx) => {
    const token = service.verifySignIn(ctx.session, ctx.body?.token);
    setSessionCookie(ctx.res, token, cfg.sessionDays);
    return { signedIn: true };
  });

  route('POST', '/api/auth/signout', (ctx) => {
    service.endSession(ctx.session);
    clearSessionCookie(ctx.res);
    return { signedIn: false };
  });

  // ---------- signed in ----------
  route('GET', '/api/overview', (ctx) => ({ tests: service.overview(needUser(ctx)) }));
  route('POST', '/api/tests/:n/purchase', (ctx) => service.purchase(needUser(ctx), num(ctx.params.n)));
  route('GET', '/api/orders/:id', (ctx) => service.orderStatus(needUser(ctx), ctx.params.id));
  route('GET', '/api/orders/:id/qr', async (ctx) => {
    const img = await service.orderQr(needUser(ctx), ctx.params.id);
    ctx.res.writeHead(200, { 'Content-Type': img.contentType, 'Cache-Control': 'no-store' });
    ctx.res.end(img.body);
    return undefined;
  });
  route('POST', '/api/orders/:id/simulate', (ctx) => ({ result: service.simulatePayment(needUser(ctx), ctx.params.id) }));
  route('GET', '/api/tests/:n', (ctx) => service.testView(needUser(ctx), num(ctx.params.n)));
  route('PUT', '/api/tests/:n/answers/:q', (ctx) => service.answer(needUser(ctx), num(ctx.params.n), num(ctx.params.q), ctx.body?.label));
  route('GET', '/api/tests/:n/reading', (ctx) => service.reading(needUser(ctx), num(ctx.params.n)));
  route('POST', '/api/tests/:n/reading/save', (ctx) => (service.saveReading(needUser(ctx), num(ctx.params.n)), { saved: true }));
  route('DELETE', '/api/tests/:n/reading', (ctx) => (service.deleteReading(needUser(ctx), num(ctx.params.n)), { deleted: true }));
  route('GET', '/api/tests/:n/comparison', (ctx) => service.comparison(needUser(ctx), num(ctx.params.n)));
  route('POST', '/api/tests/:n/skip-wait', (ctx) => (service.skipRetakeWait(needUser(ctx), num(ctx.params.n)), { skipped: true }));
  route('DELETE', '/api/account', (ctx) => {
    const userId = needUser(ctx);
    if (ctx.body?.confirm !== 'delete-everything') throw new AppError(400, 'confirm_required');
    service.deleteEverything(userId);
    clearSessionCookie(ctx.res);
    return { deleted: true };
  });

  // ---------- payment provider ----------
  route('POST', '/api/webhooks/:provider', { raw: true, csrfExempt: true }, (ctx) => {
    if (ctx.params.provider !== cfg.paymentProvider) throw new AppError(404, 'not_found');
    return { results: service.handleWebhook(ctx.rawBody, ctx.req.headers) };
  });

  // ---------- static ----------
  function serveStatic(req, res, pathname) {
    let rel = decodeURIComponent(pathname);
    if (rel === '/') rel = '/index.html';
    const file = path.normalize(path.join(PUBLIC_DIR, rel));
    if (!file.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      // Single-page app: unknown paths get the shell, which routes by #fragment.
      if (path.extname(rel)) return send(res, 404, { error: 'not_found' });
      return serveStatic(req, res, '/');
    }
    const ext = path.extname(file);
    res.writeHead(200, {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  }

  function send(res, status, data) {
    if (res.headersSent) return res.end();
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  }

  async function handler(req, res) {
    const started = Date.now();
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
    const url = new URL(req.url, 'http://local');
    let label = 'static';
    let status = 200;
    try {
      if (!url.pathname.startsWith('/api/')) {
        if (req.method !== 'GET' && req.method !== 'HEAD') throw new AppError(405, 'method_not_allowed');
        return serveStatic(req, res, url.pathname);
      }
      const r = routes.find((x) => x.method === req.method && x.re.test(url.pathname));
      if (!r) throw new AppError(404, 'not_found');
      label = `${r.method} ${r.pattern}`;

      // CSRF: every state-changing call from the page carries a custom header,
      // which a cross-site form or image cannot send without a CORS preflight
      // (and no CORS is ever granted).
      if (r.method !== 'GET' && !r.csrfExempt && req.headers['x-requested-with'] !== 'notebook') throw new AppError(403, 'forbidden');

      const ctx = { req, res, params: {}, session: null };
      const m = r.re.exec(url.pathname);
      r.keys.forEach((k, i) => (ctx.params[k] = decodeURIComponent(m[i + 1])));
      ctx.session = service.getSession(parseCookies(req.headers.cookie)[COOKIE]);
      if (r.method !== 'GET') {
        const raw = await readBody(req, r.raw ? 1024 * 1024 : 16 * 1024);
        if (r.raw) ctx.rawBody = raw;
        else if (raw.length) {
          try {
            ctx.body = JSON.parse(raw.toString('utf8'));
          } catch {
            throw new AppError(400, 'bad_json');
          }
        }
      }
      const out = await r.fn(ctx);
      if (out !== undefined) send(res, 200, out);
    } catch (e) {
      status = e instanceof AppError ? e.status : 500;
      if (status === 500) log.error(`[error] ${label}: ${e.stack || e.message}`);
      send(res, status, { error: e.code || 'server_error', message: e instanceof AppError && e.message !== e.code ? e.message : undefined });
    } finally {
      // Minimal log: route pattern, status and time only. No IPs, no query strings, no ids.
      if (label !== 'static') log.log(`${label} ${status} ${Date.now() - started}ms`);
    }
  }

  return { handler };
}

module.exports = { createApp };
