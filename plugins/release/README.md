# release

![release version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Frelease%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code skill that ships the work on your branch. It stops at the pull request: it never
merges, deploys or tags unless you ask.

## What it does

1. **Branch.** If you are on the default branch, it makes a new one. It never pushes to the default
   branch.
2. **Test.** It runs the tests for the files you changed, and the linter on those files. It does not run
   the full suite unless you ask. If a test fails, it stops and tells you.
3. **Review.** It runs up to three reviews, explained below, and fixes the serious problems.
4. **Commit.** It adds only the files that belong to the change, never `.env` or credentials. The message
   says why the change was made.
5. **Push.** It pushes your branch.
6. **PR or MR.** It opens a pull request on GitHub or a merge request on GitLab. The text says what
   changed, why, and how it was tested.
7. **Report.** It gives you the branch, commit, test result, review result and link.

## The three reviews

These commands come with Claude Code. You can also run each one by itself.

| Command | The question it asks | What it looks for | When it runs |
|---|---|---|---|
| `/simplify` | Can this code be simpler? | Code that repeats a helper you already have, needless complexity, wasted work, and quick patches that miss the real cause. It makes the fixes itself. It does not look for bugs. | Every time, first |
| `/code-review` | Does this code work? | Bugs: wrong results, crashes and missed cases. It gives a list with the file and line of each one. | Every time, after `/simplify` |
| `/security-review` | Can someone abuse this code? | Security holes that the change adds, such as a missing permission check or unsafe user input. | Only if the change touches sign-in, permissions, payments, uploads, webhooks, external APIs or user input |

`/simplify` goes first, so the bug review reads the final code.

**What happens to the findings**

- Critical and security problems are fixed together, then only the fixes are reviewed again.
- If a review changed any file, the tests for that code run again before the commit.
- Small problems are not fixed. They are listed in the PR for you to decide.

For a deeper check of a whole app before launch, use Cloudflare's
[security-audit skill](https://github.com/cloudflare/security-audit-skill).

## Use it

Type `/release:release`. That is your go-ahead to push. Claude cannot start this skill by itself.

## What it does not do

It does not merge, deploy or tag unless you ask. A person still reads the PR and merges it.

## What it needs

- `gh` for GitHub, or `glab` for GitLab, signed in.

## Install

```bash
claude plugin install release@novas
```

Restart Claude Code after you install.
