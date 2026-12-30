---
name: release
description: "Ship the current work: test, review, commit, push and open a PR (GitHub) or MR (GitLab). Running /release is the user's explicit go-ahead to push. Use only when the user types /release."
disable-model-invocation: true
---

# /release

Typing /release is the "push" instruction; the `git push` permission prompt still appears once, so expect it.

1. **Branch.** Run `git status` and `git branch --show-current`. If on the default branch (main/master/develop), create a branch named for the change (`feat/…`, `fix/…`) before committing. Never push straight to the default branch.
2. **Test.** Run the tests for what this branch changed (`git diff --name-only $(git merge-base <default-branch> HEAD)` plus `git ls-files --others --exclude-standard`, so uncommitted work counts): the changed test files plus the tests for each changed source file, with `--parallel` where supported, and the linter on changed files. Don't run the full suite unless the user asks. If it's red, stop and report; don't ship red.
3. **Review.** Run `/simplify`, then `/code-review` on the diff, and `/security-review` too if the diff touches auth, permissions, payments, uploads, webhooks, external APIs or handling of user input. Fix every critical and security finding together in one batch, then re-review only the fix delta, not the whole branch. If this step changed any file, `/simplify` edits included, re-run the affected tests before committing. List minor findings in the PR body instead of looping on them.
4. **Commit.** Stage only files that belong to this change (never `.env`, credentials or `settings.local.json`). Write a short imperative subject and a body that explains why.
5. **Push.** `git push -u origin <branch>`.
6. **PR/MR.** Read `git remote get-url origin`:
   - github.com → `gh pr create --fill-first` (or a title/body you write)
   - GitLab (gitlab.com or self-hosted) → `glab mr create --fill --yes`
   Base it on the default branch. The body says what changed, why, and how it was tested.
7. **Report.** One line each: branch, commit SHA, test result, review result, PR/MR URL.

Stop at the PR. Never merge, deploy or tag unless asked.
