# Design — approved demo (`demo/index.html`)

Feeling: a well-made private notebook. Calm and restrained; nothing clinical or suggestive. Palette and logo follow the owner-supplied Undercurrent logo (`assets/undercurrent-logo.png`). The interface itself uses abstract symbols only; the one figurative image is the logo.

## Tokens (in `demo/src/style.css`), taken from the logo
`--bg` cream #FEF7F1 · `--bg2` band #F8ECE3 · `--card` #FFFCF9 · `--ink` warm near-black #2A1820 · `--dim` #6D5A62 · `--line` #EBDCD3 · **`--accent` wine #5A1330** (buttons, selected states; hover `--accent-hover` #420A22; tint `--accent-soft` #F4DDD8) · `--hl` highlighter peach #FBD9A8 · `--night` deep wine-black #2B0A19 for the privacy band and demo bar (`--on-night` #FBEEE6, `--dim-night` #CDB3B6) · **`--warn` terracotta #BB4D3B** for destructive actions and the DEMO tag. Wordmark colour #480820. Earlier versions used a dusk-blue palette; it is retired.
Type: **Source Serif 4** (headings, questions, sheets) + **Work Sans** (interface). Radius 18–28px cards, pill buttons and chips. 1.8px line icons.

## Home (one long page, one product)
Demo bar → sticky top bar → **hero** (headline with highlighter, plain explanation, "Begin · ₹99", trust chips, a tilted real *Sample* of a question card over a lined reading) → **How it works** (Answer / Read / Keep, delete or retake, with mini visuals; four dashed "No scores / types / advice / comparison" tiles) → **What it looks at** (four cards taken from the gateway's own intro: how at ease you are, what you learned early, the silence around it, who you can be honest with) → **Privacy** (dark band, four commitments) → **Pricing** (₹99, one reflection, complete on its own) → **Support band** → footer. **Nothing on this page mentions or implies further tests.**

## Logo
Owner-supplied artwork (`assets/undercurrent-logo.png`): a circular mark (profile figure, flowing hair, warm glow), the serif wordmark "Undercurrent", the tagline "What runs beneath, held in private" and an "For adults only" badge. In the demo it is embedded with a transparent background: the full lock-up at the top of the home hero, and the circular mark with a text wordmark in the top bar and app header (`demo/src/logo.js`). The browser tab and favicon stay neutral ("Notebook", plain grey square); the logo is never used there.

## App screens
Age gate · Register · **Reflections** (cards: tests the person owns, plus only the single next available one; no locks) · Payment · Intro (single symbol, chips, "About this reflection" disclosure with the full intro copy) · Question (quiet 20-segment bar, serif question, 2×2 option cards, Continue) · **Choice sheet** (symbol, title, italic lead line, four paragraphs, "Demo weave" tag, quiet line, a single door "Next title · ₹99", Save / Delete / Reflections) · **Comparison sheet** (20 marks: filled = Unchanged, open ring = Shifted; counts; "What shifted" disclosure showing Then/Now per changed answer; read the new reading) · **Account** (tiles for owned tests only: Read, "Retake after 14 days", demo-only "skip 14 days" link, Retake, Compare; delete-all with confirm) · Support (two large call cards).

## The five symbols (SVG, 64×64, stroke = currentColor)
1 concentric ripples · 2 three rising waves · 3 two overlapping circles · 4 open ring with a dot · 5 sun on a horizon. **A symbol appears only for a test the person owns or is about to buy.** Never show the set together, since that would reveal the arc. Keep them abstract; never add figures.

## Motion and accessibility
Short fade-up on screen change; smooth anchor scroll on home; all disabled under `prefers-reduced-motion`. Visible focus rings; icon buttons carry `aria-label`; the progress bar has an `aria-label`; keys a–d select an option and Enter continues. Re-check contrast of `--dim` on `--bg2` and the sand outline before launch.
