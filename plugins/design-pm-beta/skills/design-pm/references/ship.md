# MR sessions 🛠️

The brief gives the designer's approval word for word, the build worktree, and known failures that are not this
MR's. The profile can say who reviews or merges; it wins. Do not wait on CI.

**Opener** (the build session if warm, else a fresh cheap session). Work in the build worktree. Merge
`origin/main`; stop on a conflict you do not understand or a main decision that contradicts the build. Rerun the
scoped tests, lint and page check. Push and open ONE MR: what changed, verification result, tests, known gaps,
closes #N. Never merge or set auto-merge. Reply with the URL and head sha.

**Reviewer** (always a separate fresh session, Sonnet, own worktree). Review the full diff, with a security
look: authz, secrets, PII, reversible migrations. Run the scoped tests and lint. Clean: merge with the head sha
and report the merge commit. Not clean: findings, no merge. If main moved, merge it, test again, then merge.

**Unseen UI:** if main brought in UI that the designer has not seen, do not merge. Send a picture and wait for
their OK.

After the merge, look for regressions on main. Offer any fix as its own small MR.
