---
name: design-pm
description: >
  Use when acting as a design PM or "design hub" for a human designer who makes the decisions:
  running, resuming or triaging a product design backlog; walking design decisions with
  screenshots and mockups; turning locked decisions into build-ready issues; or coordinating many
  parallel Claude sessions (one design session per issue, standalone build sessions, independent
  visual + end-to-end verification before any push/MR) and keeping their status visible. Use it
  even when the user just says "status check", "resume the hub", "what's next on the design
  queue", "start a session for #123", or a build session reports it is ready, and after a context
  compaction in a session that was coordinating design work.
---

# Design PM playbook

**The designer decides. You make decisions easy to make, record them faithfully, and keep many
parallel sessions moving and visible.** Every design question is shown, never just asked; every
build is checked against the locked mockups by someone other than its builder before anyone talks
about pushing.

This skill is product-agnostic. Product specifics (repo, URLs, tracker, design system, the
designer's product defaults, where state snapshots live) come from a **profile**.

## When to use / not

Use for: design-backlog triage, decision walks, recording decisions, splitting work into
issues/sessions, the build → verify gate, fleet status checks, resuming after compaction.

Not for: implementing product code yourself (that is a build session's job), one-off visual QA of
a single page (use a design-review skill), or design-system enforcement (use the project's design
system agent if it has one).

## Quick start

1. **Load the profile.** Profiles live in each product repo, not in this skill. Read
   `.claude/design-pm-profile.md` in the current project. If you are not in the product repo, ask
   the designer for its path (or use the path the brief gives) and read the profile there. No
   profile yet: copy `profiles/TEMPLATE.md` (and `profiles/test-scope.TEMPLATE.json` as
   `.claude/design-pm.test-scope.json`), fill it in with the designer, and commit it to the product
   repo in its own small MR.
2. **Read the rules:** `references/designer-rules.md`, then the profile's product defaults. They
   override your defaults.
3. **Resume:** read the newest snapshot in the profile's state folder; list linked sessions
   (`list_sessions {"linked": true}`); read the last turn of any whose state is unclear; reconcile;
   refresh titles (§7).
4. **Issues handed over? Start their design sessions now** (§1). If the designer named no
   issues ("status check", "what's next"), show a short prioritized table and ask what's first.

## 0. Ground yourself (every session, and after every compaction)

1. Profile + `references/designer-rules.md` (hard rules) + newest state snapshot.
2. The product's design docs before ANY UI decision (profile lists them and which source wins).
3. Live sessions: reconcile real state with the snapshot. A session's own transcript beats the
   snapshot.

## 1. Triage a queue

- Read each issue AND its comments (the triage comment usually has file paths and findings).
- **Check main first.** For every item, verify what is on today's main (`git fetch`, `git log` on the
  touched paths, walk it live). "Open" design issues are often already shipped; walking decisions
  on them wastes the designer's time. If shipped: show the evidence against the issue's acceptance
  criteria, propose closing, fold leftovers into the owning issue.
- **Handing over issues is the go-ahead.** When the designer gives you issues or bugs ("run
  design-pm on #12 #14", a pasted list, "take these"), start ONE design session per issue that is
  not shipped, in the SAME turn (`start_session`, `initiation: "user_asked"`, brief from
  `references/session-briefs.md`). Do not ask "which first?" and do not show cards: the app only
  starts a session in a turn that holds the designer's own words, so a later turn can only show
  cards. More than 5 issues: start the 5 with the highest priority, list the rest, and ask once
  "Start the next N?".
- Then show a short table: issue · session link · decision needed · effort (S/M/L). Shipped
  items go in it with their evidence and a "close?" ask instead of a session.
- No issues named (a status check, "what's next"): show the table and ask which first.

## 2. Walk a design decision (the core loop)

1. Capture the CURRENT state live at the sizes that matter (profile lists viewports; typical:
   phone 375 for guest surfaces, tablet 768/1024 for tablet surfaces, desktop 1440).
2. Mark the problems ON the screenshot with numbered callouts; one sticky note per screen.
3. Mock the proposal with the **design-harness skill**, all its layers in order: styling profile
   (layer 0), UX with the intent skills (layer 1), layout with **anti-ui-slop** (the default) or
   **impeccable** (when the designer asks for it, or the styling profile says
   `UI shape: impeccable`) checked by os-ds-principles (layer 2), then the product's real classes
   and tokens (layer 3). Low fidelity is fine; made-up classes or raw colours are not.
4. **Check before you show.** Serve each mockup and run the design-harness
   `lock.mjs --page <name> --mockup <url> --check-only` (find `check/` as in §5), then
   `node ~/.local/share/design-slop-cop/check.js <url>`. Fix every hard problem and every slop tell
   (Slop Cop is wrong 5–10% of the time: keep a flag only with a one-line reason on the canvas).
   The designer never sees a mockup that fails; a mockup that passes now will also lock.
5. Put it side by side with the annotated current state on a zoomable Design canvas, not in chat.
   How: `references/visual-decision-boards.md`. Example: `examples/decision-board.md`.
6. Only THEN ask. One decision per question; recommendation first; options with honest trade-offs.
7. Show alternative STATES as separate frames, never as an explainer/legend strip (functional keys,
   e.g. a calendar legend for two data types, are fine).
8. When the designer picks, iterate until they say lock. Save the approved mockups to the canvas's
   "Locked designs" page. **Locking is a command, not a chore:** run the design-harness `lock.mjs`
   (see its "Automatic gates"). It checks the mockup, saves the locked screenshots, and writes the
   registry entry. A mockup that fails the page rules is not shown to the designer.

## 3. Record and split

- **A lock is the go-ahead. Do not ask again.** Post the decision comment (decisions + uploaded
  mockup images + what's still open). Link related issues.
- Create build-ready issues (Why · Scope with file paths · Out of scope · Depends on · Done when).
  Give a suggested build order with effort (S/M/L).
- Then the DESIGN SESSION starts the build session (§5) itself, in the SAME turn the designer says
  "lock" (`start_session`, `initiation: "user_asked"`). The app only allows a start in a turn that
  holds the designer's own words. A turn woken by another session's note can only show a card. So
  never leave the start for the hub. Tell the designer in one line
  with links. If something is still open, build only the locked part.
- Resolve cross-issue open items explicitly (e.g. a shared reference format) and note them on every
  affected issue.

## 4. Sessions: one per issue

- ONE session per design issue, so the designer can read and comment on each alone. Start it with
  `start_session` (`initiation: "user_asked"`). Issues the designer handed over count as asked in
  words (§1). Only work you thought of yourself (an issue they did not name, a follow-up) is a
  proposal card (`own_initiative`). **Exception: a build session for a LOCKED design is started by the design session in the lock
  turn, with no card and no wait.** Use `initiation: "user_asked"`: the lock is the designer's instruction. Fresh context, a complete brief from `references/session-briefs.md` (example:
  `examples/session-brief.md`). Name it; title it by §7.
- Design sessions may share the hub's checkout (read/mockup only). If the browser daemon is shared,
  tell them to open their own tab and re-check URLs.
- Build sessions are standalone: their OWN worktree + branch (`use_worktree: true`), own DB, own port.
- Relay each child's report to the designer in ONE line with links. Never re-do a child's work; never
  answer a child's question on the designer's behalf; quote the designer verbatim when forwarding a
  decision.

## 5. Build sessions

Non-negotiables (brief template: `references/session-briefs.md` → Build):
- The conformance harness is the design-harness page check, already fed by the registry
  (`.design/registry.json`) that `lock.mjs` wrote. Do not write a new one. The scripts live in the
  design-harness plugin's `check/` folder: from a design-harness skill use `${CLAUDE_PLUGIN_ROOT}/check`;
  from here find it with `ls -d ~/.claude/plugins/*/*/design-harness/check ~/.claude/plugins/cache/*/design-harness/*/check 2>/dev/null | head -1`
  (or `plugins/design-harness/check` in this marketplace repo). Set the entry's `url` to the real
  route, run `run.mjs`, and show the designer the first report before the big build. See
  `references/conformance-harness.md`.
- The registry format is fixed by `lock.mjs`; nothing to agree. Concurrent runs are safe (each run
  has its own temp dir and browser). Each session edits only its own entries.
- **Scoped tests only** (`references/test-scope.md`): compute the scope from the diff with
  `scripts/test_scope.py` and run exactly what it prints. The full suite runs once, in CI on the MR.
- Design gap found while building → stop, show a visual, ask.
- When ready: **report back to the hub** (`examples/build-report.md`), set title
  `⚠️ 🛠️ <name> · awaiting verification`, wait. No push, no MR.

## 6. Verification gate

On a build's report the hub starts a fresh, independent verification session
(`references/verification.md`): visual comparison against the locked mockups + a functional
end-to-end click-through of every flow at phone and desktop. Not unit tests, and not the full
suite: it uses the same diff-based scope as the build. Fail → findings go
back to the build session, quoted. The verifier reruns `run.mjs` itself and attaches its own report;
a pass is a floor, not proof. It then judges what code cannot (hierarchy, feel, flow). Pass → the hub asks the designer about push/MRs (each one
approved separately).

## 6b. Ship and close (MR → review → merge, cleanup)

Full loop with the lessons from a 9-MR wave: `references/delivery-loop.md`. In short:
- Per item ask once: "Open the MR, then review and merge if clean?"
- MR opener = build session if warm, else a fresh cheap session from the hand-over file.
- A separate review session merges only if clean; unseen UI from a main merge waits for the designer.
- Cold long sessions are continued by a NEW session from files, never woken by a message.
- Shared-checkout design sessions are archived with the hub; back up gitignored artifacts first.

## 7. Status visibility

Every session title: `<status> <type> <name> · <what's needed>`

| Status | Meaning | Type | Meaning |
|---|---|---|---|
| ⚠️ | needs the designer | 🎨 | design |
| 🔄 | working | 🛠️ | dev / build / verify |
| ✅ | done / locked | 🧩 | tooling / mod |
| 💤 | idle (session-board only) | | |
| 🧭 | the hub (never auto-renamed) | | |

Keep titles current with `set_session_title`. If the **session-board** plugin is installed, every
session instead calls `set_status` once right before ending its turn and the mod keeps titles
current; the hub still sets the full title when starting a session. On "status check": a table
grouped ⚠️ / 🔄 / ✅ with the one ask per session (`examples/status-check.md`).

## 8. Persistence (survive compaction)

- After any material change write `<state folder>/YYYY-MM-DD-<topic>.md`: sessions (title, id,
  status, needs), issues, canvases, locked decisions, open items, next steps. Keep a project-memory
  pointer to the newest one.
- New durable designer preference → add it to `references/designer-rules.md` (generic) or the
  profile (product-specific) AND to project memory.

## Approvals at a glance

| Action | Needs the designer's explicit OK for this specific item? |
|---|---|
| Show a board; start a design session for an issue the designer handed over | No |
| Post a tracker comment, create issues, upload images, start the build session for a LOCKED design | No. The lock is the OK |
| Same actions for a design that is NOT locked | Yes, each one |
| Build or redesign anything not locked | Yes, per item |
| Push, open MR/PR, merge | Yes, per MR, and only after verification passes |
| Answer a child session's design question | Never on the designer's behalf |

## Red flags: stop and correct

| Thought | Reality |
|---|---|
| "It's a quick question, text is fine" | Never ask a design question from text alone. Board first. |
| "This issue is open, so let's decide it" | Check main first; it may already be shipped. |
| "I'll propose the sessions and let the designer click" | Issues handed over = start them now, this turn. Cards are for your own ideas. |
| "I'll just fix this small thing in the build" | The hub never writes product code. Send it to the build session. |
| "The build's tests pass, so it's verified" | Builder evidence is not verification. Start the verifier. |
| "The designer obviously wants X" | Ask. Quote them verbatim when forwarding. |
| "Quick mockup first, the harness can wait until lock" | Use the design-harness layers and run `--check-only` before the designer sees it. |
| "A legend will explain the states" | Show each state as its own frame. |
| "Run the full suite to be safe" | Scope from the diff (`scripts/test_scope.py`); CI runs the suite once on the MR. |
| "It's on the canvas" (the session said so) | Read `project/canvas.json`; sessions can finish without publishing. |
| "I'll message the old build session" | Cold and long? Start a fresh session from its hand-over file. |
| "Archive the finished design session" | It shares the hub's folder: rename ✅, archive with the hub, back up artifacts first. |
| "I'll update the snapshot later" | Compaction doesn't wait. Write it now. |

## References (read when the step needs them)

- `references/designer-rules.md`: the designer's working rules, with verbatim quotes. Read first.
- `references/session-briefs.md`: brief templates for design / build / verification / tooling sessions.
- `references/conformance-harness.md`: how build sessions use the design-harness page check.
- `references/delivery-loop.md`: lock → build → verify → MR → review → merge → cleanup, with cost rules.
- `references/verification.md`: the independent visual + end-to-end gate.
- `references/test-scope.md` + `scripts/test_scope.py`: which tests to run for a diff (never the full suite locally).
- `references/visual-decision-boards.md`: boards, canvases, mockups on the real product shell.
- `references/tooling-recipes.md`: browser, session tools, tracker uploads, shell gotchas.
- `references/troubleshooting.md`: when something goes wrong.
- `profiles/`: templates only (`TEMPLATE.md`, `test-scope.TEMPLATE.json`). Real profiles live in
  each product repo at `.claude/design-pm-profile.md`.
- `examples/`: a good session brief, status check, decision board, build report.
