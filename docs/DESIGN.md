# Design — approved demo (`demo/index.html`)

Feeling: a well-made private notebook. Calm, restrained, nothing clinical, romantic or suggestive. No imagery of people or bodies.

## Tokens (also in `demo/src/style.css`)
| Token | Value | Use |
|---|---|---|
| `--bg` | oklch(97% .012 88) | warm paper page background |
| `--bg2` | oklch(94% .016 88) | alternate section band |
| `--card` | oklch(99.2% .005 88) | cards, inputs |
| `--ink` | oklch(23% .035 255) | text |
| `--dim` | oklch(47% .025 255) | secondary text |
| `--line` | oklch(88% .014 88) | borders |
| `--dusk` | oklch(44% .085 240) | single accent (dusk blue-teal) |
| `--dusk-soft` | oklch(92% .03 235) | accent tint (selected, icon discs) |
| `--hl` | oklch(90% .08 88) | highlighter under "sexual self" |
| `--night` | oklch(22% .04 250) | privacy band, demo bar |
| `--sand` | oklch(72% .1 70) | destructive/delete and DEMO tag (no red, pink or purple anywhere) |

Type: **Source Serif 4** (headings, questions, the choice sheet) and **Work Sans** (interface). Reading comfort over personality.
Radius: 18–28px cards, pill buttons and chips. Icons: 1.8px stroke line icons.

## Home page (long scroll)
Demo bar → sticky top bar → **hero** (headline with highlighter, plain explanation, two CTAs, trust chips, ₹99 line; right side a tilted "Sample" of a question card over a lined reflection sheet) → **How it works** (3 cards: Answer / Read / Keep or delete, with mini-visuals; then four dashed "No scores / No types / No advice / No comparison" tiles) → **The five reflections** (symbol, title, one-liner) → **Privacy** (dark band, 4 commitments) → **Pricing** (large ₹99, five tokens one open four locked) → **Support band** → footer.

## App screens
Age gate (18+ ring, DD/MM/YYYY, auto-advancing fields) · Register (email, three reassurance chips) · Reflections list (cards: done / open with ₹99 / locked dashed) · Payment (symbol, price, QR, two chips, button) · Test intro (five-symbol position row, large symbol, title, chips, "About this reflection" disclosure holding the full intro copy) · Question (progress dots, serif question, 2×2 option cards, Continue) · Choice sheet (symbol, title, prose, italic quiet line, Save / Delete / Reflections) · Account (tile grid with state icons, retake marker, delete-all with confirm) · Support (two large call cards).

## The five symbols (SVG, 64×64 viewBox, stroke = currentColor)
1 concentric ripples · 2 three rising waves · 3 two overlapping circles · 4 open ring with a dot inside · 5 sun resting on a horizon line. They stand for the five tests in order and appear on the home page, list, payment, intro, sheet and account. Keep them abstract; never add figures.

## Motion
Minimal. Screen change = short fade-up (as turning a page). Smooth scroll on home anchors. All animation disabled under `prefers-reduced-motion`.

## Accessibility notes
Visible focus ring; icon-only buttons have `aria-label`; progress dots carry an `aria-label`; a–d keys select options and Enter continues. Re-check contrast of `--dim` on `--bg2` and the sand outline button before launch.
