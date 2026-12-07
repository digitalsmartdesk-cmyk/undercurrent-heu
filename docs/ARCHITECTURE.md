# Architecture

One Node.js process (22.13+), no runtime dependencies: `node:http`, `node:sqlite`, `node:crypto`.
The browser app is plain JavaScript served from the same origin. Nothing loads from a third party.

## Where the rules live
All decisions are made on the server in `src/service.js`; the browser only renders what it is told.

| Rule | How it is enforced |
|---|---|
| Age gate before product content | `POST /api/age` checks the date of birth (India calendar date) and stores only a yes/no on the session. A refused session stays refused. Sign-in links can only be requested from an adult session. Test content needs a signed-in user. |
| Email only, magic link | `POST /api/auth/request` emails a single-use link valid for 15 minutes. The token is in the URL fragment, so it never reaches server logs and email scanners that prefetch links cannot use it up; the page posts it to `/api/auth/verify`. 5 links per address per hour. |
| Minimal data | The email address is never stored, only an HMAC of it (to find the account). The date of birth is never stored. |
| Strict sequence | Test N can be bought only when test N−1's first attempt is `completed`. |
| Pay before questions | Questions are served only for an attempt in `in_progress`, which only a confirmed payment (verified webhook or a status check against the gateway) or a free retake can create. |
| No double charge | Buying again returns the same open payment code. A code expires after 30 minutes and is replaced; a late payment on an old code still unlocks once, and a second payment is logged for refund. Amount mismatches never unlock. |
| Progress | Answers are saved (encrypted) as the person goes, so a refresh or another day resumes at the same question. A paid, unfinished test stays paid. |
| Choice sheet | Written on the last answer from the owner's implication sentences (`src/sheet.js`); the individual answers are then deleted. The sheet is encrypted. Unsaved sheets are removed after 24 hours; "Save privately" keeps it; "Delete" is a hard delete. |
| Retake | One per test, from 14 days after the first completion. Free by default (`RETAKE_PRICE_PAISE`). |
| Delete everything | Deletes the user row, which cascades to sessions, attempts, answers and sheets. Payment rows keep only the gateway reference and amount, with no link to the person. SQLite `secure_delete` overwrites the freed content. |
| Discretion | Tab title "Notebook", plain grey favicon, `noindex` everywhere, `Referrer-Policy: no-referrer`, strict CSP (`self` only), self-hosted fonts, no analytics. The sign-in email does not name the product. Logs hold route, status and timing only: no IPs, ids or query strings. |
| Support | A static screen with Tele-MANAS 14416 and AASRA 9820466726, reachable from every flow screen without signing in. |

## Data
SQLite file in `DATA_DIR` (WAL mode). Tables: `users`, `sessions`, `login_tokens`, `attempts`,
`answers`, `sheets`, `payment_orders` (see `src/db.js`). Encrypted columns use AES-256-GCM with a key
derived from `DATA_KEY`. A sweep every 10 minutes removes expired sessions, links and unsaved sheets.

## Payments
`src/payments/` holds a small provider interface. `razorpay.js` creates single-use, fixed-amount UPI QR
codes and verifies `qr_code.credited` webhooks (HMAC-SHA256 of the raw body). The QR image is fetched by
the server and served from our own origin. `mock.js` is for development and is refused in production.
The statement descriptor is configured in the gateway's dashboard; `BILLING_DESCRIPTOR` is only the text
shown to the user and must match it.

## API
| Method | Path | |
|---|---|---|
| GET | `/api/public` | Titles, one-liners, hero preview, price, descriptor, support numbers |
| GET | `/api/session` | `{ adult, denied, signedIn }` |
| POST | `/api/age` | `{ day, month, year }` |
| POST | `/api/auth/request` · `/api/auth/verify` · `/api/auth/signout` | Magic link |
| GET | `/api/overview` | State of the five tests |
| POST | `/api/tests/:n/purchase` | Start or resume an attempt; returns the payment order if one is needed |
| GET | `/api/orders/:id` · `/api/orders/:id/qr` | Payment status (reconciles with the gateway) and QR image |
| GET | `/api/tests/:n` | Intro, questions and saved answers of the attempt in progress |
| PUT | `/api/tests/:n/answers/:q` | `{ label }`; the last answer writes the sheet |
| GET | `/api/tests/:n/sheets` | Sheets for that test |
| POST / DELETE | `/api/sheets/:id/save` · `/api/sheets/:id` | Save privately / delete |
| DELETE | `/api/account` | `{ confirm: "delete-everything" }` |
| POST | `/api/webhooks/razorpay` | Gateway webhook |

State-changing calls must carry `X-Requested-With: notebook` (CSRF protection; no CORS is granted).
