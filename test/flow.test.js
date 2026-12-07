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
  assert.ok(app.db.prepare('SELECT COUNT(*) c FROM answers').get().c > 1);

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


const titles = (app) => app.content.tests.map((t) => t.title);

test('sequence lock: only the next test exists; later ones answer 404', async (t) => {
  const app = await start(); t.after(app.close);
  const c = await signedIn(app);
  let o = (await c.call('GET', '/api/overview')).data.tests;
  assert.deepEqual(o.map((x) => [x.num, x.state]), [[1, 'available']]);
  for (const n of [2, 3, 4, 5]) {
    for (const [m, u] of [['POST', `/api/tests/${n}/purchase`], ['GET', `/api/tests/${n}`], ['GET', `/api/tests/${n}/reading`], ['GET', `/api/tests/${n}/comparison`]]) {
      const r = await c.call(m, u);
      assert.equal(r.status, 404, `${m} ${u}`);
      assert.ok(!JSON.stringify(r.data).includes(app.content.tests[n - 1].title));
    }
  }
  // Paying for test 1 is not enough; it must be completed.
  const p = await c.call('POST', '/api/tests/1/purchase');
  await c.call('POST', `/api/orders/${p.data.order.id}/simulate`);
  assert.equal((await c.call('POST', '/api/tests/2/purchase')).status, 404);

  const t1 = await c.call('GET', '/api/tests/1');
  for (const q of t1.data.questions) await c.call('PUT', `/api/tests/1/answers/${q.num}`, { label: 'b' });
  o = (await c.call('GET', '/api/overview')).data.tests;
  assert.deepEqual(o.map((x) => [x.num, x.state]), [[1, 'completed'], [2, 'available']]);
  assert.equal((await c.call('POST', '/api/tests/3/purchase')).status, 404);
  assert.equal((await c.call('POST', '/api/tests/2/purchase')).status, 200);
});

test('nothing is revealed ahead, at every step of the way', async (t) => {
  const app = await start(); t.after(app.close);
  const all = titles(app);
  const leaks = (json, shownUpTo) => all.slice(shownUpTo).filter((x) => json.includes(x));

  const pub = JSON.stringify(await (await fetch(`${app.base}/api/public`)).json());
  assert.deepEqual(leaks(pub, 1), [], 'home shows only the gateway');
  assert.ok(!/\bfive\b|of 5|495/i.test(pub));

  const c = await signedIn(app);
  for (let n = 1; n <= 5; n++) {
    // While test n is the next one, only tests 1..n may be named anywhere.
    for (const u of ['/api/overview', `/api/tests/${n}/purchase`]) {
      const r = await c.call(u.endsWith('purchase') ? 'POST' : 'GET', u);
      assert.deepEqual(leaks(JSON.stringify(r.data), n), [], `${u} before finishing ${n}`);
    }
    await payAndFinish(app, c, n, 'c');
    // The reading of test n may name test n+1 (the door), and nothing beyond.
    const rd = (await c.call('GET', `/api/tests/${n}/reading`)).data;
    assert.deepEqual(leaks(JSON.stringify(rd), n + 1), [], `reading ${n}`);
    if (n < 5) {
      assert.equal(rd.quietLine, app.content.tests[n - 1].quietLine);
      assert.deepEqual([rd.next.num, rd.next.title, rd.next.pricePaise], [n + 1, all[n], 9900]);
    } else {
      assert.equal(rd.quietLine, null, 'the last test points nowhere');
      assert.equal(rd.next, undefined);
    }
  }
  assert.equal((await c.call('GET', '/api/overview')).data.tests.length, 5);
});

test('the reading: four woven paragraphs from the person\'s own lines; kept until deleted or expired', async (t) => {
  const app = await start(); t.after(app.close);
  let c = await signedIn(app);
  const last = await payAndFinish(app, c, 1, 'a');
  assert.deepEqual(last.data, { done: true, kind: 'first' });

  const rd = (await c.call('GET', '/api/tests/1/reading')).data;
  assert.equal(rd.lead, 'Taken together, here is what your answers reflect back.');
  assert.equal(rd.sheets.length, 1);
  const paras = rd.sheets[0].paragraphs;
  assert.equal(paras.length, 4);
  const lines = app.content.tests[0].questions.map((q) => q.options[0].implication);
  assert.ok(paras[0].startsWith(lines[0]), 'each paragraph opens with an approved line, unchanged');
  for (const l of lines) assert.ok(paras.join(' ').toLowerCase().includes(l.slice(1).toLowerCase()), l);
  assert.equal(rd.saved, false);

  const stored = app.db.prepare('SELECT body_enc FROM sheets').get().body_enc;
  assert.ok(!stored.includes(lines[0].slice(0, 12)), 'reading is encrypted at rest');

  // Unsaved: gone after 24 hours, with its answers; the test stays complete.
  app.clock.t += 25 * 3600 * 1000;
  app.service.purgeExpired();
  assert.equal((await c.call('GET', '/api/tests/1/reading')).data.kept, false);
  assert.equal(app.db.prepare('SELECT COUNT(*) c FROM answers').get().c, 0);
  assert.equal((await c.call('GET', '/api/overview')).data.tests[1].state, 'available');

  // Saved: stays.
  await payAndFinish(app, c, 2, 'b');
  await c.call('POST', '/api/tests/2/reading/save');
  app.clock.t += 30 * 86400000;
  app.service.purgeExpired();
  c = await signedIn(app); // the 7-day session has ended
  assert.equal((await c.call('GET', '/api/tests/2/reading')).data.saved, true);
});

