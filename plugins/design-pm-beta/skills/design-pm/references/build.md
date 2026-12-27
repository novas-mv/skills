# Build session 🛠️

Your own worktree, branch, DB and port (profile: "Dev environment"). Also read `designer-rules.md`.

1. `git merge origin/main`. If main moved or retired something this build needs, that is the designer's call.
2. Page check before the big build: copy the locked `.design/` entry and PNGs if your worktree lacks them, set
   `url` on your entries only, recreate the mockups' sample data as fixtures, and run design-harness
   `check/run.mjs`. Show the designer the first report. No locked design for this work: skip the page check
   and say so in the report.
3. Build with the real design system; mockup inline CSS is scaffolding. A design gap: stop and ask with a picture.
4. **Scoped tests only; never the full suite.**
   `python3 <skill>/scripts/test_scope.py --config .claude/design-pm.test-scope.json --repo .` and run exactly
   what it prints. On a failure, rerun only that file. Copy changed: `git grep "<old copy>" -- test`, add the
   hits and update them. No test maps to a functional file: write one. (New config: `profiles/`.)
5. Before you report, all pass: `run.mjs`, Design Slop Cop on each built route, the source gate (hallmark,
   where it exists), and a craft critique by a fresh subagent against `os-ds-principles`.
6. Report to the hub, set `⚠️ 🛠️ <name> · awaiting verification`, and wait. Push only when the hub
   forwards the designer's MR approval; then follow `ship.md`, Opener. The report: branch,
   worktree, commit · how to run · page check report path · test-scope output, results and high-risk files ·
   click-through list of every flow · known gaps and deliberate deviations.
