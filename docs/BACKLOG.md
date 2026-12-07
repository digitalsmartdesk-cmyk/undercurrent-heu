# Backlog — from demo to product

## What the demo fakes (no backend at all)
- State lives in browser memory; a refresh resets everything.
- Magic link is not sent; any valid-looking email is accepted.
- The UPI QR is a generated placeholder; "Mark as paid" just advances.
- Retake after 14 days is a label only.
- The choice sheet is the four "implication" sentences joined after a fixed lead-in.
- Only 4 sample questions per test; intros say "Four sample questions in this demo".

## Fixed in the demo already (do not regress)
- Age gate rejects 2-digit years and impossible dates; requires 4-digit year, not in the future; under-18 gets a plain terminal screen.
- Deleting a sheet no longer leaves a dead "Re-read" link.
- Selecting an answer does not auto-advance.

## To build for real (suggested order)
1. **Content:** obtain the 20 questions per test (Vertical 17) from the owner; load into a data file/table; keep the option→implication mapping.
2. **Sheet generation:** replace the join with a proper "one flowing narrative paragraph" per the owner's doc. Decide rule-based templating vs. model-written; if a model is used, it must not add advice, scores, labels or comparisons.
3. **Auth:** email magic link only; no password, name or phone. Short-lived single-use token.
4. **Age gate:** collect DOB client-side, store only a boolean "verified adult" (and ideally not the DOB). Enforce on the server before any product content is served.
5. **Entitlements and sequence:** server-side. A purchase row per user per test; test N+1 purchasable only when test N is `completed`. Never trust the client.
6. **Payments:** UPI via a gateway (confirm webhook before unlocking; reconcile pending payments). Neutral statement descriptor. Idempotent handling of repeats.
7. **Progress:** persist answers so a user can resume; a paid-but-unfinished test must stay paid (the demo loses this).
8. **Retake:** one retake per test, available 14 days after completion; enforce on server.
9. **Sheets:** store only if the user chose "Save privately"; encrypt at rest; "Delete" is a hard delete.
10. **Delete everything:** immediate, permanent, covers account, sheets, answers and sessions; confirm screen as in the demo.
11. **Support:** always one tap away on every flow screen; numbers are static content, never gated.
12. **Discretion:** neutral tab title/favicon on every page; no analytics or trackers that identify the product; no marketing email; no notifications; no share buttons; consider `noindex` and a minimal privacy-respecting server log policy.
13. **Test 4 safeguard:** owner decision pending (see PRODUCT_SPEC).
14. **Compliance:** have the owner's advisers review consent, data handling and the sensitive nature of the data (India DPDP Act and payment-provider rules). This bundle is not legal advice.
15. **Quality:** automated tests for sequence lock, age gate, delete-all and payment webhook; accessibility audit; mobile pass.
