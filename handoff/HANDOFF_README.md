# Undercurrent (heuverticals) — Claude Code handoff

**Read this file first, then `docs/PRODUCT_SPEC.md`, `docs/DESIGN.md`, `docs/BACKLOG.md`.**

Undercurrent is a private, pay-per-test self-reflection product for adults (Vertical 17, "The Sexual Self").
Five short written reflections, each ₹99, paid one at a time, strictly in sequence. After each test the user
receives a "choice sheet": one woven paragraph reflecting their selections back. No scores, no types, no advice,
no comparison. Introspective, never explicit.

Intended domain: `heuverticals.growthoriginator.in`.

## What is in this bundle

| Path | What it is |
|---|---|
| `demo/index.html` | The **approved demo**, one self-contained file. Open it in a browser. This is the visual and UX target. |
| `demo/src/` | The same demo split into `style.css`, `logic.js`, `tests.js`. `python3 demo/build.py` rebuilds `index.html`. |
| `demo/CNAME` | Custom domain file (GitHub Pages). Keep it next to `index.html` if the demo is deployed that way. |
| `data/tests.json` | The five tests exactly as written: titles, intro paragraphs, quiet lines, and the 4 sample questions each (with option text and the "implication" sentence used to weave the sheet). |
| `docs/PRODUCT_SPEC.md` | Product rules and non-negotiables (from the owner's brief). |
| `docs/DESIGN.md` | Design system of the approved demo: tokens, type, screens, the five symbols, motion. |
| `docs/BACKLOG.md` | What the demo fakes, known gaps, and what a real build needs. |
| `reference/original-prototype/` | The first prototype (`app.js`, `styles.css`) and the design-chat transcript `chat1.md` that records the owner's intent. Superseded visually by `demo/`, kept for intent and copy. |

Live preview of the approved demo: https://claude.ai/artifact/HsFT9ZzZBPMtEvtgvbsZ3y

## Ground rules for the build

1. **Match the demo's look and flow.** It is a prototype, not production code: recreate it in whatever stack fits, do not copy its internals.
2. **Do not weaken the product rules** in `docs/PRODUCT_SPEC.md` (sequence lock, no bundle, no scoring, discretion requirements, support always reachable).
3. **Copy is the owner's.** Test titles, intro paragraphs and quiet lines in `data/tests.json` are verbatim from the owner. Marketing copy on the home page (hero, step text, the five one-line descriptions) was written for the demo and should be reviewed by the owner.
4. **The demo has 4 sample questions per test; the product has 20.** The 20-question source for this vertical (Vertical 17) is **not** in this bundle. Ask the owner for it before building the real question flow. (A different bundle file, `V18_MortalityTime_Hourglass.docx`, belongs to the separate Vertical 18 "Mortality & Time" product and must not be mixed in.)
5. **If anything is ambiguous, ask the owner before building.**

## Quick start

```
open demo/index.html          # or: python3 -m http.server -d demo
python3 demo/build.py         # rebuild index.html from demo/src
```
