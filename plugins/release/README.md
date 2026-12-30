# release

![release version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Frelease%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code skill that ships the work on your branch. It stops at the pull request: it never
merges, deploys or tags unless you ask.

## What it does

1. Makes a branch if you are on the default branch.
2. Runs the tests and linter for what changed. If they fail, it stops.
3. Reviews the change with `/simplify` and `/code-review`, and `/security-review` for sensitive code.
4. Commits only the files that belong to the change.
5. Pushes the branch.
6. Opens a PR on GitHub or an MR on GitLab.
7. Reports the branch, commit, test result, review result and link.

## Use it

Type `/release:release`. That is your go-ahead to push. Claude cannot start this skill by itself.

## What it needs

- `gh` for GitHub, or `glab` for GitLab, signed in.

## Install

```bash
claude plugin install release@novas
```

Restart Claude Code after you install.
