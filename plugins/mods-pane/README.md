# mods-pane

A mod for the Claude desktop app. It puts the switches and counts of other mods in one side pane.

| Card | What it shows |
|---|---|
| Model router | On or off, messages per model size, and the cost so far |
| Blast radius | On or off |
| Cache tax | On or off |
| Decision queue | How many decisions wait on you, from the default file of [decision-queue](../decision-queue) |
| Session board | A reminder to open it with `/board` |

Blast radius and Cache tax are mods by other people. They are not in this repo. Their switches
change your Claude Code settings, and apply after you restart your sessions. If you did not install
them, their cards still say on.

## Use it

- `/mods` opens the pane. It also opens when a session starts.
- `/router on`, `/router off` and `/router status` control the [model router](../model-router).

## Install

```bash
claude plugin install mods-pane@novas
```

Restart Claude Code after you install.
