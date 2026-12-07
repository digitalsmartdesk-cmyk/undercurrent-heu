'use strict';
/* Static preview only (GitHub Pages). Loaded by the repo-root index.html, never by
   the real server's page. It answers the app's /api/* calls inside the browser,
   following the same rules as src/service.js, so the real screens can be tried
   without a server. Nothing is sent anywhere: state lives in this browser's
   localStorage, and "Delete all data" clears it. Payments are simulated. */

(() => {
  const KEY = 'nb-preview-v2';
  const DAY = 86400000;
  const PRICE = 9900;
  const RETAKE_DAYS = 14;
  const UNSAVED_HOURS = 24;
  const ORDER_MINUTES = 30;
  const LEAD = 'Taken together, here is what your answers reflect back.';
  const CONN = ['', ' Alongside that, ', ' And ', ' Beneath that, ', ' '];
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

  // Same rule-based join as src/sheet.js.
  const lowerFirst = (s) => (/^I[ '’]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
  function weave(test, labels) {
    const lines = test.questions.map((q) => String(q.options.find((x) => x.label === labels[q.num]).implication).trim());
    const out = [];
    for (let i = 0; i < lines.length; i += 5) {
      out.push(lines.slice(i, i + 5).map((s, k) => (k === 0 ? s : CONN[k] === ' ' ? ` ${s}` : CONN[k] + lowerFirst(s))).join(''));
    }
    return out;
  }

  const attemptsFor = (n) => st.attempts.filter((a) => a.test === n);
  const first = (n) => attemptsFor(n).find((a) => a.kind === 'first');
  const retakeOf = (n) => attemptsFor(n).find((a) => a.kind === 'retake');
  const active = (n) => attemptsFor(n).filter((a) => a.status !== 'completed').pop();
  const complete = (n) => first(n)?.status === 'completed';
  const nextNum = () => { for (const t of content.tests) if (!complete(t.num)) return t.num; return null; };
  // Only completed tests and the single next one exist for the person.
  const visible = (n) => {
    const t = content.tests.find((x) => x.num === n);
    if (!t || (!complete(n) && nextNum() !== n)) throw new E(404, 'not_found');
    return t;
  };
  const sheetOf = (a) => (a && a.status === 'completed' ? st.sheets.find((s) => s.attemptId === a.id && (s.saved || s.expiresAt > now())) : null);
  const needUser = () => { if (!st.signedIn) throw new E(401, 'signed_out'); };
  const retakeInfo = (n) => {
    const f = first(n), r = retakeOf(n);
    const availableAt = f.completedAt + RETAKE_DAYS * DAY;
    const status = r ? (r.status === 'completed' ? 'completed' : 'in_progress') : !sheetOf(f) ? 'unavailable' : now() >= availableAt ? 'available' : 'waiting';
    return { status, availableAt };
  };
  const ownedComplete = (n) => { const t = visible(n); if (!complete(n)) throw new E(404, 'not_found'); return t; };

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
      const t = content.tests[0];
      const q = t.questions.find((x) => x.num === p.question);
      const picks = {};
      p.sheetPicks.forEach((l, i) => { if (t.questions[i]) picks[t.questions[i].num] = l; });
      return {
        gateway: { num: t.num, title: t.title, total: t.questions.length },
        preview: { question: { text: q.text, options: q.options.map((o) => ({ label: o.label, text: o.text })) }, questionIndex: t.questions.indexOf(q), total: t.questions.length, selected: p.selected, sheet: `${LEAD} ${weave({ questions: t.questions.filter((x) => picks[x.num]) }, picks)[0]}` },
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
      const tests = [];
      for (const t of content.tests) {
        const n = t.num, a = active(n);
        if (complete(n)) {
          const fs = sheetOf(first(n));
          const item = { num: n, title: t.title, state: 'completed', total: t.questions.length };
          item.reading = fs ? { kept: true, saved: fs.saved, expiresAt: fs.expiresAt } : { kept: false };
          item.retake = retakeInfo(n);
          item.canCompare = !!(fs && sheetOf(retakeOf(n)));
          if (a) item.active = { kind: a.kind, status: a.status, answered: Object.keys(a.answers).length };
          tests.push(item);
          continue;
        }
        const f = first(n);
        const item = { num: n, title: t.title, state: f ? f.status : 'available', total: t.questions.length, pricePaise: PRICE };
        if (f) item.active = { kind: 'first', status: f.status, answered: Object.keys(f.answers).length };
        tests.push(item);
        break;
      }
      return { tests };
    }],
    ['POST', /^\/api\/tests\/(\d+)\/purchase$/, (b, [n]) => {
      needUser(); visible(n);
      let a = active(n);
      if (!a) {
        let kind = 'first';
        if (complete(n)) {
          const r = retakeInfo(n);
          if (r.status === 'completed' || r.status === 'unavailable') throw new E(409, 'no_retake', 'There is no retake for this reflection.');
          if (r.status === 'waiting') throw new E(409, 'retake_not_yet', 'The retake opens 14 days after your first attempt.');
          kind = 'retake';
        }
        a = { id: id(), test: n, kind, status: kind === 'first' ? 'awaiting_payment' : 'in_progress', answers: {} };
        st.attempts.push(a);
      }
      if (a.status !== 'awaiting_payment') return { status: a.status, kind: a.kind, order: null };
      let o = st.orders.find((x) => x.attemptId === a.id && x.status === 'created' && x.expiresAt > now());
      if (!o) {
        o = { id: `ord_${id()}`, attemptId: a.id, amount: PRICE, status: 'created', expiresAt: now() + ORDER_MINUTES * 60000 };
        st.orders.push(o);
      }
      return { status: a.status, kind: a.kind, order: orderView(o) };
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
      const t = visible(n);
      const a = attemptsFor(n).find((x) => x.status === 'in_progress');
      if (!a && !attemptsFor(n).some((x) => x.status === 'completed')) throw new E(403, 'not_entitled');
      const v = { num: t.num, title: t.title, intro: t.intro, total: t.questions.length };
      if (a) {
        v.attempt = { kind: a.kind, answers: { ...a.answers } };
        v.questions = t.questions.map((x) => ({ num: x.num, text: x.text, options: x.options.map((o) => ({ label: o.label, text: o.text })) }));
      }
      return v;
    }],
    ['PUT', /^\/api\/tests\/(\d+)\/answers\/(\d+)$/, (b, [n, q]) => {
      needUser();
      const t = content.tests.find((x) => x.num === n);
      if (!t) throw new E(404, 'not_found');
      if (!['a', 'b', 'c', 'd'].includes(b?.label)) throw new E(400, 'invalid_answer');
      const a = attemptsFor(n).find((x) => x.status === 'in_progress');
      if (!a) throw new E(403, 'not_entitled');
      const count = Object.keys(a.answers).length;
      if (q < 1 || q > Math.min(count + 1, t.questions.length)) throw new E(409, 'out_of_order');
      a.answers[q] = b.label;
      if (Object.keys(a.answers).length < t.questions.length) return { done: false, answered: Object.keys(a.answers).length };
      const saved = a.kind === 'retake' ? !!sheetOf(first(n))?.saved : false;
      st.sheets.push({ attemptId: a.id, paragraphs: weave(t, a.answers), saved, expiresAt: saved ? null : now() + UNSAVED_HOURS * 3600000 });
      a.status = 'completed'; a.completedAt = now();
      return { done: true, kind: a.kind };
    }],
    ['GET', /^\/api\/tests\/(\d+)\/reading$/, (b, [n]) => {
      needUser();
      const t = ownedComplete(n);
      const fs = sheetOf(first(n)), rs = sheetOf(retakeOf(n));
      const sheets = [];
      if (fs) sheets.push({ kind: 'first', paragraphs: fs.paragraphs });
      if (rs) sheets.push({ kind: 'retake', paragraphs: rs.paragraphs });
      const v = { num: t.num, title: t.title, lead: LEAD, quietLine: t.quietLine ?? null, kept: !!fs, saved: !!fs?.saved, expiresAt: fs?.expiresAt ?? null, sheets, canCompare: !!(fs && rs) };
      const nt = content.tests.find((x) => x.num === n + 1);
      if (t.quietLine && nt && nextNum() === nt.num) v.next = { num: nt.num, title: nt.title, pricePaise: PRICE, state: first(nt.num)?.status || 'available' };
      return v;
    }],
    ['GET', /^\/api\/tests\/(\d+)\/comparison$/, (b, [n]) => {
      needUser();
      const t = ownedComplete(n);
      const f = first(n), r = retakeOf(n);
      if (!sheetOf(f) || !sheetOf(r)) throw new E(404, 'not_found');
      const rows = t.questions.map((q) => {
        const tx = (l) => q.options.find((o) => o.label === l).text;
        return { num: q.num, shifted: f.answers[q.num] !== r.answers[q.num], question: q.text, then: tx(f.answers[q.num]), now: tx(r.answers[q.num]) };
      });
      const sh = rows.filter((x) => x.shifted);
      return { num: t.num, title: t.title, marks: rows.map((x) => (x.shifted ? 'shifted' : 'unchanged')), unchanged: rows.length - sh.length, shifted: sh.length, rows: sh.map(({ num, question, then, now }) => ({ num, question, then, now })) };
    }],
    ['POST', /^\/api\/tests\/(\d+)\/reading\/save$/, (b, [n]) => {
      needUser(); ownedComplete(n);
      if (!sheetOf(first(n))) throw new E(404, 'not_found');
      for (const a of attemptsFor(n)) for (const s of st.sheets) if (s.attemptId === a.id) { s.saved = true; s.expiresAt = null; }
      return { saved: true };
    }],
    ['DELETE', /^\/api\/tests\/(\d+)\/reading$/, (b, [n]) => {
      needUser(); ownedComplete(n);
      const ids = attemptsFor(n).map((a) => a.id);
      st.sheets = st.sheets.filter((s) => !ids.includes(s.attemptId));
      for (const a of attemptsFor(n)) a.answers = {};
      st.attempts = st.attempts.filter((a) => !(a.test === n && a.kind === 'retake' && a.status !== 'completed'));
      return { deleted: true };
    }],
    ['POST', /^\/api\/tests\/(\d+)\/skip-wait$/, (b, [n]) => {
      needUser(); ownedComplete(n);
      first(n).completedAt -= RETAKE_DAYS * DAY;
      return { skipped: true };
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
      // Same housekeeping as the server's sweep: expired unsaved readings go, with their answers.
      for (const s of st.sheets) if (!s.saved && s.expiresAt <= now()) { const a = st.attempts.find((x) => x.id === s.attemptId); if (a) a.answers = {}; }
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
