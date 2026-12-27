# Delivery loop: locks, MRs, cleanup

What happens around the briefs in `session-briefs.md`. Learned from a wave of 9 MRs run by one hub.

## Locks
- The designer's latest words win. Two sessions claim different locks: compare the times, quote both, and
  mark the losing board "superseded by <board>".
- "Your picks are good" locks the picks as the spec states them. Relay it word for word.

## Verification findings
- Blocker: fix. Should-fix: fix, unless the designer says ship. Designer item: ask with a picture.
- An older bug that the build makes visible: ask "fix in this build?" (money or security: recommend yes).

## MR → review → merge
- Ask once per item: "Open the MR, then review and merge if clean?" The profile can say who reviews or
  merges; it wins.
- Opener: the build session if warm, else a fresh cheap session. Reviewer: always a separate fresh session.
- Main moves while MRs wait: the reviewer merges main, resolves, tests again, then merges.
- If main brought in UI that the designer has not seen, nothing merges until the hub relays their OK.
- After a merge, look for regressions it caused on main. Offer a small fix MR with its own review.

## Cost
- A long session that is idle for about 1 hour has a cold cache: a message re-reads all of it at full price.
  Start a fresh session from its hand-over files. So every session writes them to disk (spec, notes,
  `*-build-ready.md`).
- Linked sessions report when a turn ends. Do not poll them. Do look at one that went quiet without a report.

## Cleanup
- Archive builders and reviewers when their MR merges.
- **Trap:** a design session started with `use_worktree: false` lives in the hub's folder. Archiving it can
  delete that folder. Rename it "✅ … merged !N" and archive it with the hub, at the end.
- Before you archive the hub, copy gitignored output (mockups, screenshots, profiles) to the state folder,
  and tell sessions that use the old paths. A child with live work blocks the archive; the designer must
  close it in the sidebar.
- Another hub wants to build the same item: reply with the running session's id.

## Overnight ("pick up anything that needs design")
Start design sessions that do not wait for answers. In the morning check their files, start stalled ones
fresh, and give one list with links.
