'use strict';
const { AppError } = require('../errors');
// Development provider. Its QR is a placeholder that no UPI app can pay; a
// development-only endpoint marks an order paid. Refused in production by config.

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
    const on = f !== null ? f : quiet ? false : r() > 0.52;
    if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 27 27" shape-rendering="crispEdges" fill="#2A1820">${cells.join('')}</svg>`;
}

function createMockProvider() {
  const paid = new Map();
  return {
    name: 'mock',
    isMock: true,
    async createOrder({ orderId }) {
      return { providerRef: `mockqr_${orderId}` };
    },
    async qrImage(order) {
      return { contentType: 'image/svg+xml', body: Buffer.from(placeholderQr(order.id)) };
    },
    async fetchStatus(order) {
      const p = paid.get(order.provider_ref);
      return p ? { paid: true, paymentRef: p.paymentRef, amountPaise: p.amountPaise } : { paid: false };
    },
    parseWebhook() {
      throw new AppError(404, 'not_found');
    },
    async close() {},
    simulatePayment(order) {
      const p = { paymentRef: `mockpay_${order.id}`, amountPaise: order.amount_paise };
      paid.set(order.provider_ref, p);
      return { providerRef: order.provider_ref, ...p };
    },
  };
}

module.exports = { createMockProvider, placeholderQr };
