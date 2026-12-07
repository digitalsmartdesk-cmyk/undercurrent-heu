'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { start, signedIn } = require('./helpers');

const RZ = { keyId: 'rzp_test_x', keySecret: 'secret', webhookSecret: 'whsec', qrName: 'Notebook' };

function fakeRazorpay() {
  const state = { created: [], captured: new Map() };
  const fetchImpl = async (url, opts = {}) => {
    const u = new URL(url);
    const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    if (opts.method === 'POST' && u.pathname === '/v1/payments/qr_codes') {
      const body = JSON.parse(opts.body);
      const id = `qr_${state.created.length + 1}`;
      state.created.push({ id, body });
      return json(200, { id, image_url: `https://img.example/${id}`, status: 'active' });
    }
    const m = u.pathname.match(/^\/v1\/payments\/qr_codes\/([^/]+)(\/payments|\/close)?$/);
    if (m && m[2] === '/payments') {
      const p = state.captured.get(m[1]);
      return json(200, { items: p ? [{ id: p, amount: 9900, status: 'captured' }] : [] });
    }
    if (m && m[2] === '/close') return json(200, {});
    if (m) return json(200, { id: m[1], image_url: `https://img.example/${m[1]}` });
    if (u.host === 'img.example') return new Response(Buffer.from('PNG'), { status: 200, headers: { 'content-type': 'image/png' } });
    return json(404, {});
  };
  return { state, fetchImpl };
}

const sign = (body) => crypto.createHmac('sha256', RZ.webhookSecret).update(body).digest('hex');
const credited = (qrId, payId, amount = 9900) =>
  JSON.stringify({ event: 'qr_code.credited', payload: { qr_code: { entity: { id: qrId } }, payment: { entity: { id: payId, amount, status: 'captured' } } } });

async function hook(app, body, sig) {
  return fetch(`${app.base}/api/webhooks/razorpay`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': sig }, body });
}

test('razorpay: creates a neutral single-use UPI QR for the exact amount', async (t) => {
  const rz = fakeRazorpay();
  const app = await start({ paymentProvider: 'razorpay', razorpay: RZ }, { fetchImpl: rz.fetchImpl }); t.after(app.close);
  const c = await signedIn(app);
  const p = await c.call('POST', '/api/tests/1/purchase');
  assert.equal(p.status, 200);
  const sent = rz.state.created[0].body;
  assert.equal(sent.type, 'upi_qr');
  assert.equal(sent.usage, 'single_use');
  assert.equal(sent.fixed_amount, true);
  assert.equal(sent.payment_amount, 9900);
  assert.equal(sent.name, 'Notebook');
  const qr = await fetch(`${app.base}/api/orders/${p.data.order.id}/qr`, { headers: { Cookie: c.cookie } });
  assert.equal(qr.headers.get('content-type'), 'image/png');
  // Simulation is refused when a real provider is configured.
  assert.equal((await c.call('POST', `/api/orders/${p.data.order.id}/simulate`)).status, 404);
});

test('razorpay webhook: verified, idempotent, amount-checked', async (t) => {
  const rz = fakeRazorpay();
  const app = await start({ paymentProvider: 'razorpay', razorpay: RZ }, { fetchImpl: rz.fetchImpl }); t.after(app.close);
  const c = await signedIn(app);
  await c.call('POST', '/api/tests/1/purchase');

  const wrongAmount = credited('qr_1', 'pay_0', 100);
  assert.deepEqual((await (await hook(app, wrongAmount, sign(wrongAmount))).json()).results, ['mismatch']);

  const body = credited('qr_1', 'pay_1');
  assert.equal((await hook(app, body, 'bad')).status, 400);
  assert.equal((await hook(app, body, '')).status, 400);
  assert.equal((await c.call('GET', '/api/tests/1')).status, 403);

  assert.deepEqual((await (await hook(app, body, sign(body))).json()).results, ['unlocked']);
  assert.deepEqual((await (await hook(app, body, sign(body))).json()).results, ['duplicate']);
  assert.equal((await c.call('GET', '/api/tests/1')).status, 200);
});

test('razorpay: a lost webhook is recovered by the status check', async (t) => {
  const rz = fakeRazorpay();
  const app = await start({ paymentProvider: 'razorpay', razorpay: RZ }, { fetchImpl: rz.fetchImpl }); t.after(app.close);
  const c = await signedIn(app);
  const p = await c.call('POST', '/api/tests/1/purchase');
  assert.equal((await c.call('GET', `/api/orders/${p.data.order.id}`)).data.status, 'created');
  rz.state.captured.set('qr_1', 'pay_9');
  app.clock.t += 5000;
  const s = await c.call('GET', `/api/orders/${p.data.order.id}`);
  assert.equal(s.data.status, 'paid');
  assert.equal(s.data.attemptStatus, 'in_progress');
});

test('razorpay: payment after account deletion is recorded without any link to a person', async (t) => {
  const rz = fakeRazorpay();
  const app = await start({ paymentProvider: 'razorpay', razorpay: RZ }, { fetchImpl: rz.fetchImpl }); t.after(app.close);
  const c = await signedIn(app);
  await c.call('POST', '/api/tests/1/purchase');
  await c.call('DELETE', '/api/account', { confirm: 'delete-everything' });
  const body = credited('qr_1', 'pay_1');
  assert.deepEqual((await (await hook(app, body, sign(body))).json()).results, ['orphaned']);
});
