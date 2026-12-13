---
name: jev
description: >
  Use when the user says "use Jev to sort these", or asks to classify, triage, score, rank, route
  or yes/no-decide any pile of text (emails, tickets, reviews, leads, comments). Jev
  (typesafe/jev-1.13 via OpenRouter) writes nothing; it answers typed questions about text in
  under a second for a fraction of a cent. Jev decides, Claude writes.
---

# Jev

Jev answers questions. It never writes. Send it text plus typed questions; get structured answers.

## Rules

- **Jev decides, you write.** Any prose (replies, summaries) is yours.
- **Low confidence is your call.** If `confidence` < 0.7 (or `noul` between 0.3 and 0.7), decide
  yourself and say that you overrode or filled in for Jev.
- **Privacy.** Everything in `state` leaves the computer. Before sending anything private (personal
  data, customer data, secrets, internal files), ask the user first. The key is never printed.

## Key

macOS Keychain, service `openrouter-api-key`. If missing, give the user this command (never ask
them to paste the key in chat):

```bash
security add-generic-password -a "$USER" -s openrouter-api-key -w
```

## Call

Write a request JSON, then run `python3 scripts/jev.py request.json` (path relative to this skill).
It POSTs to `https://openrouter.ai/api/alpha/decisions` with model `typesafe/jev-1.13` and prints
status, `elapsed_ms`, answers and `usage.cost`. On failure it prints the HTTP code and exact error
body; show that to the user as is. See `examples/sales-email.json`.

Request: `{"state": <string|object|array>, "questions": {name: question}}`. One request = one
item of text. For a pile, loop: one request per item, then tabulate.

## Question types (the only 3 shapes)

| type | use | `criteria` | answer |
|---|---|---|---|
| `choice` | pick one option | `{option: guidance}` | `choice`, `confidence`, `probabilities` |
| `score` | rate on a scale | array of level descriptions, low to high | `score` (0-based, may be fractional), `confidence`, `legend` |
| `noul` | how likely is it true | `{"true": ..., "false": ...}` | `noul` 0-1 (no confidence field) |

Each question also takes `instructions` (the question itself). Write criteria so each option is
clear on its own; Jev follows them literally. `box` (image locations) also exists; not needed for text.

## Errors

400 bad request, 401 bad key, 402 no credits, 429 rate limit, 5xx provider trouble. Retry 429/5xx
once; otherwise report the exact error.
