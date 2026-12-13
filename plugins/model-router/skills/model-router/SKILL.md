---
name: model-router
description: >
  Use when the user says "turn the model router on", "turn the model router off", "model router
  status", or asks how many messages went to each model size and what Jev has cost. The router is
  OFF until the user turns it on.
---

# Model router

While ON, a hook sends each message the user types to Jev (typesafe/jev-1.13 on OpenRouter). Jev
picks a size: tiny, everyday, large or hardest. When Jev is 60% sure or more and the message stands
alone, the hook adds a note telling you to hand the job to the matching helper agent
(`model-router:router-tiny` on Haiku 5.5, `-everyday` on Sonnet 5.5, `-large` on Opus 5.5,
`-hardest` on Fable 5.1). Pass the helper's answer back as is, with its last line naming the model.
Short replies that only make sense in the chat, and low-sureness picks, stay with you.

Claude cannot switch its own model per message, so the router uses helper agents instead.

If a router note is missing, Jev was slow or failed: just do the job.

## Commands (run from this skill's folder; `${CLAUDE_PLUGIN_ROOT}` is the plugin folder)

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/route.py" on
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/route.py" off
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/route.py" status
```

## Privacy

While ON, every message passes through OpenRouter to TypeSafe, the company that makes Jev. When
turning it ON, remind the user to keep it OFF for private work. Messages are not stored locally;
only counts and cost are.
