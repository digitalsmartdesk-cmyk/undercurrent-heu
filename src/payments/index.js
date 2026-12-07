'use strict';
// Payment providers share one small interface:
//   createOrder({ orderId, amountPaise, expiresAt }) -> { providerRef }
//   qrImage(order)                -> { contentType, body }   (served from our own origin)
//   fetchStatus(order)            -> { paid, paymentRef, amountPaise }   (reconciliation)
//   parseWebhook(rawBody, headers) -> [{ providerRef, paymentRef, amountPaise }]  (throws if unsigned)
//   close(order)                  -> void   (best effort)
// A test is unlocked only by a verified webhook or a status check against the
// provider, never by anything the browser says.

function createPayments(cfg, deps = {}) {
  switch (cfg.paymentProvider) {
    case 'mock':
      return require('./mock').createMockProvider();
    case 'razorpay':
      return require('./razorpay').createRazorpayProvider(cfg.razorpay, deps);
    default:
      throw new Error(`Unknown PAYMENT_PROVIDER "${cfg.paymentProvider}"`);
  }
}

module.exports = { createPayments };
