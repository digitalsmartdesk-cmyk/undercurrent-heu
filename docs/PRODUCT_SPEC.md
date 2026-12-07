# Product spec — Undercurrent

Source: the owner's brief (see `reference/original-prototype/chat1.md`) and later instructions in this project.

## What it is
A private, single-purpose self-reflection product for adults about a person's own relationship to their sexual self:
ease or unease with it, desire as an inner experience, closeness and vulnerability, silence and shame, self-acceptance.
It is introspective and emotional, **not physical**. There is no explicit material anywhere, and the design must never imply otherwise.

## The five tests (strict order)
1. The Part You Rarely Discuss
2. The Shape of Wanting
3. What Closeness Asks
4. What Is Never Spoken (the most careful one; touches silence and shame)
5. At Ease With Yourself

Each test: **20 questions, 4 options each** (demo: 4 sample questions). Exact intro copy per test is in `data/tests.json`.

## Commercial model
- **₹99 per test**, paid individually. **No bundle, package, subscription or discount.** No pricing table, tier comparison or "save with the full set".
- **Strict sequence:** test N+1 cannot be purchased until test N is complete.
- Payment: **UPI QR** (scan, pay, confirm). Payment screen must state plainly that the billing descriptor is discreet and does not name the product.
- Locked tests are visible but unavailable: title and a lock only (no descriptions revealed in the app list).

## Flow
Home (hero) → age gate → register (magic link) → test list → buy test 1 (UPI) → test intro → questions → choice sheet → list (test 2 purchasable, 3–5 locked) → account → support.

## Screens and rules
- **Home / hero:** must explain what the product is before anything else, with a real preview of the experience; plain, adult, non-titillating language; prominent "private" and "adults only".
- **Age gate:** full screen, before any product content, **date-of-birth entry (not a tick box)**. Failing it shows a plain, kind message and nothing else.
- **Registration:** email only, magic link. No password, no phone number, no social login, no name. Minimal data collection is shown as a feature.
- **Question screen:** one question at a time, four options. Selecting an option does **not** advance; the user must press Continue (so they can change their answer). Calm, generous whitespace, no timer, no countdown, quiet progress only.
- **Choice sheet:** a single woven paragraph in a calm column. Options: save privately, delete. A quiet closing line leads to the next test (none after test 5).
- **Account:** completed tests, re-read sheets, **retake once per test after 14 days**, and a clearly reachable **delete everything** control.
- **Support:** reachable from every screen of the test flow. Warm, plain, no forms, no assessment questions. Lists India resources directly: **Tele-MANAS 14416** (free, 24/7) and **AASRA 9820466726**. Never gated behind further steps.

## Discretion requirements (functional, not cosmetic)
- Neutral browser tab title and favicon (demo uses title "Notebook" and a plain grey square).
- Discreet billing descriptor, stated before payment.
- No marketing email, no re-engagement nudges, no notifications of any kind.
- Visible, immediate way to delete all data.
- No sharing features, no social buttons, no referral mechanics anywhere.

## Explicitly excluded
Explicit/anatomical/suggestive content or imagery; scoring, percentages, type labels, gauges, comparison to other users; bundles, packages, subscriptions, cross-sell; social proof, testimonials, user counts; advice, tips, recommendations, "next steps" language; timers, streaks, gamification, urgency devices.

## Open product decisions for the owner
- Test 4 safeguard: the Mortality prototype routes a flagged option to a crisis screen before the sheet. Undercurrent's brief does not require this, and the demo has only the always-available Support link. Decide whether Test 4 needs an interstitial.
- Final home-page copy (hero, step text, five one-liners) — drafted for the demo, not yet approved.
- Payment provider and billing descriptor wording.
