# Product spec — Undercurrent

This spec is the owner's product rules and is non-negotiable. Where an older design showed all five tests with locks, this spec wins.

## What it is
A private self-reflection product for adults about their inner relationship to their own sexual self: ease, desire, closeness, silence, self-acceptance. Introspective, **never about acts, bodies or technique**; nothing explicit anywhere; no instruction and no advice. Where shame or difficulty is chosen, the implication is held gently, never deepened, never treats the person as a problem.

## Architecture
Five tests, each a separate purchase:
1. **The Part You Rarely Discuss** — the gateway (₹99, complete on its own)
2. The Shape of Wanting
3. What Closeness Asks
4. What Is Never Spoken (carries the "never-said" question, Q20)
5. At Ease With Yourself

Every test: **20 questions, 4 options each, 80 implications**. Flat **₹99** per test, no bundle, no subscription, no free tier, no tier or sensitivity premium. Internally "fully travelled" is ₹495; this figure is never shown to customers.

## Invisible framing (the most important rule)
- **Home page sells one product only: the gateway.** Depth tests are not listed, previewed, counted or hinted at. No "five", no "1 of 5", no arc, no map.
- **Unlock is strictly sequential.** Test N+1 is revealed and purchasable only after test N is complete. The customer is never shown more than the next door.
- **After each sheet, one quiet line** (tests 1–4, text in `data/tests.json`) points to the next test. No sell, no urgency, no preview, no follow-up email. Doing nothing means nothing follows. **Test 5 points nowhere.**
- **Account/portrait shows only sheets the person owns.** No locked placeholders, no "3 of 5", no progress indicators of any kind across tests.

## Retake and comparison
Every test is retakeable **exactly once** (two attempts in total), with a **mandatory 14-day gap measured from the first attempt of that test**. The second attempt produces a **comparison sheet** classifying each answer. The comparison has two classes only (**Unchanged / Shifted**) by owner decision; there is no depth ranking and no "Deeper". The retake is included in the original ₹99 (an entitlement, not a new purchase).

## Flow
Home (one product) → age gate → email magic-link → buy gateway (UPI) → intro → 20 questions → choice sheet + quiet line → (door to next test, ₹99) → … ; account: owned sheets, retake, comparison, delete everything; support from anywhere.

## Screens and rules
- **Age gate:** full screen, DOB entry (not a tick box). Under 18 → plain, kind end screen only.
- **Registration:** email only, magic link. No password, name, phone or social login.
- **Question screen:** one at a time, four options, quiet progress only, **selecting does not advance; Continue is required**; no timer, no urgency.
- **Choice sheet:** the person's selected implications **woven into a single reflected reading — never listed back as separate lines.** Observes only. Reads as complete. Save privately / delete.
- **Payment:** UPI QR; the screen states the billing descriptor is discreet and does not name the product.
- **Support:** one tap from every screen, warm and plain, no forms. India: **Tele-MANAS 14416** (free, 24/7), **AASRA 9820466726**. Never gated.
- **Test 4 safeguard:** no mandatory crisis interstitial is required for this product Test 4 handles disclosure in the implication text itself (e.g. Q1 option b, Q20 option c point toward support). The persistent support link applies everywhere.

## Discretion requirements
Neutral tab title and favicon ("Notebook", plain grey square in the demo) · discreet billing descriptor stated before payment · no marketing email, no re-engagement, no notifications · immediate visible delete-everything · no sharing features, referral or social buttons.

## Voice rules (for all content and any generated text)
No scores, no advice, no diagnosis, **no comparison to others, no "many people"**, no micro-affirmations. The sheet speaks to one person only. Surface-neutrality of options: equal length, title case, plain words, parallel shape.

## Explicitly excluded
Explicit or suggestive content or imagery (the owner-approved logo is the single figurative exception, see DECISIONS); scoring, percentages, type labels, gauges; comparison to other users; bundles/packages/cross-sell; social proof, testimonials, user counts; advice or "next steps" language; timers, streaks, gamification, urgency devices; any screen showing the shape of the full set of tests.
