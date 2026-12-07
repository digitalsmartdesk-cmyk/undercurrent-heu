'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { start, client, signedIn, payAndFinish } = require('./helpers');

const DAY = 86400000;

test('age gate: a minor is refused and stays refused in that session', async (t) => {
  const app = await start(); t.after(app.close);
  const c = client(app.base);
  const r = await c.call('POST', '/api/age', { day: '01', month: '01', year: '2015' });
  assert.deepEqual(r.data, { adult: false, denied: true });
  const again = await c.call('POST', '/api/age', { day: '01', month: '01', year: '1980' });
  assert.equal(again.data.denied, true);
  const link = await c.call('POST', '/api/auth/request', { email: 'a@b.co' });
  assert.equal(link.status, 403);
  assert.equal(app.mailer.outbox.length, 0);
});

test('age gate: an invalid date is an error, not a refusal', async (t) => {
  const app = await start(); t.after(app.close);
  const c = client(app.base);
  const r = await c.call('POST', '/api/age', { day: '31', month: '02', year: '1990' });
  assert.equal(r.status, 400);
  assert.equal(r.data.error, 'invalid_date');
});

test('the date of birth and the email address are not stored', async (t) => {
  const app = await start(); t.after(app.close);
  await signedIn(app, 'Someone.Private@Example.com');
  const dump = JSON.stringify([
    app.db.prepare('SELECT * FROM users').all(),
    app.db.prepare('SELECT * FROM sessions').all(),
    app.db.prepare('SELECT * FROM login_tokens').all(),
  ]);
  assert.ok(!/someone|example|1990/i.test(dump));
});

test('magic link: single use, expires, and needs the age gate first', async (t) => {
  const app = await start(); t.after(app.close);
  const anon = client(app.base);
  assert.equal((await anon.call('POST', '/api/auth/request', { email: 'a@b.co' })).status, 403);

  const c = client(app.base);
  await c.call('POST', '/api/age', { day: '01', month: '01', year: '1990' });
  await c.call('POST', '/api/auth/request', { email: 'a@b.co' });
  const token = app.mailer.outbox.at(-1).link.split('#/signin/')[1];
  assert.equal(app.mailer.outbox.at(-1).subject, 'Your sign-in link');
  assert.ok(!/undercurrent|sexual|reflection/i.test(app.mailer.outbox.at(-1).text));

  const other = client(app.base); // the link opened in another browser still works
  assert.equal((await other.call('POST', '/api/auth/verify', { token })).status, 200);
  assert.equal((await c.call('POST', '/api/auth/verify', { token })).status, 400);

  await c.call('POST', '/api/auth/request', { email: 'a@b.co' });
  const late = app.mailer.outbox.at(-1).link.split('#/signin/')[1];
  app.clock.t += 16 * 60 * 1000;
  assert.equal((await c.call('POST', '/api/auth/verify', { token: late })).status, 400);
});

test('magic link requests are rate limited per address', async (t) => {
  const app = await start(); t.after(app.close);
  const c = client(app.base);
  await c.call('POST', '/api/age', { day: '01', month: '01', year: '1990' });
  for (let i = 0; i < 5; i++) assert.equal((await c.call('POST', '/api/auth/request', { email: 'a@b.co' })).status, 200);
  assert.equal((await c.call('POST', '/api/auth/request', { email: 'A@B.co ' })).status, 429);
});

test('signed-out callers get nothing', async (t) => {
  const app = await start(); t.after(app.close);
  const c = client(app.base);
  for (const [m, u] of [['GET', '/api/overview'], ['GET', '/api/tests/1'], ['POST', '/api/tests/1/purchase'], ['DELETE', '/api/account']]) {
    assert.equal((await c.call(m, u)).status, 401, u);
  }
});

