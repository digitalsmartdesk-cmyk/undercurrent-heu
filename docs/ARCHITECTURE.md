# Architecture

One Node.js process (22.13+), no runtime dependencies: `node:http`, `node:sqlite`, `node:crypto`.
The browser app is plain JavaScript served from the same origin. Nothing loads from a third party.

## Where the rules live
All decisions are made on the server in `src/service.js`; the browser only renders what it is told.

| Rule | How it is enforced |
|---|---|
| Nothing revealed ahead | A person can only see tests they have completed plus the single next one. `/api/public` names only test 1. `/api/overview` stops after the next test. Every endpoint answers **404 with no title** for anything further. Readings carry the "door" (next test's title and price) only for tests 1–4, and only while that test is still to be taken. Covered by tests at every step and by a browser check of every screen. |
| Age gate before product content | `POST /api/age` checks the date of birth (India calendar date) and stores only a yes/no on the session. A refused session stays refused. Sign-in links are only sent from an adult session. |
| Email only, magic link | Single-use link valid 15 minutes. The token is in the URL fragment, so it never reaches server logs and link scanners cannot use it up. 5 links per address per hour. Only an HMAC of the email is stored. |
| Strict sequence | Test N can be bought only when test N−1's first attempt is completed. |
| Pay before questions | Questions are served only for an attempt `in_progress`, which only a confirmed payment (verified webhook or a status check against the gateway) or the included retake can create. |
| No double charge | Buying again returns the same open payment code; codes expire after 30 minutes and are replaced; a late payment on an old code still unlocks once; a second payment is logged for refund; amount mismatches never unlock. |
| Progress | Answers are saved (encrypted) as the person goes; a refresh or another day resumes at the same question. A paid, unfinished test stays paid. |
| Reading | Written on the last answer from the person's own implication lines (`src/sheet.js`): four paragraphs of five with light connectives, nothing else added. Encrypted at rest. |
| Save / delete | Unsaved readings are removed after 24 hours with their answers. "Save privately" keeps them. "Delete" is a hard delete of that test's readings and answers; the test stays complete and the next stays open; no retake or comparison afterwards. |
| Retake and comparison | One retake per test, from 14 days after the first attempt was completed, only while its reading is kept, included in the original price. The comparison marks each answer Unchanged or Shifted (nothing else) and lists Then/Now for the shifted ones. |
| Delete everything | Deletes the user row, which cascades to sessions, attempts, answers and readings. Payment rows keep only the gateway reference and amount, with no link to the person. SQLite `secure_delete` overwrites freed content. |
| Discretion | Tab title "Notebook", plain grey favicon, `noindex` everywhere, `Referrer-Policy: no-referrer`, strict CSP (`self` only), self-hosted fonts, no analytics. The sign-in email does not name the product. Logs hold route, status and timing only. |
| Support | A static screen with Tele-MANAS 14416 and AASRA 9820466726, one tap from every screen, no sign-in needed. |

## Data
SQLite in `DATA_DIR` (WAL). Tables: `users`, `sessions`, `login_tokens`, `attempts`, `answers`,
`sheets`, `payment_orders` (`src/db.js`). Encrypted columns use AES-256-GCM with a key derived from
`DATA_KEY`. A sweep every 10 minutes removes expired sessions, links and unsaved readings.

## Payments
`src/payments/` holds a small provider interface. `razorpay.js` creates single-use, fixed-amount UPI QR
codes and verifies `qr_code.credited` webhooks (HMAC-SHA256 of the raw body). The QR image is served from
our own origin. `mock.js` is for development and is refused in production.

## API
| Method | Path | |
|---|---|---|
| GET | `/api/public` | Gateway title, hero sample, price, descriptor, support numbers |
| GET | `/api/session` | `{ adult, denied, signedIn }` |
| POST | `/api/age` | `{ day, month, year }` |
| POST | `/api/auth/request` · `/api/auth/verify` · `/api/auth/signout` | Magic link |
| GET | `/api/overview` | Completed tests and the single next one |
| POST | `/api/tests/:n/purchase` | Start or resume an attempt (or the retake); returns the payment order if one is needed |
| GET | `/api/orders/:id` · `/api/orders/:id/qr` | Payment status (reconciles with the gateway) and QR image |
| GET | `/api/tests/:n` | Intro, questions and saved answers of the attempt in progress |
| PUT | `/api/tests/:n/answers/:q` | `{ label }`; the last answer writes the reading |
| GET | `/api/tests/:n/reading` | Readings, quiet line and the door |
| POST / DELETE | `/api/tests/:n/reading/save` · `/api/tests/:n/reading` | Save privately / delete |
| GET | `/api/tests/:n/comparison` | Unchanged / Shifted after a retake |
| POST | `/api/tests/:n/skip-wait` | Development only: skip the 14-day wait |
| DELETE | `/api/account` | `{ confirm: "delete-everything" }` |
| POST | `/api/webhooks/razorpay` | Gateway webhook |

State-changing calls must carry `X-Requested-With: notebook` (CSRF protection; no CORS is granted).

## Static preview (GitHub Pages)
`index.html` at the repo root loads the real client from `public/` with `public/preview-api.js`, which
answers the same API inside the browser with the same rules, keeps state in `localStorage`, simulates
payment and shows the sign-in link as a button. Keep it in step with `src/service.js`.
