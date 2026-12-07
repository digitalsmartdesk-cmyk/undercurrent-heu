Read README.md, then docs/PRODUCT_SPEC.md, docs/DECISIONS.md, docs/ARCHITECTURE.md and docs/BUILD_NOTES.md before changing anything.
The look and flow follow handoff/demo/index.html. Product rules in docs/PRODUCT_SPEC.md are non-negotiable, and are enforced in src/service.js, never only in the browser.
Never reveal tests the person has not unlocked: not on any screen and not in any API response (404, no title, no hint).
Never invent, edit or paraphrase test content: it lives in content/tests.json, verbatim from the owner.
Open items in docs/DECISIONS.md need the owner; ask rather than guess.
Keep the app free of third-party requests (fonts, analytics, CDNs) and of runtime dependencies unless there is a strong reason.
Keep public/preview-api.js (the GitHub Pages preview) in step with src/service.js.
Run `npm test` after changes.
