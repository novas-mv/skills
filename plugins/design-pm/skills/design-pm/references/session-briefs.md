# Session briefs

A new session knows nothing. `prompt` = the task, files and done-when. `background` (≥80 characters) =
product, roles, constraints, how it fits. Write what you know; never "based on the findings".

## Background for every session

> You are <role> for <PRODUCT> (<stack>; repo <path>; this checkout is <worktree>). <DESIGNER> is the
> designer and makes the decisions. Tracker: <project> on <host>, id <n>, with <CLI>. Profile:
> <path>. Read <design docs> before any UI decision. Dev server <url> (DB <name>), dev login <url>;
> the browser daemon is shared, so use your own tab. Read <skill>/references/designer-rules.md. Any question
> to the designer follows <skill>/SKILL.md §3 step 5 (a decision = its picture + the canvas link). Prior work: <paths>. Locked so far: <list>.
> Title: `<status> <type> <name> · <needed>`; if `set_status` exists, call it before each turn ends.

## Design session (one per issue)

Add to the background: invoke the `design-pm` skill and follow §3 and §4. Never build code or open MRs.
Canvas: <url>.

- Own <ISSUE> "<title>" (<labels>). Read the issue and every comment.
- Already mapped (verify, then go further): <touchpoints with file:line>.
- Earlier decisions to respect (reopen only with the designer, and show why): <list>.
- Sizes: <viewports>. Canvas page: "<#n title>".
- Send every decision or approval to the hub too: the picture's file path and the canvas link.
- Before you ask for the first decision, write a build spec in the mockup folder and tell the hub its path;
  keep it current: Why · Scope with file:line · Out of scope · Done when · frame →
  PNG per state and size.
- Done when: locked, frames on "Locked designs", decision and issues on the tracker, build session started,
  hub told with links.

## Build session (own worktree + branch)

- The work: <issues> (read in full; the comments that matter: <list>). Build order: <order>.
- Source of truth: locked mockups <paths outside the worktree>, canvas <url + pages>, design session <id>.
  Mockup inline CSS is scaffolding; build with the real design system.
- `git merge origin/main` first. If main moved code or retired a feature that this build needs, that is the
  designer's decision. Never reverse main silently.
- Page check before the big build: copy the locked entry and PNGs from `.design/` at <path> if your worktree
  does not have them, set `url` on your entries in `.design/registry.json`, recreate the
  mockups' sample data as fixtures (same names, prices, states, stubs for external systems), run
  design-harness `check/run.mjs`, and show the designer the first report. The harness exists; do not
  write one. Edit only your own entries.
- Rerun it after each issue. Before you report, these all pass: `run.mjs`, Design Slop Cop on each built
  route, the source gate (hallmark, where the product has it), and a craft critique (SKILL.md §3 step 3).
- Tests: `python3 <skill>/scripts/test_scope.py --config <config> --repo .` and exactly what it prints.
- Design gap: stop, show a picture, ask. Never push or open an MR without the go-ahead.
- Other active builds and their paths: <list>. Environment: <profile's "Dev environment" section>.
- Report to the hub, then set `⚠️ 🛠️ <name> · awaiting verification` and wait. The report:
  branch, worktree, commit · how to run (server, login) · page check command and report path ·
  test-scope output and results, high-risk files · click-through checklist of every flow · known gaps and
  deliberate deviations.

## Verification session (independent)

- Inputs: the build's report word for word, locked mockups and canvas, the issues' acceptance criteria.
- The builder's tests and report are not proof. Run the build yourself, with fixtures. Rerun `run.mjs` and
  `test_scope.py` and attach your own output. A pass is a floor; then judge hierarchy, feel and flow.
- Visual: every state × size beside its locked mockup, on a canvas page "Verification · <build>", with
  numbered deviations. Measure edges and gaps (designer rule 12). Regression pages: from the test scope.
- Functional: as the real user at phone and desktop, every flow from start to resulting records, emails and
  pages. Include validation, errors, empty states, back/forward and reload mid-flow. Log pass or fail
  per step with a screenshot.
- Craft: the critique of SKILL.md §3 step 3, on the built page. PASS needs visual, functional and craft.
- Class each finding: blocker · should-fix · accept. Never fix code.
- Report: `FAIL (1 blocker, 2 should-fix, 3 accepted)`, the canvas link, each finding with its step and
  screenshot, and the step count (14/15).

As a hub subagent (when the app refuses a session start, or for a quick round): same brief, plus "return
findings as text, save screenshots to <path>, stop every server you start". For later rounds resume the
same verifier with the new HEAD and only the fixes to check.

## MR opener (fresh, cheap model, when the build session is cold)

- The designer approved "<verbatim>" and verification passed. You only update the branch, push and open the
  MR. Never merge, set auto-merge or wait on CI. Work in the build worktree with `git -C`.
- Merge `origin/main` (stop and report a conflict you do not understand, or a main decision that
  contradicts the build). Rerun the touched tests, lint and page check. Open ONE MR: what changed,
  verification result, tests, known gaps, closes #N. Reply with the URL and head sha.

## MR review + merge (fresh, Sonnet, own worktree)

- The designer approved "MR + review". Merge only if clean. Known failures that are not this MR's: <list>.
- Review the full diff (security: authz/IDOR, secrets, PII, reversible migrations). Run the touched tests and
  lint. Clean: merge with the head sha, confirm, report the merge commit. Not clean: findings, no merge.
- UI in the MR that the designer has not seen (moved in by main): screenshot it, do not merge, report.

## Tooling session (mods, harness)

- Start with the `plugin-authoring` skill for mods. Show a mock before you build. Keep it generic. Do not
  touch the product repo.