test('state-changing calls without the page header are refused', async (t) => {
  const app = await start(); t.after(app.close);
  const r = await fetch(`${app.base}/api/age`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{"day":"1","month":"1","year":"1990"}' });
  assert.equal(r.status, 403);
});

test('sequence lock: test 2 cannot be bought until test 1 is complete', async (t) => {
  const app = await start(); t.after(app.close);
  const c = await signedIn(app);
  let o = (await c.call('GET', '/api/overview')).data.tests;
  assert.deepEqual(o.map((x) => x.state), ['available', 'locked', 'locked', 'locked', 'locked']);
  assert.equal(o[1].blurb, undefined, 'locked tests reveal no description');
  for (const n of [2, 3, 4, 5]) assert.equal((await c.call('POST', `/api/tests/${n}/purchase`)).status, 409);

  // Paying for test 1 is not enough; it must be completed.
  const p = await c.call('POST', '/api/tests/1/purchase');
  await c.call('POST', `/api/orders/${p.data.order.id}/simulate`);
  assert.equal((await c.call('POST', '/api/tests/2/purchase')).status, 409);

  const t1 = await c.call('GET', '/api/tests/1');
  for (const q of t1.data.questions) await c.call('PUT', `/api/tests/1/answers/${q.num}`, { label: 'b' });
  o = (await c.call('GET', '/api/overview')).data.tests;
  assert.deepEqual(o.map((x) => x.state), ['completed', 'available', 'locked', 'locked', 'locked']);
  assert.equal((await c.call('POST', '/api/tests/3/purchase')).status, 409);
  assert.equal((await c.call('POST', '/api/tests/2/purchase')).status, 200);
});

test('questions are served only after payment; answers in order only', async (t) => {
  const app = await start(); t.after(app.close);
  const c = await signedIn(app);
  assert.equal((await c.call('GET', '/api/tests/1')).status, 403);
  const p = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(p.data.status, 'awaiting_payment');
  assert.equal(p.data.order.amountPaise, 9900);
  assert.equal((await c.call('GET', '/api/tests/1')).status, 403);
  assert.equal((await c.call('PUT', '/api/tests/1/answers/1', { label: 'a' })).status, 403);

  // Buying again returns the same open order rather than a second charge.
  const p2 = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(p2.data.order.id, p.data.order.id);

  await c.call('POST', `/api/orders/${p.data.order.id}/simulate`);
  const view = await c.call('GET', '/api/tests/1');
  assert.equal(view.status, 200);
  assert.ok(view.data.questions[0].options[0].text);
  assert.equal(view.data.questions[0].options[0].implication, undefined, 'implications stay on the server');

  assert.equal((await c.call('PUT', '/api/tests/1/answers/2', { label: 'a' })).status, 409);
  assert.equal((await c.call('PUT', '/api/tests/1/answers/1', { label: 'e' })).status, 400);
  assert.equal((await c.call('PUT', '/api/tests/1/answers/1', { label: 'a' })).status, 200);
  assert.equal((await c.call('PUT', '/api/tests/1/answers/1', { label: 'c' })).status, 200, 'an answer can be changed');

  // Progress survives: a new look at the test shows the saved answer.
  assert.deepEqual((await c.call('GET', '/api/tests/1')).data.attempt.answers, { 1: 'c' });
});

test('choice sheet: woven from implications, unsaved sheets expire, saved ones stay', async (t) => {
  const app = await start(); t.after(app.close);
  let c = await signedIn(app);
  const last = await payAndFinish(app, c, 1, 'a');
  assert.equal(last.data.done, true);
  assert.equal(app.db.prepare('SELECT COUNT(*) c FROM answers').get().c, 0, 'answers are removed once the sheet exists');

  const s = (await c.call('GET', '/api/tests/1/sheets')).data;
  const expected = app.content.tests[0].questions.map((q) => q.options[0].implication);
  for (const e of expected) assert.ok(s.sheets[0].text.includes(e));
  assert.ok(s.sheets[0].text.startsWith('Taken together'));
  assert.equal(s.quietLine, app.content.tests[0].quietLine);
  assert.equal(s.sheets[0].saved, false);

  const stored = app.db.prepare('SELECT body_enc FROM sheets').get().body_enc;
  assert.ok(!stored.includes('Taken together'), 'sheet is encrypted at rest');

  app.clock.t += 25 * 3600 * 1000;
  app.service.purgeExpired();
  assert.equal((await c.call('GET', '/api/tests/1/sheets')).data.sheets.length, 0);

  await payAndFinish(app, c, 2, 'b');
  const s2 = (await c.call('GET', '/api/tests/2/sheets')).data.sheets[0];
  await c.call('POST', `/api/sheets/${s2.attemptId}/save`);
  app.clock.t += 30 * DAY;
  app.service.purgeExpired();
  c = await signedIn(app); // the 7-day session has ended; sign in again
  assert.equal((await c.call('GET', '/api/tests/2/sheets')).data.sheets[0].saved, true);

  assert.equal((await c.call('DELETE', `/api/sheets/${s2.attemptId}`)).status, 200);
  assert.equal(app.db.prepare('SELECT COUNT(*) c FROM sheets').get().c, 0, 'delete is a hard delete');
});

test('sheets belong to their owner', async (t) => {
  const app = await start(); t.after(app.close);
  const a = await signedIn(app, 'a@example.com');
  const b = await signedIn(app, 'b@example.com');
  await payAndFinish(app, a, 1);
  const id = (await a.call('GET', '/api/tests/1/sheets')).data.sheets[0].attemptId;
  assert.equal((await b.call('DELETE', `/api/sheets/${id}`)).status, 404);
  assert.equal((await b.call('GET', '/api/tests/1/sheets')).data.sheets.length, 0);
  const order = (await b.call('POST', '/api/tests/1/purchase')).data.order;
  assert.equal((await a.call('GET', `/api/orders/${order.id}`)).status, 404);
});

test('retake: once, and only after 14 days', async (t) => {
  const app = await start(); t.after(app.close);
  let c = await signedIn(app);
  await payAndFinish(app, c, 1, 'a');
  const first = (await c.call('GET', '/api/tests/1/sheets')).data.sheets[0];
  await c.call('POST', `/api/sheets/${first.attemptId}/save`);
  let r = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(r.status, 409);
  assert.equal(r.data.error, 'retake_not_yet');

  app.clock.t += 14 * DAY;
  c = await signedIn(app); // sessions last 7 days
  r = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(r.status, 200);
  assert.equal(r.data.status, 'in_progress', 'retake is free by default (RETAKE_PRICE_PAISE=0)');
  const t1 = await c.call('GET', '/api/tests/1');
  assert.equal(t1.data.attempt.kind, 'retake');
  for (const q of t1.data.questions) await c.call('PUT', `/api/tests/1/answers/${q.num}`, { label: 'd' });
  assert.equal((await c.call('GET', '/api/tests/1/sheets')).data.sheets.length, 2);

  app.clock.t += 30 * DAY;
  c = await signedIn(app);
  r = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(r.data.error, 'no_retake');
});

test('expired payment codes are replaced, and a late payment still counts', async (t) => {
  const app = await start(); t.after(app.close);
  const c = await signedIn(app);
  const first = (await c.call('POST', '/api/tests/1/purchase')).data.order;
  app.clock.t += 31 * 60 * 1000;
  assert.equal((await c.call('GET', `/api/orders/${first.id}`)).data.status, 'expired');
  const second = (await c.call('POST', '/api/tests/1/purchase')).data.order;
  assert.notEqual(second.id, first.id);
  // The old code is paid anyway: it still unlocks the test, exactly once.
  const old = app.db.prepare('SELECT * FROM payment_orders WHERE id = ?').get(first.id);
  assert.equal(app.service.applyPayment({ providerRef: old.provider_ref, paymentRef: 'p1', amountPaise: 9900 }), 'unlocked');
  const sec = app.db.prepare('SELECT * FROM payment_orders WHERE id = ?').get(second.id);
  assert.equal(app.service.applyPayment({ providerRef: sec.provider_ref, paymentRef: 'p2', amountPaise: 9900 }), 'extra');
  assert.equal((await c.call('GET', '/api/tests/1')).status, 200);
});

test('delete everything removes account, answers, sheets and sessions', async (t) => {
  const app = await start(); t.after(app.close);
  const c = await signedIn(app);
  await payAndFinish(app, c, 1);
  const p = await c.call('POST', '/api/tests/2/purchase');
  await c.call('POST', `/api/orders/${p.data.order.id}/simulate`);
  await c.call('PUT', '/api/tests/2/answers/1', { label: 'a' });

  assert.equal((await c.call('DELETE', '/api/account', {})).status, 400, 'needs explicit confirmation');
  const r = await c.call('DELETE', '/api/account', { confirm: 'delete-everything' });
  assert.equal(r.status, 200);
  for (const table of ['users', 'sessions', 'attempts', 'answers', 'sheets', 'login_tokens']) {
    assert.equal(app.db.prepare(`SELECT COUNT(*) c FROM ${table}`).get().c, 0, table);
  }
  assert.equal(app.db.prepare('SELECT COUNT(*) c FROM payment_orders WHERE attempt_id IS NOT NULL').get().c, 0);
  assert.equal((await c.call('GET', '/api/overview')).status, 401);

  // Signing up again with the same email starts from nothing.
  const again = await signedIn(app);
  assert.equal((await again.call('GET', '/api/overview')).data.tests[0].state, 'available');
});

test('discretion headers and neutral page title', async (t) => {
  const app = await start(); t.after(app.close);
  const r = await fetch(`${app.base}/`);
  const html = await r.text();
  assert.match(html, /<title>Notebook<\/title>/);
  assert.ok(!/undercurrent|sexual/i.test(html), 'the page shell names nothing');
  assert.match(r.headers.get('x-robots-tag'), /noindex/);
  assert.equal(r.headers.get('referrer-policy'), 'no-referrer');
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.ok(!/googleapis|gstatic/.test(html + (await (await fetch(`${app.base}/style.css`)).text())), 'no third-party fonts');
  for (const p of ['/..%2fsrc%2fconfig.js', '/%2e%2e/src/config.js', '/fonts/..%2f..%2fsrc%2fconfig.js']) {
    const body = await (await fetch(`${app.base}${p}`)).text();
    assert.ok(!body.includes('loadConfig'), p);
  }
});

test('public endpoint carries support numbers and never question implications beyond the preview', async (t) => {
  const app = await start(); t.after(app.close);
  const r = await (await fetch(`${app.base}/api/public`)).json();
  assert.deepEqual(r.support.map((s) => s.number), ['14416', '9820466726']);
  assert.equal(r.tests.length, 5);
  assert.equal(r.tests[0].questions, undefined);
});
