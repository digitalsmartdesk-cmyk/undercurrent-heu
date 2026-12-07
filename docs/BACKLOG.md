# Backlog — from demo to product

## What the demo fakes (no backend)
- State lives in browser memory; refresh resets everything. (Paid-but-unfinished tests do survive within a session.)
- Magic link is not sent; any valid-looking email is accepted.
- The UPI QR is a generated placeholder; "Mark as paid" advances.
- The 14-day retake gap is simulated by a demo-only "skip 14 days" link on the account page.
- The choice sheet is a **stand-in weave**: 20 implications joined into 4 paragraphs with light connectives, tagged "Demo weave".
- Comparison is two-way (Unchanged / Shifted); by owner decision there is no "Deeper".
- A single account, no server-side entitlement checks.

## Already handled in the demo (do not regress)
Age gate rejects 2-digit years and impossible dates · Home/list/account reveal nothing about locked tests (covered by the demo's own test script approach: assert no depth titles appear before unlock) · only the next test is ever offered · selecting an answer never auto-advances · deleting a reading leaves no dead link · test 5 shows no quiet line and no door.

## To build (suggested order)
1. **Content pipeline:** load `data/tests.json` into the datastore; keep option → implication mapping and quiet lines. Apply voice rewrites only after owner approval.
2. **Weaving engine (decided: rule-based templating, no model-written text):** design deterministic templates that join the person's 20 approved implications into one reflected reading (grouping, connectives, openings), better than the demo's four-paragraph join. Review samples across varied answer patterns with the owner. Everything shown stays within the approved implication text.
3. **Auth:** email magic link only; single-use short-lived token; no password, name, phone.
4. **Age gate:** DOB entry; store only a verified-adult boolean (ideally not the DOB); enforce server-side before serving any product content.
5. **Entitlements and sequence (server-side):** per-test payment records; test N+1 purchasable only when test N is complete; never trust the client; a paid-but-unfinished test stays paid.
6. **Payments:** UPI via a gateway with webhook confirmation before unlocking; reconcile pending payments; idempotent; neutral statement descriptor.
7. **Retake:** one retake per test, available 14 days after the first attempt of that test, enforced server-side; included in the original ₹99.
8. **Comparison sheet:** Unchanged / Shifted only (owner decision). No depth ranking.
9. **Reading storage:** keep only what the person chose to save; encrypt at rest; "Delete" is a hard delete; define behaviour for retake after deletion (open item).
10. **Delete everything:** immediate, permanent; covers account, answers, readings, sessions.
10b. **Deleted readings (decided):** the test stays complete and the next test stays unlocked; no retake or comparison for a deleted reading.
11. **Support:** one tap from every screen; static content, never gated.
12. **Discretion:** neutral title/favicon on every page, no identifying analytics or trackers, no marketing email, no notifications, no share buttons, consider `noindex`, minimal server logging.
13. **Compliance:** owner's advisers to review consent, sensitive-data handling and payment-provider rules (India DPDP Act among others). This bundle is not legal advice.
14. **Quality:** automated tests for the unlock sequence, the "nothing revealed ahead" rule on every screen, age gate, retake window, delete-all and the payment webhook; accessibility audit; mobile pass.
