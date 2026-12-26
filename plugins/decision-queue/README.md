# decision-queue

![decision-queue version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdecision-queue%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code desktop mod that answers one question: **what exactly do I need to decide, and where do I look?**

It reads one file, `decisions.json`, that the PM hub and every session keep current, and shows:

- **`/decisions`**: a pane beside any chat. "N need you" first, one card per item:
  - product · MR · round · when it was asked, and **New** / **Back** until you open it
  - the title, and `Changed: …` (what is different since you last looked)
  - on a re-ask, **You said (round N-1)**: each of your comments, marked done / open / not done, with what was changed
  - a blue **Needed now** line: the one exact thing asked of you
  - option buttons; pressing one sends the answer
  - links to where to look (canvas pages and boards open in the browser, sessions open in the app)
  - **Show pictures** opens the card: before → after per comment and option screenshots, plus a field to send any other answer or comment
  - **In progress** and **Locked** folded underneath; updated time, which turns amber after 30 min
- **`/pm`** (session-board's full-width board): the same decisions lead the board, two to a row, sessions underneath.
- **A band above the prompt** in every session: `⚠️ N decisions need you · Open`, while N > 0.

## Answering

Pressing an option, or sending text from an open card, sends a message to the item's session (the first `local_…` id in `answer_in`) or else to the hub (`hub_session`, or the id in `owner`). The message says what was asked and the answer. The card then shows `Sent "A" · waiting for it to be locked` until the session locks or re-asks it. If sending fails, the answer is copied to the clipboard instead.

## Keeping it current: the `decision` tool

Every session gets a tool, `mcp__decision-queue__decision`, and a short instruction to use it whenever it asks you something. Sessions call it, so nobody hand-edits the JSON:

| action | when | key fields |
| --- | --- | --- |
| `add` | first ask | `id`, `title`, `needed_now`, `options`, `links`, `images` |
| `reask` | back after iterating on your comments; bumps `round`, clears the sent answer | `feedback[]`, `needed_now`, `changed` |
| `progress` | being worked on | `note` |
| `lock` | decided | `outcome` |
| `update` | change fields only | any field, `status` |
| `remove` | drop an item | `id` |

`answer_in` defaults to the calling session. Writes re-read the file first, change one item and set `updated_at`.

## decisions.json

Version 1 files keep working: every field below except `id`, `title` and `status` is optional, and unknown fields are ignored.

```jsonc
{
  "version": 1,
  "updated_at": "2026-10-25T15:10:00+05:00",   // set by every write
  "owner": "hub session local_… (PM hub)",
  "hub_session": "local_…",                    // new: where answers go when an item names no session
  "items": [
    {
      "id": "dos-656-r2",                      // stable per decision
      "product": "Acme",
      "mr": "acme-app !656",
      "title": "Quick fixes round 2",
      "status": "needs_you",                   // needs_you | in_progress | locked
      "decision": "…",                         // v1: the question
      "needed_now": "Sticky save (A) or after the last field (B)?",  // new: wins over decision
      "changed": "Ledger chip, doubled fields and stacked forms built",  // new
      "round": 2,                              // new: 1 for a first ask
      "asked_at": "2026-10-25T16:00:00Z",      // new
      "options": ["A", "B"],
      "links": [{ "label": "Canvas page !656 r2", "url": "https://claude.ai/artifact/…" },
                { "label": "Session", "session": "local_…" }],
      "images": [{ "label": "A", "path": "/abs/a.png" }, { "label": "B", "path": "/abs/b.png" }],  // new
      "feedback": [                            // new: your comments from the last round
        { "said": "Ledger chip too loud", "status": "done", "changed": "Grey chip",
          "before": "/abs/before.png", "after": "/abs/after.png" }
      ],
      "answer_in": "session local_…",          // first local_… id here receives answers
      "answered": { "option": "A", "at": "…", "to": "local_…" },  // new: set by the mod
      "note": "…",
      "outcome": "…", "locked_at": "…"         // new: set on lock
    }
  ]
}
```

Pictures are PNG or JPEG paths (or `file://` URLs). The mod scales them with `sips` into `~/.claude/decision-queue/thumbs/` and draws them inline; elsewhere it offers to open the file.

## Settings

`decisions_file` (default `~/Repos/agents-and-skills/state/decisions.json`). The file is checked every 4 s, so the pane follows edits from any session.

## Limits

- The `/pm` section sits on top of session-board's board only when this mod's hook runs above session-board's; if `/pm` shows no decisions, use `/decisions`.
- Opening a session focuses one this session started; any other opens through its `claude://` link, else its id is copied.
- Running sessions pick the mod up after a restart.

## Install

From the `novas` marketplace:

```bash
claude plugin install decision-queue@novas --scope user
```

Then restart sessions. `/decisions` opens the pane.

## Test

```bash
claude plugin validate plugins/decision-queue
```

```bash
claude plugin test plugins/decision-queue
```