test('readings belong to their owner', async (t) => {
  const app = await start(); t.after(app.close);
  const a = await signedIn(app, 'a@example.com');
  const b = await signedIn(app, 'b@example.com');
  await payAndFinish(app, a, 1);
  assert.equal((await b.call('GET', '/api/tests/1/reading')).status, 404);
  assert.equal((await b.call('DELETE', '/api/tests/1/reading')).status, 404);
  assert.equal((await a.call('GET', '/api/tests/1/reading')).data.kept, true);
  const order = (await b.call('POST', '/api/tests/1/purchase')).data.order;
  assert.equal((await a.call('GET', `/api/orders/${order.id}`)).status, 404);
});

test('retake: once, 14 days after the first attempt, included in the price, with a comparison', async (t) => {
  const app = await start(); t.after(app.close);
  let c = await signedIn(app);
  await payAndFinish(app, c, 1, 'a');
  await c.call('POST', '/api/tests/1/reading/save');
  let r = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(r.data.error, 'retake_not_yet');
  assert.equal((await c.call('GET', '/api/tests/1/comparison')).status, 404);

  app.clock.t += 14 * 86400000;
  c = await signedIn(app);
  assert.equal((await c.call('GET', '/api/overview')).data.tests[0].retake.status, 'available');
  r = await c.call('POST', '/api/tests/1/purchase');
  assert.deepEqual([r.data.status, r.data.kind, r.data.order], ['in_progress', 'retake', null], 'no second payment');
  const t1 = await c.call('GET', '/api/tests/1');
  let done;
  for (const q of t1.data.questions) done = await c.call('PUT', `/api/tests/1/answers/${q.num}`, { label: q.num <= 3 ? 'b' : 'a' });
  assert.deepEqual(done.data, { done: true, kind: 'retake' });

  const cmp = (await c.call('GET', '/api/tests/1/comparison')).data;
  assert.deepEqual([cmp.unchanged, cmp.shifted, cmp.marks.length], [17, 3, 20]);
  assert.deepEqual(cmp.marks.slice(0, 4), ['shifted', 'shifted', 'shifted', 'unchanged']);
  const q1 = app.content.tests[0].questions[0];
  assert.deepEqual(cmp.rows[0], { num: 1, question: q1.text, then: q1.options[0].text, now: q1.options[1].text });
  assert.ok(!/deeper|better|worse|score|%/i.test(JSON.stringify({ ...cmp, rows: [] })), 'two classes only');

  const rd = (await c.call('GET', '/api/tests/1/reading')).data;
  assert.deepEqual(rd.sheets.map((x) => x.kind), ['first', 'retake']);
  assert.equal(rd.canCompare, true);
  assert.equal((await c.call('GET', '/api/overview')).data.tests[0].retake.status, 'completed');

  app.clock.t += 30 * 86400000;
  c = await signedIn(app);
  assert.equal((await c.call('POST', '/api/tests/1/purchase')).data.error, 'no_retake');
});

test('a deleted reading: test stays complete, next stays open, no retake or comparison', async (t) => {
  const app = await start(); t.after(app.close);
  let c = await signedIn(app);
  await payAndFinish(app, c, 1, 'a');
  assert.equal((await c.call('DELETE', '/api/tests/1/reading')).status, 200);
  assert.equal(app.db.prepare('SELECT COUNT(*) c FROM sheets').get().c, 0, 'hard delete');
  assert.equal(app.db.prepare('SELECT COUNT(*) c FROM answers').get().c, 0, 'answers go with it');
  const o = (await c.call('GET', '/api/overview')).data.tests;
  assert.deepEqual(o.map((x) => x.state), ['completed', 'available']);
  assert.equal(o[0].reading.kept, false);
  assert.equal(o[0].retake.status, 'unavailable');
  app.clock.t += 15 * 86400000;
  c = await signedIn(app);
  assert.equal((await c.call('POST', '/api/tests/1/purchase')).data.error, 'no_retake');
  assert.equal((await c.call('GET', '/api/tests/1/comparison')).status, 404);
});

test('development helper to skip the 14-day wait is refused in production', async (t) => {
  const app = await start(); t.after(app.close);
  const c = await signedIn(app);
  await payAndFinish(app, c, 1);
  await c.call('POST', '/api/tests/1/reading/save');
  assert.equal((await c.call('POST', '/api/tests/1/skip-wait')).status, 200);
  assert.equal((await c.call('GET', '/api/overview')).data.tests[0].retake.status, 'available');

  const prod = await start({ production: true }); t.after(prod.close);
  const p = await signedIn(prod);
  const ord = (await p.call('POST', '/api/tests/1/purchase')).data.order;
  assert.equal((await p.call('POST', `/api/orders/${ord.id}/simulate`)).status, 404, 'no simulated payments in production');
  const row = prod.db.prepare('SELECT provider_ref FROM payment_orders WHERE id = ?').get(ord.id);
  prod.service.applyPayment({ providerRef: row.provider_ref, paymentRef: 'p', amountPaise: 9900 });
  await payAndFinish(prod, p, 1);
  assert.equal((await p.call('POST', '/api/tests/1/skip-wait')).status, 404);
});

test('public endpoint: support numbers, the gateway only, no implications', async (t) => {
  const app = await start(); t.after(app.close);
  const r = await (await fetch(`${app.base}/api/public`)).json();
  assert.deepEqual(r.support.map((s) => s.number), ['14416', '9820466726']);
  assert.deepEqual(r.gateway, { num: 1, title: 'The Part You Rarely Discuss', total: 20 });
  assert.equal(r.tests, undefined);
  assert.equal(r.preview.question.options[0].implication, undefined);
});
