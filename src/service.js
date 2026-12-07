'use strict';
// Domain rules. Everything that decides what a person may do lives here, on the
// server: the age gate outcome, the strict test sequence, payment before
// questions, one retake after the waiting period, and hard deletion.

const { tx } = require('./db');
const { checkAge } = require('./agegate');
const { weaveSheet } = require('./sheet');
const { randomToken, sha256, randomId, normalizeEmail } = require('./crypto');
const { LABELS } = require('./content');
const { AppError } = require('./errors');

const DAY = 24 * 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


function createService({ db, cfg, cryptoBox, content, payments, mailer, now = () => Date.now(), log = console }) {
  const tests = content.tests;
  const testByNum = (n) => {
    const t = tests.find((x) => x.num === n);
    if (!t) throw new AppError(404, 'not_found');
    return t;
  };
  const q = (sql) => db.prepare(sql);
  const linkLimiter = new Map(); // emailHash -> [timestamps]; in memory, never persisted

  // ---------- sessions ----------
  function createSession(fields = {}) {
    const token = randomToken();
    const t = now();
    const days = fields.user_id ? cfg.sessionDays : 1;
    q(`INSERT INTO sessions (token_hash, user_id, adult, age_denied, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)`).run(
      sha256(token), fields.user_id ?? null, fields.adult ? 1 : 0, fields.age_denied ? 1 : 0, t, t + days * DAY
    );
    return token;
  }

  function getSession(token) {
    if (!token) return null;
    const row = q(`SELECT * FROM sessions WHERE token_hash = ?`).get(sha256(token));
    if (!row) return null;
    if (row.expires_at <= now()) {
      q(`DELETE FROM sessions WHERE token_hash = ?`).run(row.token_hash);
      return null;
    }
    return row;
  }

  function sessionView(s) {
    return { adult: !!s?.adult, denied: !!s?.age_denied, signedIn: !!s?.user_id };
  }

  function endSession(s) {
    if (s) q(`DELETE FROM sessions WHERE token_hash = ?`).run(s.token_hash);
  }

  // ---------- age gate ----------
  // Returns { token } when a new session had to be created.
  function submitAge(session, dob) {
    if (session?.age_denied) return { denied: true };
    if (session?.adult) return { adult: true };
    const r = checkAge(dob, new Date(now()));
    if (!r.ok) throw new AppError(400, 'invalid_date', 'Please enter a real date of birth.');
    if (session) {
      q(`UPDATE sessions SET adult = ?, age_denied = ? WHERE token_hash = ?`).run(r.adult ? 1 : 0, r.adult ? 0 : 1, session.token_hash);
      return r.adult ? { adult: true } : { denied: true };
    }
    const token = createSession({ adult: r.adult, age_denied: !r.adult });
    return r.adult ? { adult: true, token } : { denied: true, token };
  }

  // ---------- magic link ----------
  async function requestSignIn(session, email) {
    if (!session?.adult || session.age_denied) throw new AppError(403, 'age_required');
    const clean = normalizeEmail(email || '');
    if (!EMAIL_RE.test(clean) || clean.length > 254) throw new AppError(400, 'invalid_email', 'Please enter a valid email.');
    const emailHash = cryptoBox.emailHash(clean);

    const t = now();
    const recent = (linkLimiter.get(emailHash) || []).filter((x) => x > t - 60 * 60 * 1000);
    if (recent.length >= 5) throw new AppError(429, 'too_many', 'Too many links requested. Please try again later.');
    linkLimiter.set(emailHash, [...recent, t]);

    const token = randomToken();
    q(`INSERT INTO login_tokens (token_hash, email_hash, expires_at) VALUES (?, ?, ?)`).run(
      sha256(token), emailHash, t + cfg.loginTokenMinutes * 60 * 1000
    );
    // The token sits in the URL fragment: browsers never send it to the server,
    // so it stays out of logs, and link scanners that prefetch cannot use it up.
    await mailer.sendSignIn(clean, `${cfg.baseUrl}/#/signin/${token}`);
  }

  // Single use and short-lived. Returns a fresh session token for the signed-in user.
  function verifySignIn(oldSession, token) {
    if (typeof token !== 'string' || token.length < 20) throw new AppError(400, 'invalid_link');
    return tx(db, () => {
      const row = q(`SELECT * FROM login_tokens WHERE token_hash = ?`).get(sha256(token));
      if (!row || row.used_at || row.expires_at <= now()) throw new AppError(400, 'invalid_link', 'This link has expired or was already used.');
      q(`UPDATE login_tokens SET used_at = ? WHERE token_hash = ?`).run(now(), row.token_hash);
      let user = q(`SELECT id FROM users WHERE email_hash = ?`).get(row.email_hash);
      if (!user) {
        const r = q(`INSERT INTO users (email_hash, created_at) VALUES (?, ?)`).run(row.email_hash, now());
        user = { id: Number(r.lastInsertRowid) };
      }
      if (oldSession) q(`DELETE FROM sessions WHERE token_hash = ?`).run(oldSession.token_hash);
      // Links are only sent to sessions that passed the age gate.
      return createSession({ user_id: user.id, adult: true });
    });
  }

  // ---------- tests and sequence ----------
  const attemptsFor = (userId, n) => q(`SELECT * FROM attempts WHERE user_id = ? AND test_num = ? ORDER BY id`).all(userId, n);
  const firstAttempt = (userId, n) => q(`SELECT * FROM attempts WHERE user_id = ? AND test_num = ? AND kind = 'first'`).get(userId, n);

  function isUnlocked(userId, n) {
    if (n === 1) return true;
    const prev = firstAttempt(userId, n - 1);
    return !!prev && prev.status === 'completed';
  }

  function activeAttempt(userId, n) {
    return q(`SELECT * FROM attempts WHERE user_id = ? AND test_num = ? AND status != 'completed' ORDER BY id DESC LIMIT 1`).get(userId, n);
  }

  function answeredCount(attemptId) {
    return q(`SELECT COUNT(*) AS c FROM answers WHERE attempt_id = ?`).get(attemptId).c;
  }

  function sheetMeta(userId, n) {
    return q(
      `SELECT s.attempt_id, a.kind, s.saved, s.expires_at, s.created_at FROM sheets s JOIN attempts a ON a.id = s.attempt_id
       WHERE a.user_id = ? AND a.test_num = ? AND (s.expires_at IS NULL OR s.expires_at > ?) ORDER BY s.attempt_id`
    ).all(userId, n, now()).map((r) => ({ attemptId: r.attempt_id, kind: r.kind, saved: !!r.saved, expiresAt: r.expires_at }));
  }

  function overview(userId) {
    return tests.map((t) => {
      const n = t.num;
      const first = firstAttempt(userId, n);
      const unlocked = isUnlocked(userId, n);
      const active = activeAttempt(userId, n);
      let state;
      if (!first) state = unlocked ? 'available' : 'locked';
      else if (first.status !== 'completed') state = first.status;
      else state = 'completed';

      const item = { num: n, title: t.title, state, total: t.questions.length };
      if (state !== 'locked') item.blurb = content.home.blurbs?.[n] || '';
      if (state === 'available') item.pricePaise = cfg.pricePaise;
      if (active) item.active = { kind: active.kind, status: active.status, answered: answeredCount(active.id) };
      if (state === 'completed') {
        const retake = attemptsFor(userId, n).find((a) => a.kind === 'retake');
        item.sheets = sheetMeta(userId, n);
        item.retake = {
          availableAt: first.completed_at + cfg.retakeAfterDays * DAY,
          status: retake ? retake.status : 'unused',
          pricePaise: cfg.retakePricePaise,
        };
      }
      return item;
    });
  }

  // Starts (or resumes) the next attempt at test n and, if it costs money,
  // returns the open payment order for it.
  async function purchase(userId, n) {
    testByNum(n);
    const plan = tx(db, () => {
      if (!isUnlocked(userId, n)) throw new AppError(409, 'locked', 'This reflection opens after the one before it.');
      let attempt = activeAttempt(userId, n);
      if (!attempt) {
        const first = firstAttempt(userId, n);
        let kind = 'first';
        let price = cfg.pricePaise;
        if (first) {
          const used = attemptsFor(userId, n).some((a) => a.kind === 'retake');
          if (used) throw new AppError(409, 'no_retake', 'This reflection has already been retaken.');
          if (now() < first.completed_at + cfg.retakeAfterDays * DAY) throw new AppError(409, 'retake_not_yet', 'The retake is not open yet.');
          kind = 'retake';
          price = cfg.retakePricePaise;
        }
        const status = price > 0 ? 'awaiting_payment' : 'in_progress';
        const r = q(`INSERT INTO attempts (user_id, test_num, kind, status, created_at, paid_at) VALUES (?, ?, ?, ?, ?, ?)`).run(
          userId, n, kind, status, now(), status === 'in_progress' ? now() : null
        );
        attempt = q(`SELECT * FROM attempts WHERE id = ?`).get(Number(r.lastInsertRowid));
      }
      if (attempt.status !== 'awaiting_payment') return { attempt };

      const open = q(`SELECT * FROM payment_orders WHERE attempt_id = ? AND status = 'created' AND expires_at > ? ORDER BY created_at DESC LIMIT 1`).get(attempt.id, now());
      if (open) return { attempt, order: open };
      const stale = q(`SELECT * FROM payment_orders WHERE attempt_id = ? AND status = 'created'`).all(attempt.id);
      q(`UPDATE payment_orders SET status = 'closed' WHERE attempt_id = ? AND status = 'created'`).run(attempt.id);
      const id = randomId('ord');
      const amount = attempt.kind === 'retake' ? cfg.retakePricePaise : cfg.pricePaise;
      const expiresAt = now() + cfg.paymentOrderMinutes * 60 * 1000;
      q(`INSERT INTO payment_orders (id, provider, attempt_id, amount_paise, status, created_at, expires_at) VALUES (?, ?, ?, ?, 'created', ?, ?)`).run(
        id, payments.name, attempt.id, amount, now(), expiresAt
      );
      return { attempt, order: q(`SELECT * FROM payment_orders WHERE id = ?`).get(id), stale, isNew: true };
    });

    for (const o of plan.stale || []) if (o.provider_ref) payments.close(o).catch(() => {});

    if (plan.isNew) {
      try {
        const { providerRef } = await payments.createOrder({ orderId: plan.order.id, amountPaise: plan.order.amount_paise, expiresAt: plan.order.expires_at });
        q(`UPDATE payment_orders SET provider_ref = ? WHERE id = ?`).run(providerRef, plan.order.id);
        plan.order.provider_ref = providerRef;
      } catch (e) {
        q(`DELETE FROM payment_orders WHERE id = ?`).run(plan.order.id);
        log.error(`[payments] could not create order: ${e.message}`);
        throw new AppError(502, 'payment_unavailable', 'Payment is not available right now. Please try again in a moment.');
      }
    }
    return { status: plan.attempt.status, order: plan.order ? orderView(plan.order) : null };
  }

  function orderView(o) {
    return { id: o.id, status: o.status, amountPaise: o.amount_paise, expiresAt: o.expires_at, ready: !!o.provider_ref };
  }

  function ownOrder(userId, orderId) {
    const o = q(`SELECT o.*, a.test_num, a.status AS attempt_status FROM payment_orders o JOIN attempts a ON a.id = o.attempt_id WHERE o.id = ? AND a.user_id = ?`).get(String(orderId), userId);
    if (!o) throw new AppError(404, 'not_found');
    return o;
  }

  // Applies a confirmed payment. Idempotent: repeats of the same webhook or a
  // webhook racing a status check have no further effect.
  function applyPayment({ providerRef, paymentRef, amountPaise }) {
    return tx(db, () => {
      const o = q(`SELECT * FROM payment_orders WHERE provider_ref = ?`).get(providerRef);
      if (!o) {
        log.warn(`[payments] payment for unknown order ${providerRef}`);
        return 'unknown';
      }
      if (o.status === 'paid') return 'duplicate';
      if (amountPaise !== o.amount_paise) {
        log.warn(`[payments] amount mismatch on ${o.id}: got ${amountPaise}, expected ${o.amount_paise}; not unlocking`);
        return 'mismatch';
      }
      q(`UPDATE payment_orders SET status = 'paid', payment_ref = ?, paid_at = ? WHERE id = ?`).run(paymentRef, now(), o.id);
      if (!o.attempt_id) {
        log.warn(`[payments] order ${o.id} paid after its account was deleted; refund it`);
        return 'orphaned';
      }
      const a = q(`SELECT * FROM attempts WHERE id = ?`).get(o.attempt_id);
      if (a.status !== 'awaiting_payment') {
        log.warn(`[payments] second payment for attempt ${a.id} (order ${o.id}); refund it`);
        return 'extra';
      }
      q(`UPDATE attempts SET status = 'in_progress', paid_at = ? WHERE id = ?`).run(now(), a.id);
      return 'unlocked';
    });
  }

  async function orderStatus(userId, orderId) {
    let o = ownOrder(userId, orderId);
    // Reconcile with the provider in case a webhook was delayed or lost.
    if (o.status !== 'paid' && o.provider_ref && (!o.last_checked || now() - o.last_checked > 4000)) {
      q(`UPDATE payment_orders SET last_checked = ? WHERE id = ?`).run(now(), o.id);
      try {
        const s = await payments.fetchStatus(o);
        if (s.paid) applyPayment({ providerRef: o.provider_ref, paymentRef: s.paymentRef, amountPaise: s.amountPaise });
      } catch (e) {
        log.error(`[payments] status check failed: ${e.message}`);
      }
      o = ownOrder(userId, orderId);
    }
    const expired = o.status !== 'paid' && o.expires_at <= now();
    return { ...orderView(o), status: expired ? 'expired' : o.status, attemptStatus: o.attempt_status, test: o.test_num };
  }

  async function orderQr(userId, orderId) {
    const o = ownOrder(userId, orderId);
    if (!o.provider_ref || o.status !== 'created') throw new AppError(404, 'not_found');
    return payments.qrImage(o);
  }

  function handleWebhook(rawBody, headers) {
    const events = payments.parseWebhook(rawBody, headers);
    return events.map(applyPayment);
  }

  function simulatePayment(userId, orderId) {
    if (!payments.isMock || cfg.production) throw new AppError(404, 'not_found');
    const o = ownOrder(userId, orderId);
    return applyPayment(payments.simulatePayment(o));
  }

  // ---------- questions ----------
  function testView(userId, n) {
    const t = testByNum(n);
    const attempts = attemptsFor(userId, n);
    const active = attempts.find((a) => a.status === 'in_progress');
    if (!active && !attempts.some((a) => a.status === 'completed')) throw new AppError(403, 'not_entitled');
    const view = { num: t.num, title: t.title, introP1: t.introP1, introP2: t.introP2, quietLine: t.quietLine ?? null, total: t.questions.length };
    if (active) {
      const answers = {};
      for (const r of q(`SELECT q_num, label_enc FROM answers WHERE attempt_id = ?`).all(active.id)) answers[r.q_num] = cryptoBox.decrypt(r.label_enc);
      view.attempt = { kind: active.kind, answers };
      view.questions = t.questions.map((x) => ({ num: x.num, text: x.text, options: x.options.map((o) => ({ label: o.label, text: o.text })) }));
    }
    return view;
  }

  function answer(userId, n, qNum, label) {
    const t = testByNum(n);
    if (!LABELS.includes(label)) throw new AppError(400, 'invalid_answer');
    return tx(db, () => {
      const a = q(`SELECT * FROM attempts WHERE user_id = ? AND test_num = ? AND status = 'in_progress'`).get(userId, n);
      if (!a) throw new AppError(403, 'not_entitled');
      const count = answeredCount(a.id);
      if (!Number.isInteger(qNum) || qNum < 1 || qNum > Math.min(count + 1, t.questions.length)) throw new AppError(409, 'out_of_order');
      q(`INSERT INTO answers (attempt_id, q_num, label_enc) VALUES (?, ?, ?) ON CONFLICT(attempt_id, q_num) DO UPDATE SET label_enc = excluded.label_enc`).run(a.id, qNum, cryptoBox.encrypt(label));
      const answered = answeredCount(a.id);
      if (answered < t.questions.length) return { done: false, answered };

      const labels = {};
      for (const r of q(`SELECT q_num, label_enc FROM answers WHERE attempt_id = ?`).all(a.id)) labels[r.q_num] = cryptoBox.decrypt(r.label_enc);
      const body = weaveSheet(t, labels);
      q(`INSERT INTO sheets (attempt_id, body_enc, saved, created_at, expires_at) VALUES (?, ?, 0, ?, ?)`).run(
        a.id, cryptoBox.encrypt(body), now(), now() + cfg.unsavedSheetTtlHours * 60 * 60 * 1000
      );
      // The individual answers are no longer needed once the sheet exists.
      q(`DELETE FROM answers WHERE attempt_id = ?`).run(a.id);
      q(`UPDATE attempts SET status = 'completed', completed_at = ? WHERE id = ?`).run(now(), a.id);
      return { done: true, attemptId: a.id };
    });
  }

  // ---------- sheets ----------
  function sheets(userId, n) {
    const t = testByNum(n);
    const rows = q(
      `SELECT s.*, a.kind FROM sheets s JOIN attempts a ON a.id = s.attempt_id
       WHERE a.user_id = ? AND a.test_num = ? AND (s.expires_at IS NULL OR s.expires_at > ?) ORDER BY s.attempt_id`
    ).all(userId, n, now());
    return {
      num: t.num,
      title: t.title,
      quietLine: t.quietLine ?? null,
      sheets: rows.map((r) => ({ attemptId: r.attempt_id, kind: r.kind, text: cryptoBox.decrypt(r.body_enc), saved: !!r.saved, expiresAt: r.expires_at })),
    };
  }

  function ownSheet(userId, attemptId) {
    const r = q(`SELECT s.attempt_id FROM sheets s JOIN attempts a ON a.id = s.attempt_id WHERE s.attempt_id = ? AND a.user_id = ?`).get(Number(attemptId), userId);
    if (!r) throw new AppError(404, 'not_found');
    return r;
  }

  function saveSheet(userId, attemptId) {
    ownSheet(userId, attemptId);
    q(`UPDATE sheets SET saved = 1, expires_at = NULL WHERE attempt_id = ?`).run(Number(attemptId));
  }

  function deleteSheet(userId, attemptId) {
    ownSheet(userId, attemptId);
    q(`DELETE FROM sheets WHERE attempt_id = ?`).run(Number(attemptId));
  }

  // ---------- account ----------
  function deleteEverything(userId) {
    const open = q(`SELECT o.* FROM payment_orders o JOIN attempts a ON a.id = o.attempt_id WHERE a.user_id = ? AND o.status = 'created'`).all(userId);
    tx(db, () => {
      q(`UPDATE payment_orders SET status = 'closed' WHERE status = 'created' AND attempt_id IN (SELECT id FROM attempts WHERE user_id = ?)`).run(userId);
      const u = q(`SELECT email_hash FROM users WHERE id = ?`).get(userId);
      if (u) q(`DELETE FROM login_tokens WHERE email_hash = ?`).run(u.email_hash);
      // Cascades to sessions, attempts, answers and sheets; payment rows lose their link.
      q(`DELETE FROM users WHERE id = ?`).run(userId);
    });
    for (const o of open) if (o.provider_ref) payments.close(o).catch(() => {});
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  }

  function purgeExpired() {
    const t = now();
    q(`DELETE FROM sheets WHERE saved = 0 AND expires_at IS NOT NULL AND expires_at <= ?`).run(t);
    q(`DELETE FROM sessions WHERE expires_at <= ?`).run(t);
    q(`DELETE FROM login_tokens WHERE expires_at <= ?`).run(t - DAY);
    q(`UPDATE payment_orders SET status = 'closed' WHERE status = 'created' AND expires_at <= ?`).run(t - DAY);
  }

  return {
    createSession, getSession, sessionView, endSession,
    submitAge, requestSignIn, verifySignIn,
    overview, purchase, orderStatus, orderQr, handleWebhook, simulatePayment, applyPayment,
    testView, answer, sheets, saveSheet, deleteSheet, deleteEverything, purgeExpired,
  };
}

module.exports = { createService, AppError };
