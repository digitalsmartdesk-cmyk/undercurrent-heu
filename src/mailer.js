'use strict';
// Sends the sign-in link and nothing else: this product sends no other email.
// The message never names the product.

function signInMessage(link, minutes) {
  return {
    subject: 'Your sign-in link',
    text:
      `Use this link to sign in:\n\n${link}\n\n` +
      `It works once and expires in ${minutes} minutes.\n` +
      'If you did not ask for it, you can ignore this email.\n',
  };
}

function createMailer(cfg, { fetchImpl = globalThis.fetch, log = console } = {}) {
  if (cfg.mailProvider === 'console') {
    return {
      outbox: [],
      async sendSignIn(to, link) {
        const msg = signInMessage(link, cfg.loginTokenMinutes);
        this.outbox.push({ to, link, ...msg });
        log.log(`[mail:console] sign-in link (development only): ${link}`);
      },
    };
  }
  if (cfg.mailProvider === 'memory') {
    // Used by the automated tests.
    return {
      outbox: [],
      async sendSignIn(to, link) {
        this.outbox.push({ to, link, ...signInMessage(link, cfg.loginTokenMinutes) });
      },
    };
  }
  if (cfg.mailProvider === 'resend') {
    if (!cfg.resendApiKey) throw new Error('MAIL_PROVIDER=resend needs RESEND_API_KEY');
    return {
      async sendSignIn(to, link) {
        const msg = signInMessage(link, cfg.loginTokenMinutes);
        const r = await fetchImpl('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${cfg.resendApiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: cfg.mailFrom, to: [to], subject: msg.subject, text: msg.text }),
        });
        if (!r.ok) throw new Error(`Mail provider answered ${r.status}`);
      },
    };
  }
  throw new Error(`Unknown MAIL_PROVIDER "${cfg.mailProvider}"`);
}

module.exports = { createMailer, signInMessage };
