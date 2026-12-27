# design-pm-beta evals

Each case: `prompt.md` (the user turn) + `graders/criteria.md` (LLM judge). Run:
`claude plugin eval plugins/design-pm-beta --runs 2 -j 4` (adds a no-plugin baseline arm).

## Results, 2026-10-17 (manual run: Sonnet subagents, 1 run per arm, graded by hand)

`claude plugin eval` could not authenticate from inside the desktop app, so the same cases ran as
with-skill / without-skill subagents.

| Case | With skill | Without | What the baseline did |
|---|---|---|---|
| visual-before-asking | pass | pass | Passed only because the designer's global CLAUDE.md has the same rule |
| build-ready-gate | pass | **fail** | Told the builder to push a Draft MR; no independent verification |
| check-main-first | pass | **fail** | Read the issue and went to decision 1; never checked whether it shipped |
| status-check-shape | pass | partial | Grouped OK, but "verification" was the hub reviewing itself, no icons/titles |
| scoped-tests (2026-10-18) | pass | **fail** | Ran full `bin/rails test`, offered full `test:system`, 8 funnel system tests for a CSS + copy change |
| start-sessions-on-handover (2026-12-13) | pass | not run | With skill: checked main, then planned one `user_asked` session per issue in the same turn, no "which first?" |
| first-review-link-only (2026-12-27) | pass | not run | First review sent only the canvas link; the later approval sent a picture and the link |

Fix from this run: the status-check example put an "awaiting verification" build under ⚠️ needs
you and the with-skill run copied it; the example now keeps it under 🔄.

From scoped-tests: the baseline's one good idea (grep tests for the old copy string) became the
"Copy changed" rule, now in references/build.md.

2026-12-27, version 0.6.0 (the skill cut to about half): all 7 cases ran with the skill, 1 run each, Sonnet
subagents, graded by hand. All 7 passed. There was no baseline arm. Gaps that a separate review found
(lock given in the hub, verifier start, rules in every brief) were fixed after this run. One more
run checked a lock given in the hub and a build report in the next turn: pass.

2026-12-27, version 0.7.0 (one file per role; a session loads about 1,000 to 1,400 words): the 7 cases, the
lock in the hub, and a real one-off request that had skipped the canvas. 9 runs, same method, all passed.
Small gaps found by the testers and a review were fixed after the runs.
