# Example: a decision board, then the question

One decision = one board on the canvas + one short question in chat.

```
┌─ TODAY on main (375) ───────────┐   ┌─ PROPOSED (375) ─────────────────┐
│ [live screenshot]                │   │ [mockup on the real product shell]│
│   (1) price shows per booking    │   │   (1) "per person for a party of 2│
│   (2) rows 36px tall             │   │        · incl. taxes"             │
│   (3) two "Continue" buttons     │   │   (2) rows ≥48px, one row style   │
└──────────────────────────────────┘   │   (3) one primary action          │
 sticky: 1 confuses guests comparing   └───────────────────────────────────┘
 per-person ads; 2 fails touch target;  sticky: maps 1→1, 2→2, 3→3
 3 which one submits?
 red markers = problems                 blue markers = the fix for the same number
```

Then, in chat (the board carries the reasoning; the question stays short):

> Board 2 of 4 on "#462 Booking funnel" (link). **Recommend B**: per-person price with the party
> size, tax-inclusive. A keeps today's per-booking total (familiar to staff, confusing next to
> per-person ads). Pick A or B?

Not this:

> "Should the price be per person or per booking? Also should rows be taller, and should we merge
> the two buttons?"  ← text only, three decisions in one question, no current state shown.
