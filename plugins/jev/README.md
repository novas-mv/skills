# jev

![jev version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fjev%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code skill that sorts and scores text with Jev, a small model that only answers
questions. Jev decides, Claude writes.

Use it for a pile of emails, tickets, reviews, leads or comments.

## What you can ask

| Type | Example | You get |
|---|---|---|
| Pick one | "Is this email sales, support or spam?" | The choice, and how sure Jev is |
| Score | "How urgent is this ticket, low to high?" | A number on your scale |
| Yes or no | "Does this review ask for a refund?" | How likely it is, from 0 to 1 |

If Jev is not sure, Claude decides and tells you.

## Use it

- "Use Jev to sort these emails into sales, support and spam"
- "Score these leads with Jev"

## Set it up

You need an [OpenRouter](https://openrouter.ai) key. Save it in the macOS Keychain, never in a
file:

```bash
security add-generic-password -a "$USER" -s openrouter-api-key -w
```

## Privacy

The text goes to OpenRouter, and then to TypeSafe, the company that makes Jev. Claude asks you
first if the text is private.

The rules are in [SKILL.md](skills/jev/SKILL.md).

## Install

```bash
claude plugin install jev@novas
```

Restart Claude Code after you install.
