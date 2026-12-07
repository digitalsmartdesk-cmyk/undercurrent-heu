# Build notes: choices made in the build, and what still needs the owner

The owner's decisions are in [`DECISIONS.md`](DECISIONS.md). This file lists what the build had to
choose where the handoff is silent, so the owner can confirm or change each one.

## Still open (from DECISIONS.md)
1. **Payment provider and billing descriptor.** Built against Razorpay UPI QR codes
   (`PAYMENT_PROVIDER=razorpay`); another gateway needs an adapter in `src/payments/`. The descriptor
   shown to users is `NOTEBOOK` (`BILLING_DESCRIPTOR`) and must match what the gateway prints.
2. **Final domain and migration** from the interim host `undercurrent-heu.quizykoo.online`. Set
   `BASE_URL` to the new domain; the sign-in link in emails uses it.

## Choices made in the build (please confirm)
| Question | What the build does | Change with |
|---|---|---|
| Unsaved readings | Kept for 24 hours, then removed with their answers (BACKLOG 9: "keep only what the person chose to save"). Because a deleted reading has no retake (owner decision), an unsaved reading loses its retake too. The reading screen says so. | `UNSAVED_SHEET_TTL_HOURS` |
| Answers after a test | Kept encrypted while the reading is kept, because the retake comparison needs them; removed with the reading. | `src/service.js` |
| "14 days from the first attempt" | Counted from when the first attempt was **completed**. | `src/service.js` |
| Delete on a retaken test | Deletes both readings (first and second) and their answers, as in the demo. | `src/service.js` |
| Retake reading | Saved if the first reading was saved. | `src/service.js` |
| The "Demo weave" tag | The production reading uses the demo's four-paragraph join (the decided first cut). The tag shows only in development and the preview, as "Weave: first cut". Production templates still need designing and owner review (BACKLOG 2). | `src/sheet.js` |
| Sign-in length | 7 days. | `SESSION_DAYS` |
| Email sender | Resend, sender name "Notebook". Use a sending domain with no link to the interim host's brand. | `MAIL_PROVIDER`, `MAIL_FROM` |
| After "delete everything" | Payment rows keep only the gateway reference and amount, with no link to the person (for refunds of late payments). For legal review. | `src/service.js` |
| Logo files | The two transparent images the demo embeds (`handoff/demo/src/logo.js`) are served as files, `public/logo-mark.webp` (13 KB) and `public/logo-full.webp` (86 KB), because the CSP allows no inline data beyond images and a 130 KB script is heavier than the files. The 1.4 MB source PNG is kept in `handoff/assets/` only and never served. Tab title and favicon stay neutral. | `public/app.js` |

## Publishing and the public repository
This repository is public and GitHub Pages serves every file in it. `content/tests.json` and
`handoff/demo/` therefore make all 100 questions, their reading lines and the titles of tests 2–5
downloadable by anyone who looks for them, even though no screen shows them ahead of time. If that
is not acceptable: make the repository private, move the static preview off GitHub Pages, and load the
content on the server from a file outside the repository (`CONTENT_FILE`).

## Legal
Consent wording, sensitive-data handling, retention and payment-provider rules (India DPDP Act among
others) need review by the owner's advisers.
