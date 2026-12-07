# Undercurrent

Five private, pay-per-test written reflections for adults (Vertical 17, "The Sexual Self").
Intended domain: `heuverticals.growthoriginator.in`.

This is the production build of the approved demo in `handoff/demo/`. The product rules are in
[`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md), the design in [`docs/DESIGN.md`](docs/DESIGN.md),
how it is built in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), and **what the owner still has to
decide or supply** in [`docs/OWNER_DECISIONS.md`](docs/OWNER_DECISIONS.md).

> **Not launchable yet.** `content/tests.json` holds only the 4 sample questions per test from the
> handoff; the product needs the owner's 20. In production the server refuses to start on sample
> content (unless `ALLOW_SAMPLE_CONTENT=1`, for staging only).

## Run it

Needs Node.js 22.13 or later. No `npm install`: there are no dependencies.

```bash
npm run dev
```

Open http://localhost:3000. In development, payments are simulated (a "Simulate payment" button
appears on the payment screen) and the sign-in link is printed in the server log instead of emailed.

```bash
npm test
```

## Online preview (GitHub Pages)

`index.html` at the repo root is a **static preview** for GitHub Pages
(https://undercurrent-heu.quizykoo.online). It loads the real screens from `public/`, but
`public/preview-api.js` stands in for the server inside the browser: no email is sent (a button
opens the sign-in link), payments are simulated, and everything is kept only in that browser's
storage. It is for looking at the product, not for real use. The real product needs a Node.js host
(see Deploy); GitHub Pages cannot run it.

## Layout

| Path | What it is |
|---|---|
| `src/` | Server: `server.js` (entry), `app.js` (HTTP routes), `service.js` (all product rules), `db.js`, `crypto.js`, `agegate.js`, `sheet.js`, `mailer.js`, `payments/` |
| `public/` | The browser app (`app.js`, `style.css`), self-hosted fonts, neutral favicon |
| `content/tests.json` | The owner's test content (titles, intros, quiet lines, questions, implications) |
| `content/home.json` | Home-page one-liners and the hero preview selection (drafted copy, awaiting owner approval) |
| `test/` | Automated tests (`node:test`) |
| `docs/` | Spec, design, backlog from the handoff, plus architecture and owner decisions |
| `handoff/` | The original handoff bundle: approved demo, first prototype, design-chat transcript |

## Deploy

See `.env.example` for every setting. In production you must set `DATA_KEY`, `BASE_URL`,
`PAYMENT_PROVIDER` and `MAIL_PROVIDER`; the server will not start without them. Run it behind a
TLS-terminating reverse proxy, point the Razorpay webhook (event `qr_code.credited`) at
`https://<domain>/api/webhooks/razorpay`, and keep `DATA_DIR` on persistent, backed-up storage
(back up `DATA_KEY` separately: without it, saved sheets cannot be read).
