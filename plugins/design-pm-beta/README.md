# design-pm-beta

![design-pm-beta version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdesign-pm-beta%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

**Beta.** This is the lean version of [design-pm](../design-pm). It has the same rules, but each session
reads one small core file and one short file for its role: about 800 to 1,500 words, in place of 2,500 to
4,000. It passed 9 simulated test cases. It has little real use so far. Turn on only one of the two: both
answer to "design-pm".

To go back, disable `design-pm-beta` and enable `design-pm`.

A Claude Code skill that runs a design backlog with a human designer. The designer makes every
decision. The skill makes each decision easy to see, writes it down, and keeps the work moving in
separate sessions.

One session is the **hub**. It starts a design session for each issue and tracks all the sessions.
When a design is locked, its design session starts the build. The hub never writes product code.

## The ten steps

| | Step | What happens |
|---|---|---|
| 1 | Get the facts | Reads the product's profile, the designer's rules and the last saved state. Checks what each session is really doing. |
| 2 | Sort the queue | Looks at the main branch first. If an issue already shipped, it shows proof and asks to close it. |
| 3 | Show the decision | Puts today's screen, with the problems numbered, beside a mockup of the fix. |
| 4 | Record the lock | "Lock" means the designer approves the design. The skill posts the decision with its pictures and writes issues that a build can start from. |
| 5 | Split the work | Gives each issue its own session, with a full brief. |
| 6 | Build | Works in its own branch. Runs only the tests that the change touches. |
| 7 | Verify | A different session compares the build with the locked mockup and clicks through every flow. |
| 8 | Ship | Asks the designer about each merge request. Another session reviews it, and merges it only if it is clean. |
| 9 | Show status | Every session title says its state and what it needs. |
| 10 | Save the state | Writes a dated file after each real change, so a long session can pick up again. |

Start at [SKILL.md](skills/design-pm/SKILL.md). Each session reads it and one file for its role.

## What it asks, and what it does alone

| Action | Needs the designer's OK? |
|---|---|
| Show a board, or start a design session for an issue the designer handed over | No |
| Post the decision, create issues and start the build for a locked design | No. The lock is the OK |
| Do any of that for a design that is not locked | Yes, each one |
| Push, open a merge request, or merge | Yes, each one, after the check passes |
| Answer another session's design question | Never on the designer's behalf |

## Use it

Open a session in the product repo and say one of these:

- "design-pm: take #412, #415 and #420"
- "status check"
- "what's next on the design queue"
- "resume the hub"

In a terminal, run `claude --agent design-pm-beta:design-pm-hub`. Only the Claude desktop app can start
sessions. In a terminal the hub can plan, but you start each session yourself.

## What it needs

- [design-harness](../design-harness), which makes and checks the mockups.
- A profile in the product repo at `.claude/design-pm-profile.md`. If there is none, the hub fills
  in the [template](skills/design-pm/profiles/TEMPLATE.md) with you.
- [session-board](../session-board) is optional. It keeps the session titles up to date.

## What is in the folder

| Path | What it is |
|---|---|
| [`agents/design-pm-hub.md`](agents/design-pm-hub.md) | The hub, and what it must never do |
| [`skills/design-pm/SKILL.md`](skills/design-pm/SKILL.md) | The rules for every session, and which file to read next |
| [`references/hub.md`](skills/design-pm/references/hub.md) | The hub: triage, status, relay |
| [`references/design.md`](skills/design-pm/references/design.md) | A design session, up to the lock |
| [`references/build.md`](skills/design-pm/references/build.md) | A build session |
| [`references/verify.md`](skills/design-pm/references/verify.md) | The independent check |
| [`references/ship.md`](skills/design-pm/references/ship.md) | Merge requests |
| [`references/designer-rules.md`](skills/design-pm/references/designer-rules.md) | How the designer judges work |
| [`references/canvas.md`](skills/design-pm/references/canvas.md) | How to make a board |
| [`references/tooling-recipes.md`](skills/design-pm/references/tooling-recipes.md) | What to do when a tool fails |
| [`profiles/`](skills/design-pm/profiles) | Templates to set up a new product |
| [`scripts/test_scope.py`](skills/design-pm/scripts/test_scope.py) | Picks the tests from the changed files |
| [`evals/`](evals) | Seven test cases for the skill, with results |

The [Design PM case study](https://mufhim.com/work/design-pm) shows it at work.

## Install

```bash
claude plugin disable design-pm@novas
claude plugin install design-pm-beta@novas
```

Restart Claude Code after you install.
