# Undercurrent

A private, pay-per-test reflection for adults about their inner relationship to their own sexual self.
Five tests of 20 questions, ₹99 each, bought one at a time in order. Only the first is ever shown
until each next one is unlocked. Interim host: `undercurrent-heu.quizykoo.online`.

This is the production build of the approved demo in `handoff/demo/`. Read
[`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md) (the rules), [`docs/DECISIONS.md`](docs/DECISIONS.md)
(the owner's decisions), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (how it is built) and
[`docs/BUILD_NOTES.md`](docs/BUILD_NOTES.md) (choices made in the build that the owner should confirm,
and what publishing this public repository exposes).

## Run it

Needs Node.js 22.13 or later. No `npm install`: there are no dependencies.

```bash
npm run dev
```

Open http://localhost:3000. In development, payments are simulated (a "Simulate payment" button
appears on the payment screen) the sign-in link is printed in the server log instead of emailed, and the account page has a
"skip 14 days" link to try the retake.

```bash
npm test
```

## Online preview (GitHub Pages)

`index.html` at the repo root is a **static preview** for GitHub Pages
(https://undercurrent-heu.quizykoo.online). It loads the real screens from `public/`, but
`public/preview-api.js` stands in for the server inside the browser: no email is sent (a button
opens the sign-in link), payments are simulated, a "skip 14 days" link allows trying the retake, and
everything is kept only in that browser's storage. It is for looking at the product, not for real use. The real product needs a Node.js host
(see Deploy); GitHub Pages cannot run it.

## Layout

| Path | What it is |
|---|---|
| `src/` | Server: `server.js` (entry), `app.js` (HTTP routes), `service.js` (all product rules), `db.js`, `crypto.js`, `agegate.js`, `sheet.js`, `mailer.js`, `payments/` |
| `public/` | The browser app (`app.js`, `style.css`), self-hosted fonts, neutral favicon |
| `content/tests.json` | The owner's test content (titles, intros, quiet lines, questions, implications) |
| `content/home.json` | Which of test 1's questions the home page shows as a sample |
| `test/` | Automated tests (`node:test`) |
| `docs/` | Spec, design, backlog from the handoff, plus architecture and owner decisions |
| `handoff/` | The owner's handoff: the approved demo (visual target) and its README |

## Deploy

See `.env.example` for every setting. In production you must set `DATA_KEY`, `BASE_URL`,
`PAYMENT_PROVIDER` and `MAIL_PROVIDER`; the server will not start without them. Run it behind a
TLS-terminating reverse proxy, point the Razorpay webhook (event `qr_code.credited`) at
`https://<domain>/api/webhooks/razorpay`, and keep `DATA_DIR` on persistent, backed-up storage
(back up `DATA_KEY` separately: without it, saved sheets cannot be read).
