# Verification gate (independent of the builder)

The designer's rule: builds report back to the hub; the hub then starts "another visual UI
verification against the mockup + a functional UI clickthrough of end-to-end functionality, not code
unit tests." Only after it passes does anyone ask about push/MRs.

## Hub actions on a build's report
1. Set the build's title "⚠️ 🛠️ <name> · awaiting verification".
2. Start a fresh verification session (brief: session-briefs.md → Verification), giving it the
   build's report verbatim, the canvas/mockup locations, and the issues.
3. On its result: pass → ask the designer about push/MRs (per-MR approval; propose the split).
   Fail → forward the blocker list to the build session, quoting it; the build fixes and reports again.

## Verifier method
- Run the build's branch (its worktree or a fresh checkout at the commit) with fixtures.
- Visual: every state × viewport side by side with its locked mockup on a canvas page; numbered
  deviations; classify blocker / should-fix / accept (accept = within low-fi tolerance).
- Functional: real-user click-through end to end, phone + desktop: happy path, every branch the design
  defines (states, empty, error, validation), reload/back mid-flow, the resulting records and pages
  (e.g. booking created, guest reference shown, emails). Log each step pass/fail with a screenshot.
- Scope from the diff (`test-scope.md`): visual tier → regression + conformance + walk the touched
  pages; ux tier → also the touched flows end to end. Regression covers every page only when the
  script says shared files changed. Never run the full suite (CI does, on the MR).
- Rerun `run.mjs` yourself on the build's branch and attach that report. Never reuse the builder's
  report. A pass is a floor, not proof: then judge what code cannot (hierarchy, feel, flow).
- Never treat the builder's tests or harness as proof; never fix code; report evidence.
