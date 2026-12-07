'use strict';
/* Static preview only (GitHub Pages). Loaded by the repo-root index.html, never by
   the real server's page. It answers the app's /api/* calls inside the browser,
   following the same rules as src/service.js, so the real screens can be tried
   without a server. Nothing is sent anywhere: state lives in this browser's
   localStorage, and "Delete all data" clears it. Payments are simulated. */

(() => {
  const KEY = 'nb-preview-v1';
  const DAY = 86400000;
  const PRICE = 9900;
  const RETAKE_DAYS = 14;
  const UNSAVED_HOURS = 24;
  const ORDER_MINUTES = 30;
  const LEAD_IN = 'Taken together, this is what your answers reflect back:';
  const SUPPORT = [
    { name: 'Tele-MANAS', number: '14416', note: 'Free · 24/7' },
    { name: 'AASRA', number: '9820466726', note: '' },
  ];

  const blank = () => ({ adult: false, denied: false, signedIn: false, tokens: [], attempts: [], orders: [], sheets: [], nextId: 1 });
  let st;
  try { st = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch { st = blank(); }
  const persist = () => localStorage.setItem(KEY, JSON.stringify(st));
  const id = () => st.nextId++;
  const now = () => Date.now();

  let content = null;
  const loadContent = async () => {
    if (content) return content;
    const [tests, home] = await Promise.all([
      fetch.orig('content/tests.json').then((r) => r.json()),
      fetch.orig('content/home.json').then((r) => r.json()),
    ]);
    content = { tests, home };
    return content;
  };

  class E extends Error { constructor(status, code, message) { super(message || code); this.status = status; this.code = code; } }

  function checkAge({ day, month, year }) {
    const ds = String(day ?? '').trim(), ms = String(month ?? '').trim(), ys = String(year ?? '').trim();
    if (!/^\d{1,2}$/.test(ds) || !/^\d{1,2}$/.test(ms) || !/^\d{4}$/.test(ys)) return { ok: false };
    const d = +ds, m = +ms, y = +ys;
    if (y < 1900) return { ok: false };
    const dob = new Date(Date.UTC(y, m - 1, d));
    if (dob.getUTCFullYear() !== y || dob.getUTCMonth() !== m - 1 || dob.getUTCDate() !== d) return { ok: false };
    const ist = new Date(now() + 330 * 60000);
    const ty = ist.getUTCFullYear(), tm = ist.getUTCMonth() + 1, td = ist.getUTCDate();
    if (y > ty || (y === ty && (m > tm || (m === tm && d > td)))) return { ok: false };
    let age = ty - y;
    if (tm < m || (tm === m && td < d)) age--;
    return { ok: true, adult: age >= 18 };
  }

  function weave(test, labels) {
    const seen = new Set(), parts = [];
    for (const q of test.questions) {
      const o = q.options.find((x) => x.label === labels[q.num]);
      let s = String(o.implication).trim();
      if (!/[.!?…]$/.test(s)) s += '.';
      if (!seen.has(s)) { seen.add(s); parts.push(s); }
    }
    return `${LEAD_IN} ${parts.join(' ')}`;
  }

  const testBy = (n) => { const t = content.tests.find((x) => x.num === n); if (!t) throw new E(404, 'not_found'); return t; };
  const attemptsFor = (n) => st.attempts.filter((a) => a.test === n);
  const first = (n) => attemptsFor(n).find((a) => a.kind === 'first');
  const active = (n) => attemptsFor(n).filter((a) => a.status !== 'completed').pop();
  const unlocked = (n) => n === 1 || (first(n - 1) && first(n - 1).status === 'completed');
  const liveSheets = (n) => st.sheets.filter((s) => s.test === n && (s.expiresAt === null || s.expiresAt > now()));
  const needUser = () => { if (!st.signedIn) throw new E(401, 'signed_out'); };

  function placeholderQr(seed) {
    let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 0x7fffffff, 7);
    const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const finder = (x, y) => {
      for (const [a, b] of [[0, 0], [18, 0], [0, 18]]) {
        const u = x - a, v = y - b;
        if (u >= 0 && u < 7 && v >= 0 && v < 7) return u === 0 || u === 6 || v === 0 || v === 6 || (u >= 2 && u <= 4 && v >= 2 && v <= 4);
      }
      return null;
    };
    const cells = [];
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
      const f = finder(x, y);
      const quiet = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
      if (f !== null ? f : quiet ? false : r() > 0.52) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 27 27" shape-rendering="crispEdges" fill="#1c2733">${cells.join('')}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  const orderView = (o) => ({ id: o.id, status: o.status !== 'paid' && o.expiresAt <= now() ? 'expired' : o.status, amountPaise: o.amount, expiresAt: o.expiresAt, ready: true, qrUrl: placeholderQr(o.id) });

  const routes = [
    ['GET', /^\/api\/public$/, () => {
      const p = content.home.preview;
      const t = testBy(p.test);
      const q = t.questions.find((x) => x.num === p.question);
      const picks = {};
      p.sheetPicks.forEach((l, i) => { if (t.questions[i]) picks[t.questions[i].num] = l; });
      return {
        tests: content.tests.map((x) => ({ num: x.num, title: x.title, blurb: content.home.blurbs?.[x.num] || '' })),
        preview: { question: { text: q.text, options: q.options.map((o) => ({ label: o.label, text: o.text })) }, selected: p.selected, sheet: weave({ questions: t.questions.filter((x) => picks[x.num]) }, picks) },
        pricePaise: PRICE, billingDescriptor: 'NOTEBOOK', support: SUPPORT, fullQuestionCount: 20,
        sample: content.tests.some((x) => x.questions.length !== 20), dev: false, mockPayments: true, previewMode: true, unsavedSheetTtlHours: UNSAVED_HOURS,
      };
    }],
    ['GET', /^\/api\/session$/, () => ({ adult: st.adult, denied: st.denied, signedIn: st.signedIn })],
    ['POST', /^\/api\/age$/, (b) => {
      if (st.denied) return { adult: false, denied: true };
      if (st.adult) return { adult: true, denied: false };
      const r = checkAge(b || {});
      if (!r.ok) throw new E(400, 'invalid_date', 'Please enter a real date of birth.');
      st.adult = r.adult; st.denied = !r.adult;
      return { adult: st.adult, denied: st.denied };
    }],
    ['POST', /^\/api\/auth\/request$/, (b) => {
      if (!st.adult || st.denied) throw new E(403, 'age_required');
      const email = String(b?.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new E(400, 'invalid_email', 'Please enter a valid email.');
      // The address is not kept, even here. No email is sent in the preview.
      const token = Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) => x.toString(16).padStart(2, '0')).join('');
      st.tokens.push({ token, expiresAt: now() + 15 * 60000, used: false });
      return { sent: true, previewLink: `#/signin/${token}` };
    }],
    ['POST', /^\/api\/auth\/verify$/, (b) => {
      const t = st.tokens.find((x) => x.token === b?.token);
      if (!t || t.used || t.expiresAt <= now()) throw new E(400, 'invalid_link', 'This link has expired or was already used.');
      t.used = true; st.signedIn = true; st.adult = true;
      return { signedIn: true };
    }],
    ['POST', /^\/api\/auth\/signout$/, () => { st.signedIn = false; return { signedIn: false }; }],
    ['GET', /^\/api\/overview$/, () => {
      needUser();
      return {
        tests: content.tests.map((t) => {
          const n = t.num, f = first(n), a = active(n);
          const state = !f ? (unlocked(n) ? 'available' : 'locked') : f.status;
          const item = { num: n, title: t.title, state, total: t.questions.length };
          if (state !== 'locked') item.blurb = content.home.blurbs?.[n] || '';
          if (a) item.active = { kind: a.kind, status: a.status, answered: Object.keys(a.answers).length };
          if (state === 'completed') {
            const r = attemptsFor(n).find((x) => x.kind === 'retake');
            item.sheets = liveSheets(n).map((s) => ({ attemptId: s.attemptId, kind: s.kind, saved: s.saved, expiresAt: s.expiresAt }));
            item.retake = { availableAt: f.completedAt + RETAKE_DAYS * DAY, status: r ? r.status : 'unused', pricePaise: 0 };
          }
          return item;
        }),
      };
    }],
    ['POST', /^\/api\/tests\/(\d+)\/purchase$/, (b, [n]) => {
      needUser(); testBy(n);
      if (!unlocked(n)) throw new E(409, 'locked', 'This reflection opens after the one before it.');
      let a = active(n);
      if (!a) {
        const f = first(n);
        let kind = 'first';
        if (f) {
          if (attemptsFor(n).some((x) => x.kind === 'retake')) throw new E(409, 'no_retake', 'This reflection has already been retaken.');
          if (now() < f.completedAt + RETAKE_DAYS * DAY) throw new E(409, 'retake_not_yet', 'The retake is not open yet.');
          kind = 'retake';
        }
        a = { id: id(), test: n, kind, status: kind === 'first' ? 'awaiting_payment' : 'in_progress', answers: {} };
        st.attempts.push(a);
      }
      if (a.status !== 'awaiting_payment') return { status: a.status, order: null };
      let o = st.orders.find((x) => x.attemptId === a.id && x.status === 'created' && x.expiresAt > now());
      if (!o) {
        o = { id: `ord_${id()}`, attemptId: a.id, amount: PRICE, status: 'created', expiresAt: now() + ORDER_MINUTES * 60000 };
        st.orders.push(o);
      }
      return { status: a.status, order: orderView(o) };
    }],
    ['GET', /^\/api\/orders\/([^/]+)$/, (b, [oid]) => {
      needUser();
      const o = st.orders.find((x) => x.id === oid);
      if (!o) throw new E(404, 'not_found');
      const a = st.attempts.find((x) => x.id === o.attemptId);
      return { ...orderView(o), attemptStatus: a.status, test: a.test };
    }],
    ['POST', /^\/api\/orders\/([^/]+)\/simulate$/, (b, [oid]) => {
      needUser();
      const o = st.orders.find((x) => x.id === oid);
      if (!o) throw new E(404, 'not_found');
      if (o.status === 'paid') return { result: 'duplicate' };
      o.status = 'paid';
      const a = st.attempts.find((x) => x.id === o.attemptId);
      if (a.status === 'awaiting_payment') a.status = 'in_progress';
      return { result: 'unlocked' };
    }],
    ['GET', /^\/api\/tests\/(\d+)$/, (b, [n]) => {
      needUser();
      const t = testBy(n);
      const a = attemptsFor(n).find((x) => x.status === 'in_progress');
      if (!a && !attemptsFor(n).some((x) => x.status === 'completed')) throw new E(403, 'not_entitled');
      const v = { num: t.num, title: t.title, introP1: t.introP1, introP2: t.introP2, quietLine: t.quietLine ?? null, total: t.questions.length };
      if (a) {
        v.attempt = { kind: a.kind, answers: { ...a.answers } };
        v.questions = t.questions.map((x) => ({ num: x.num, text: x.text, options: x.options.map((o) => ({ label: o.label, text: o.text })) }));
      }
      return v;
    }],
    ['PUT', /^\/api\/tests\/(\d+)\/answers\/(\d+)$/, (b, [n, q]) => {
      needUser();
      const t = testBy(n);
      if (!['a', 'b', 'c', 'd'].includes(b?.label)) throw new E(400, 'invalid_answer');
      const a = attemptsFor(n).find((x) => x.status === 'in_progress');
      if (!a) throw new E(403, 'not_entitled');
      const count = Object.keys(a.answers).length;
      if (q < 1 || q > Math.min(count + 1, t.questions.length)) throw new E(409, 'out_of_order');
      a.answers[q] = b.label;
      if (Object.keys(a.answers).length < t.questions.length) return { done: false, answered: Object.keys(a.answers).length };
      st.sheets.push({ attemptId: a.id, test: n, kind: a.kind, text: weave(t, a.answers), saved: false, expiresAt: now() + UNSAVED_HOURS * 3600000 });
      a.answers = {}; a.status = 'completed'; a.completedAt = now();
      return { done: true, attemptId: a.id };
    }],
    ['GET', /^\/api\/tests\/(\d+)\/sheets$/, (b, [n]) => {
      needUser();
      const t = testBy(n);
      return { num: t.num, title: t.title, quietLine: t.quietLine ?? null, sheets: liveSheets(n).map((s) => ({ attemptId: s.attemptId, kind: s.kind, text: s.text, saved: s.saved, expiresAt: s.expiresAt })) };
    }],
    ['POST', /^\/api\/sheets\/(\d+)\/save$/, (b, [sid]) => {
      needUser();
      const s = st.sheets.find((x) => x.attemptId === sid);
      if (!s) throw new E(404, 'not_found');
      s.saved = true; s.expiresAt = null;
      return { saved: true };
    }],
    ['DELETE', /^\/api\/sheets\/(\d+)$/, (b, [sid]) => {
      needUser();
      if (!st.sheets.some((x) => x.attemptId === sid)) throw new E(404, 'not_found');
      st.sheets = st.sheets.filter((x) => x.attemptId !== sid);
      return { deleted: true };
    }],
    ['DELETE', /^\/api\/account$/, (b) => {
      needUser();
      if (b?.confirm !== 'delete-everything') throw new E(400, 'confirm_required');
      // The adult/denied answer is kept, as on the server it lives on the browser session.
      const adult = st.adult;
      st = { ...blank(), adult };
      return { deleted: true };
    }],
  ];

  const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
  const orig = window.fetch.bind(window);
  async function previewFetch(input, init = {}) {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    const at = url.pathname.indexOf('/api/');
    if (at === -1) return orig(input, init);
    const path = url.pathname.slice(at);
    const method = (init.method || 'GET').toUpperCase();
    try {
      await loadContent();
      // Same housekeeping the server's sweep does.
      st.sheets = st.sheets.filter((s) => s.saved || s.expiresAt > now());
      for (const [m, re, fn] of routes) {
        const match = m === method && re.exec(path);
        if (!match) continue;
        const body = init.body ? JSON.parse(init.body) : undefined;
        const out = fn(body, match.slice(1).map((x) => (/^\d+$/.test(x) ? Number(x) : decodeURIComponent(x))));
        persist();
        return json(200, out);
      }
      return json(404, { error: 'not_found' });
    } catch (e) {
      persist();
      if (e instanceof E) return json(e.status, { error: e.code, message: e.message !== e.code ? e.message : undefined });
      return json(500, { error: 'server_error' });
    }
  }
  previewFetch.orig = orig;
  fetch.orig = orig;
  window.fetch = previewFetch;
  window.fetch.orig = orig;
})();
