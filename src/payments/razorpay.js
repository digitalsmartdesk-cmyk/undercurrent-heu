'use strict';
// Razorpay UPI QR codes (https://razorpay.com/docs/api/qr-codes/).
// The provider choice is an open owner decision; this adapter is the reference
// implementation. The statement descriptor is set in the Razorpay dashboard, not here.

const crypto = require('node:crypto');
const { safeEqualHex } = require('../crypto');
const { AppError } = require('../errors');

const API = 'https://api.razorpay.com/v1';

function createRazorpayProvider(rz, { fetchImpl = globalThis.fetch } = {}) {
  if (!rz.keyId || !rz.keySecret || !rz.webhookSecret) {
    throw new Error('PAYMENT_PROVIDER=razorpay needs RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET');
  }
  const auth = `Basic ${Buffer.from(`${rz.keyId}:${rz.keySecret}`).toString('base64')}`;
  const call = async (method, path, body) => {
    const r = await fetchImpl(`${API}${path}`, {
      method,
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Razorpay ${method} ${path} answered ${r.status}`);
    return data;
  };

  return {
    name: 'razorpay',
    async createOrder({ orderId, amountPaise, expiresAt }) {
      const qr = await call('POST', '/payments/qr_codes', {
        type: 'upi_qr',
        name: rz.qrName,
        usage: 'single_use',
        fixed_amount: true,
        payment_amount: amountPaise,
        close_by: Math.floor(expiresAt / 1000),
        notes: { order: orderId },
      });
      return { providerRef: qr.id, imageUrl: qr.image_url };
    },
    async qrImage(order) {
      const qr = await call('GET', `/payments/qr_codes/${encodeURIComponent(order.provider_ref)}`);
      const img = await fetchImpl(qr.image_url, { redirect: 'follow' });
      if (!img.ok) throw new Error(`QR image answered ${img.status}`);
      return { contentType: img.headers.get('content-type') || 'image/png', body: Buffer.from(await img.arrayBuffer()) };
    },
    async fetchStatus(order) {
      const res = await call('GET', `/payments/qr_codes/${encodeURIComponent(order.provider_ref)}/payments`);
      const p = (res.items || []).find((x) => x.status === 'captured');
      return p ? { paid: true, paymentRef: p.id, amountPaise: p.amount } : { paid: false };
    },
    parseWebhook(rawBody, headers) {
      const sig = headers['x-razorpay-signature'];
      const expected = crypto.createHmac('sha256', rz.webhookSecret).update(rawBody).digest('hex');
      if (!sig || !safeEqualHex(sig, expected)) throw new AppError(400, 'bad_signature');
      const evt = JSON.parse(rawBody.toString('utf8'));
      if (evt.event !== 'qr_code.credited') return [];
      const qr = evt.payload?.qr_code?.entity;
      const pay = evt.payload?.payment?.entity;
      if (!qr?.id || !pay?.id || pay.status !== 'captured') return [];
      return [{ providerRef: qr.id, paymentRef: pay.id, amountPaise: pay.amount }];
    },
    async close(order) {
      try {
        await call('POST', `/payments/qr_codes/${encodeURIComponent(order.provider_ref)}/close`);
      } catch {
        /* already closed or paid */
      }
    },
  };
}

module.exports = { createRazorpayProvider };
