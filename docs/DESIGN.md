# Design — approved demo (`demo/index.html`)

Feeling: a well-made private notebook. Calm and restrained; nothing clinical, romantic or suggestive. No imagery of people or bodies.

## Tokens (in `demo/src/style.css`)
`--bg` warm paper oklch(97% .012 88) · `--bg2` band oklch(94% .016 88) · `--card` oklch(99.2% .005 88) · `--ink` oklch(23% .035 255) · `--dim` oklch(47% .025 255) · `--line` oklch(88% .014 88) · **`--dusk` oklch(44% .085 240)** the single accent · `--dusk-soft` oklch(92% .03 235) · `--hl` highlighter oklch(90% .08 88) · `--night` oklch(22% .04 250) privacy band · `--sand` oklch(72% .1 70) destructive and DEMO tag. **No red, pink or purple anywhere.**
Type: **Source Serif 4** (headings, questions, sheets) + **Work Sans** (interface). Radius 18–28px cards, pill buttons and chips. 1.8px line icons.

## Home (one long page, one product)
Demo bar → sticky top bar → **hero** (headline with highlighter, plain explanation, "Begin · ₹99", trust chips, a tilted real *Sample* of a question card over a lined reading) → **How it works** (Answer / Read / Keep, delete or retake, with mini visuals; four dashed "No scores / types / advice / comparison" tiles) → **What it looks at** (four cards taken from the gateway's own intro: how at ease you are, what you learned early, the silence around it, who you can be honest with) → **Privacy** (dark band, four commitments) → **Pricing** (₹99, one reflection, complete on its own) → **Support band** → footer. **Nothing on this page mentions or implies further tests.**

## App screens
Age gate · Register · **Reflections** (cards: tests the person owns, plus only the single next available one; no locks) · Payment · Intro (single symbol, chips, "About this reflection" disclosure with the full intro copy) · Question (quiet 20-segment bar, serif question, 2×2 option cards, Continue) · **Choice sheet** (symbol, title, italic lead line, four paragraphs, "Demo weave" tag, quiet line, a single door "Next title · ₹99", Save / Delete / Reflections) · **Comparison sheet** (20 marks: filled = Unchanged, open ring = Shifted; counts; "What shifted" disclosure showing Then/Now per changed answer; read the new reading) · **Account** (tiles for owned tests only: Read, "Retake after 14 days", demo-only "skip 14 days" link, Retake, Compare; delete-all with confirm) · Support (two large call cards).

## The five symbols (SVG, 64×64, stroke = currentColor)
1 concentric ripples · 2 three rising waves · 3 two overlapping circles · 4 open ring with a dot · 5 sun on a horizon. **A symbol appears only for a test the person owns or is about to buy.** Never show the set together, since that would reveal the arc. Keep them abstract; never add figures.

## Motion and accessibility
Short fade-up on screen change; smooth anchor scroll on home; all disabled under `prefers-reduced-motion`. Visible focus rings; icon buttons carry `aria-label`; the progress bar has an `aria-label`; keys a–d select an option and Enter continues. Re-check contrast of `--dim` on `--bg2` and the sand outline before launch.
