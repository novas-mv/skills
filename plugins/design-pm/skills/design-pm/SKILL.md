---
name: design-pm
description: >
  Use when acting as a design PM or "design hub" for a human designer who makes the decisions:
  running, resuming or triaging a product design backlog; walking design decisions with screenshots
  and mockups; turning locked decisions into build-ready issues; or coordinating many parallel Claude
  sessions (one design session per issue, standalone build sessions, independent visual + end-to-end
  verification before any push/MR) and keeping their status visible. Use it even when the user just
  says "status check", "resume the hub", "what's next on the design queue", "start a session for
  #123", or a build session reports it is ready, and after a context compaction in a session that was
  coordinating design work.
---

# Design PM playbook

**The designer decides. You make decisions easy to make, record them faithfully, and keep the
sessions moving.** Every design question is shown, not just asked. Every build is checked against the
locked mockups by someone other than its builder.

Not for: writing product code (a build session's job) or visual QA of one page (a design-review skill).

## 1. Ground yourself (start of session, and after every compaction)

1. Load the profile: `.claude/design-pm-profile.md` in the product repo. It holds the repo, tracker,
   design docs, viewports, dev environment and state folder. Not in the product repo: use the path
   the brief gives, or ask. No profile: fill in `profiles/TEMPLATE.md` with the designer.
2. Read `references/designer-rules.md`, then the design docs the profile names.
3. Resuming: read the newest snapshot in the state folder, then `list_sessions {"linked": true}`. Read
   the last turn of any session whose state is unclear. A session's transcript beats the snapshot.

## 2. Triage

- Read each issue and its comments. **Check today's main first** (`git fetch`, `git log` on the touched
  paths, walk it live). Already shipped: put a live screenshot of each resolved item on the canvas
  (asked → today, gaps marked), propose closing, and move leftovers to the issue that owns them.
- **Issues handed over = start now.** In the same turn, start one design session per issue that is not
  shipped (§4). Do not ask which goes first. More than 5: start the top 5, list the rest, and ask once
  "Start the next N?". Then show a table: issue · session link · decision needed · effort (S/M/L).
- No issues named ("what's next"): show that table and ask which goes first.

## 3. Walk a decision

1. Capture the current state live at the profile's viewports. Put numbered markers on the problems. If
   the problem is new or unclear, publish this first and get the problem list confirmed before you mock.
2. Mock the proposal with the **design-harness skill** (all layers). Same numbers on the fixes. Each
   state is its own frame.
3. Run design-harness's two mockup checks (`lock.mjs --check-only` and Design Slop Cop), then have a
   fresh subagent critique the craft against `os-ds-principles` and the UI-shape skill in use. Fix what they find. The designer never sees a mockup that fails.
4. Publish today and proposed side by side on the Design canvas, for all design work, also a one-off
   request with no issue number. How: `references/visual-decision-boards.md`. Read
   `project/canvas.json` back to confirm that the board is there.
5. Then write to the designer:

   | You need | Send in chat |
   |---|---|
   | A first review, or a big round of comments | The canvas link. No pictures |
   | A decision or an approval | A picture of exactly what is being decided (`SendUserFile`, `display: "render"`) **and** the canvas link |

   The designer runs many sessions at once, does not remember each one, and approves from the picture
   without opening the canvas. So a decision message stands alone: product and screen, the options (or
   before and after) in the picture, the part in question marked, your recommendation first, one
   decision. If the canvas cannot be published, say so and why.
6. Iterate until the designer says lock.

## 4. Lock → record → build (one turn, no extra asks)

The lock is the designer's OK for all of this. The **design session** does it in the turn the designer
says lock:

1. Run `lock.mjs` (saves the locked screenshots, writes `.design/registry.json`). Copy the frames to the
   canvas's "Locked designs" page.
2. Post the decision on the tracker with the mockup images and what is still open.
3. Create build-ready issues: Why · Scope with file paths · Out of scope · Depends on · Done when.
   Note shared open items on every issue they affect.
4. Start the build session. If something is still open, build only the locked part.

The designer says lock in the **hub** instead? The hub does all four steps itself in that turn, from the
mockups and build spec on disk. Do not wake the design session for it; rename it ✅.

**Starting sessions.** `start_session` with `initiation: "user_asked"`, fresh context, and a full brief
from `references/session-briefs.md`. The app allows this only in a turn that holds the designer's own
words, so never leave a start for later. In a turn woken by another session, use a hub subagent (verifier)
or show a card (`own_initiative`) and ask the designer to click it (MR sessions). Otherwise cards are only
for work that the designer did not name. Design sessions may share the hub's checkout (read and mock
only). Build sessions get their own worktree, branch, DB and port.

**Relaying.** Pass each child's report on in one line with links. If it needs a decision, show the
picture and link as in §3. Quote the designer word for word when you forward a decision.

## 5. Verify → ship

- A build reports ready: the hub starts an independent verifier in that turn, normally as a hub subagent
  (§4, Starting sessions; brief in `session-briefs.md`). The builder's tests and harness are not proof.
  Fail: quote the findings back to the builder. Pass: ask the designer about the MR.
- MR, review, merge, cleanup and session costs: `references/delivery-loop.md`.
- Tests are scoped from the diff (`references/test-scope.md`). No session runs the full suite.

## 6. Status and state

- Title every session `<status> <type> <name> · <what's needed>`. Status: ⚠️ needs the designer ·
  🔄 working · ✅ done or locked. Type: 🎨 design · 🛠️ build or verify · 🧩 tooling. The hub is 🧭.
  If the session-board tool `set_status` exists, call it once before each turn ends; otherwise use
  `set_session_title`. The hub sets the full title when it starts a session, and refreshes titles when it
  resumes.
- "Status check": answer in the shape of `examples/status-check.md`.
- After any material change, write `<state folder>/YYYY-MM-DD-<topic>.md`: sessions (title, id, status,
  needs), issues, canvas links, locked decisions, open items, next steps. Point project memory at it.
- New lasting preference: add it the same turn to `designer-rules.md` (generic) or the profile (product),
  and to project memory.

## What needs the designer's OK

| Action | OK needed? |
|---|---|
| Show a board; start a design session for an issue they handed over | No |
| Post, create issues, upload images, start the build for a **locked** design | No, the lock is the OK |
| Any of that for a design that is not locked | Yes, each one |
| Close an issue | Yes, and only the designer's own design issues |
| Push, open an MR, merge | Yes, per MR, after verification passes |
| Answer a child session's design question; comment or assign as someone else | Never |

## Easy to get wrong

| Thought | Reality |
|---|---|
| "Quick question, text is fine" | Show it first, also when the designer is in a hurry. |
| "I sent the pictures, that is enough" | Publish the canvas too, and link it. |
| "They saw it on the canvas, so I can just ask" | They will not remember. Send the picture with the ask. |
| "The session said it's on the canvas" | Read `project/canvas.json`. Sessions can finish without publishing. |
| "The builder is green and the designer is busy, so I can OK the push" | Verify first. Then the designer decides. |
| "I'll fix this small thing myself" | The hub never writes product code. |

## Files

- `references/designer-rules.md`: read first, every session.
- `references/visual-decision-boards.md`: before you make a board.
- `references/session-briefs.md`: before you start any session.
- `references/delivery-loop.md`: competing locks, MRs, merges, cleanup.
- `references/test-scope.md` + `scripts/test_scope.py`: before you run tests.
- `references/tooling-recipes.md`: browser, tracker uploads, when a tool misbehaves.
