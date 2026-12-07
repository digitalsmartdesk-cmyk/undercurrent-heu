# Undercurrent — Claude Code handoff

**Read in this order:** this file, then `docs/PRODUCT_SPEC.md`, `docs/DECISIONS.md`, `docs/DESIGN.md`, `docs/SITEMAP.md`, `docs/BACKLOG.md`.

Undercurrent is a private, pay-per-test web product for adults: a self-reflection about the person's inner relationship to their own sexual self. Introspective only; nothing explicit anywhere.

## The model in one paragraph
Five tests, each **₹99, 20 questions, 4 options each**, bought one at a time, strictly in order. Test 1 is complete on its own and is the only thing the home page sells. Tests 2–5 are **never listed, previewed, counted or mapped**; each is revealed only after the previous one is finished, by a single quiet line under the reading. No scores, no labels, no advice, no comparison to others. Each test can be **retaken once, after 14 days**, producing a comparison sheet on the second attempt.

## What is in this bundle
| Path | What it is |
|---|---|
| `demo/index.html` | The **approved visual and UX target**, one self-contained file. Open in a browser. |
| `demo/src/` | The same demo split into `style.css`, `logic.js`, `tests.js`; `python3 demo/build.py` rebuilds `index.html`. |
| `assets/undercurrent-logo.png` | The owner-supplied logo (source file). The demo embeds a transparent version of it. |
| `data/tests.json` | **The real content:** 5 tests, 100 questions, 400 options with their implication lines, intro paragraphs and quiet lines (tests 1–4). Includes 9 owner-approved wording changes. |
| `docs/PRODUCT_SPEC.md` | Product rules. Non-negotiable. |
| `docs/DECISIONS.md` | Decisions taken, and what is still open. |
| `docs/DESIGN.md` | Design system and screens. |
| `docs/SITEMAP.md` | Screens and flow, and what is deliberately hidden. |
| `docs/BACKLOG.md` | What the demo fakes and what a real build needs. |

## Ground rules
1. **Match the demo's look and flow**, but it is a prototype: recreate it in your stack; do not copy its internals.
2. **Never reveal the arc.** Home, list and account must show nothing about tests the person does not yet own or has not just unlocked.
3. **Do not edit or invent test content.** Questions, options, implications, intros and quiet lines come from `data/tests.json` verbatim.
4. **Ask the owner when ambiguous**, especially about the open items in `docs/DECISIONS.md`.

## Quick start
```
open demo/index.html            # or: python3 -m http.server -d demo
python3 demo/build.py           # rebuild after editing demo/src/*
```
