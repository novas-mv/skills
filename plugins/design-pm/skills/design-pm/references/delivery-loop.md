# Delivery loop: from lock to merged, and closing a wave

Learned running a real product wave (9 MRs merged from one hub). It extends §4–§6 of SKILL.md.

```
backlog ─▶ check main ─▶ design session ─▶ outside review ─▶ designer locks
   ▲                                                            │
   │                                   build session (own worktree, page check first)
   │                                                            │
   │                       independent verifier ◀──── build reports "ready"
   │                          │ fail: findings → build fixes → verifier round N+1
   │                          ▼ pass
   │            designer: "MR + review"? ─▶ MR-opener session ─▶ MR
   │                                                            │
   │                                   separate review session: clean → merge
   │                                                            │
   └──────────── clean up sessions, back up artifacts, update snapshot
```

## 1. Design session output (what "ready for the designer" means)
- One canvas page per issue. At the TOP of the page: a **Decisions** board, one small frame per
  decision (cropped area + ring + 2–5 word label, one-line question, max 2 options, pick first).
  Below it: clean comparison rows (Today / Proposed / states) with short titles only.
  A designer who says "bloated" means: questions are mixed into the rows — split them out.
- An outside reviewer (fresh subagent) checks every board before the designer sees it.
- **Verify the page exists.** A session can finish its review and spec and still never publish
  (seen: #132). Before telling the designer "it's on the canvas", read `project/canvas.json`.
- A build spec in the mockup folder (Why · Scope with file:line · Out of scope · Done when ·
  frame → PNG table per state × size) is part of "locked".

## 2. Lock rules
- The designer's latest words win. Two sessions claiming different locks → the hub resolves by
  timeline (quote both), tells the losing session to mark its board "superseded by <board>".
- "Your picks are good" = lock the session's picks as written in the spec; relay verbatim.
- Every lock: board marked "Locked by <designer> · <date>", frames copied to "Locked designs".

## 3. Build sessions
- Own worktree + branch + DB prefix; `git merge origin/main` FIRST.
- Page check first (design-harness `check/run.mjs` on `.design/registry.json`), send the red report.
- Known deviations are reported up front (e.g. a money rule beats the frame) — the verifier judges them.
- A main refactor that collides (code moved into a new file) is a decision for the designer:
  port onto the new structure (recommended) vs drop the fixes. A main *product* decision that
  contradicts the build (a feature retired on main) is also the designer's call; never reverse main silently.

## 4. Verification
- Hub subagent (`general-purpose`, background) when a session start is refused (peer-message turn)
  or for speed; otherwise a fresh session. Brief: branch + HEAD, hand-over path, locked spec + PNGs,
  the designer's rules verbatim, the check list, "return findings as TEXT" (subagents may not be
  allowed to write report files; the hub saves the text itself).
- Resume the SAME verifier for round 2, 3 … with only the fixes to re-check — cheap, and it keeps
  the context. Tell it the new HEAD and what changed.
- Treat every finding: blocker → fix; should-fix → fix unless the designer says ship; designer item →
  ask with a picture. Pre-existing bugs the build makes visible: ask "fix in this build?" (money/security: yes).

## 5. MR → review → merge
- Ask the designer once per item: "Open the MR, then review and merge if clean?"
- MR opener = the build session if warm, else a **fresh cheap session** (e.g. Sonnet) with the
  hand-over path: merge main, re-run touched tests + harness, push, open ONE MR, report URL + head.
- Reviewer = a **separate fresh session**, own worktree: full diff review (security lens where it
  matters), touched tests, mergeable check; CLEAN → merge; NOT clean → findings, no merge.
- If something the designer has NOT seen entered the MR during the main merge (UI moved by main),
  the reviewer screenshots it and does NOT merge until the hub relays the designer's OK.
- Main moves while MRs queue: the reviewer merges main, resolves, re-tests, then merges.
- After a merge, watch for regressions on main caused by it (e.g. a test that still names a removed
  route) and offer a small fix MR with its own review.

## 6. Cost and session lifecycle
- Cold rule: a long session idle ≈1 h has a cold cache; a message re-reads it at full price. Start a
  **fresh session from hand-over files** instead. So every session writes its hand-over
  (`*-build-ready.md`, spec, notes) to disk, and the hub briefs from those files.
- On a peer-message or automated turn the app refuses to start sessions: propose a card
  (`own_initiative`) and tell the designer "click the card".
- Duplicate builders: another hub may try to build the same item — reply with the running session id.
- **Shared-checkout trap:** design sessions started with `use_worktree: false` live in the hub's
  folder. They cannot be detached and archiving them can delete the hub's folder. Rename them
  "✅ … merged !N", then archive them WITH the hub at the end. Sessions with their own worktree
  (builds, reviewers) are archived as soon as their MR merges.
- Before archiving the hub: back up everything gitignored the wave produced (mockups, verify
  screenshots, profile/styling files) to the state folder, and send the new paths to any session
  that still references them. A side session with live work (Remote Control, queued message,
  background task) blocks the hub's archive — the designer must close it from the sidebar.

## 7. Talking to the designer
- Every ask carries its link or picture beside it, even in "still open" lists.
- "What's pending?" = a short list grouped: waiting for you (with links) / working / done (MR links).
- Overnight mode ("pick up anything that needs design, review then mockups"): start design sessions
  that never wait for answers; in the morning check their files, relaunch stalled ones fresh, and
  give one list with links.
