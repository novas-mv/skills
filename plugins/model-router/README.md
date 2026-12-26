# model-router

![model-router version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fmodel-router%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code plugin that sends small jobs to a smaller, cheaper model. It is **off** until you
turn it on.

## How it works

1. You type a message.
2. [Jev](../jev), a small and fast model, picks the size of the job.
3. Claude gives the job to the helper for that size.

| Size | Example | Model |
|---|---|---|
| Tiny | A lookup, a rename, a one-line answer | Haiku 5.5 |
| Everyday | A normal email, post or short document | Sonnet 5.5 |
| Large | A multi-step build, research, a full report | Opus 5.5 |
| Hardest | Strategy, or a wrong call is expensive | Fable 5.1 |

The message stays in your main chat if Jev is less than 60% sure, or if it is a short reply such as
"yes, do that". If Jev is slow or fails, your message goes through as normal.

## Use it

- "Turn the model router on"
- "Turn the model router off"
- "Model router status" shows the count for each size and the cost so far

With [mods-pane](../mods-pane) you can also type `/router on`.

## Set it up

It needs an OpenRouter key. See [jev](../jev#set-it-up).

## Privacy

While it is on, every message you type goes to OpenRouter, and then to TypeSafe, the company that
makes Jev. Keep it off for private work. Your computer saves only the counts and the cost.

## Install

```bash
claude plugin install model-router@novas
```

Restart Claude Code after you install.
