# What the owner still needs to supply or decide

The build runs end to end, but these items are the owner's call. Where a default was needed to build,
it is listed with the setting that changes it.

## Blocking launch
1. **The 20 questions per test (Vertical 17).** Only the 4 sample questions per test from the handoff are
   in `content/tests.json`. Add the full set in the same shape (question text, four options a–d, and an
   "implication" sentence per option). The production server refuses to start until every test has 20.
   Do not use the Vertical 18 "Mortality & Time" file.
2. **Payment provider and account.** Built against Razorpay UPI QR codes (`PAYMENT_PROVIDER=razorpay`).
   If another gateway is chosen, add an adapter in `src/payments/` with the same interface.
3. **Billing descriptor wording.** Default shown to users: `NOTEBOOK` (`BILLING_DESCRIPTOR`). It must
   match what the gateway actually prints on statements.
4. **Email sender.** Built against Resend (`MAIL_PROVIDER=resend`), sender name "Notebook". Needs a
   sending domain that does not name the product.
5. **Legal review.** Consent wording, data handling and retention (India DPDP Act, payment-provider rules),
   including whether anonymised payment records may be kept after "delete everything" (they are now).

## Decisions taken provisionally (easy to change)
| Question | Default now | Change with |
|---|---|---|
| Is the one retake free or ₹99? | Free | `RETAKE_PRICE_PAISE` |
| How long is an unsaved sheet kept? | 24 hours, and the sheet screen says so | `UNSAVED_SHEET_TTL_HOURS` |
| After a retake, which sheet shows? | Both, with a "First time / Retake" switch | `public/app.js` |
| How long does a sign-in last? | 7 days | `SESSION_DAYS` |
| Sheet writing | Rule-based: the demo's lead-in followed by the implication sentences in order, no repeats. No model is used, so nothing outside the owner's sentences can appear. | `src/sheet.js` |

## Still open from the handoff
- **Test 4 safeguard.** No interstitial was added; the Support link is on every screen. Decide whether
  Test 4 needs one (the Mortality prototype routes a flagged option to a support screen before the sheet).
- **Home-page copy.** Hero, step text and the five one-liners (`content/home.json`, `public/app.js`) were
  drafted for the demo and are unapproved. Two lines were added for the real build: "We keep only a coded
  form of your email, never the address itself" (privacy band) and the short notes on the age gate,
  email, payment and sheet screens.
