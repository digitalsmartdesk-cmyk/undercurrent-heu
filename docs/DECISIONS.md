# Decisions

## Resolved (owner)
| Decision | Outcome |
|---|---|
| Scope of demo | All five tests with the real 20 questions each (100 questions); home sells only the first test; sequential reveal. |
| Reading shown after a test | Built from **rule-based templating**: deterministic joins of the person's approved implication lines, no model-written text. The demo's four-paragraph join (tagged "Demo weave") is a first cut; production templates still need designing and owner review. |
| Retake comparison | Two classes only: same option = **Unchanged**, different option = **Shifted**. No depth ranking, no "Deeper". |
| Voice rewrites | 9 implication lines were rewritten to remove comparison to others; **approved and already applied** in `data/tests.json` and the demo. |
| Option labels that compare (6, e.g. "Knowing It Is Ordinary") | Keep as written. |
| Test 2 intro sentence "Variation here is ordinary and human." | Leave unchanged. |
| In-test progress bar | Keep the quiet 20-segment bar (position within one test only; reveals nothing about other tests). |
| Deleted readings | The test stays complete and the next test stays unlocked; no retake or comparison is offered for a deleted reading. |
| Option-length spread (24 questions, max 13 characters) | Accepted as is. Optionally add an automated length check for future content changes. |
| Home-page copy | Approved as in the demo. |
| Test 4 safeguard | No mandatory crisis interstitial; persistent support link everywhere; support-pointing lines are already in the content. |
| Hosting (interim) | `undercurrent-heu.quizykoo.online`, temporary; the owner will migrate later. Because it sits on another of the owner's brand domains, keep it out of search indexing and keep sender name, billing descriptor and analytics free of any link to that brand. |
| Logo and palette | Owner-supplied logo adopted (wine, terracotta, cream). The demo's palette was recoloured to match, replacing the earlier dusk-blue scheme and its no-red/pink/purple rule. The logo's figure is the one figurative image; the product spec's "no imagery of people or bodies" applies to the interface and its illustrations, and the owner has accepted the logo as an exception. Tab title and favicon stay neutral. |

## Still open (build phase)
1. Payment provider and exact billing descriptor wording.
2. Final production domain and the migration from the interim host.
