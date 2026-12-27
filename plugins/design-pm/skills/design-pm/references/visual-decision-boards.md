# Boards, canvas and mockups

## One decision = one board

```
┌─ TODAY on main (375) ───────────┐   ┌─ PROPOSED (375) ─────────────────┐
│ [live screenshot]                │   │ [mockup on the real product shell]│
│   (1) price shows per booking    │   │   (1) "per person for a party of 2│
│   (2) rows 36px tall             │   │        · incl. taxes"             │
│   (3) two "Continue" buttons     │   │   (2) rows ≥48px, one row style   │
└──────────────────────────────────┘   │   (3) one primary action          │
 red markers = problems                 └───────────────────────────────────┘
                                        blue markers = the fix for that number
```

The decision message in chat:

> [picture of the board]
> **Acme · guest booking summary (phone).** Board 2 of 4 on [#462 Booking funnel](canvas link).
> **I recommend B**: per-person price with the party size, tax included. A keeps today's per-booking
> total: staff know it, but guests compare it with per-person ads. A or B?

## Canvas
- Make it from the **Design** artifact type, with the artifact tools the session has:
  `mcp__claude-artifacts__*` (deferred: load with ToolSearch; `list_types`, `create_from_type` once, then
  `publish_files` with `mode: "patch"`), or `Artifact` (`action: quickstart, intent: design`). Then
  follow the type's own instructions.
- The product already has a canvas (profile, brief or snapshot)? Add a page to it. Save the link in the
  state snapshot.
- One page per issue. Top: a **Decisions** row, one small frame per decision (cropped area, ring, 2–5 word
  label, one question, max 2 options, your pick first). Below: rows for Today, Proposed and states, in
  flow order, with short titles and one sticky note per screen. Do not mix questions into these rows; that
  is what "bloated" means.
- "Locked designs" page: every locked mockup by issue, marked "Locked by <designer> · <date>".
- Markers: 48px circle, 4px white halo. Red #BE123C today, blue #0369A1 proposed, orange for a minor issue.
- Upload screenshots as artifact assets and use the returned `/_blob` URL. Write `canvas.json` first with
  all boards, then publish one artboard per call. Note `fill`: gray|red|orange|green|teal|blue|purple|pink.
- The designer edits the canvas too. Read `canvas.json` fresh before any change. A refused publish means
  someone saved: read again, merge, publish again.

## Mockups on the real product shell
- Capture the live page HTML (no scripts, main content replaced), inject the mockup with real
  design-system classes, render with the app's compiled CSS. For one new control, inject it into the
  live page and take a screenshot. No AI image generation.
- Prefix mockup-only classes (`mk-…`). Names such as `.d`, `.run`, `.start`, `.on` collide with app
  utilities and break spacing and colours.
- If the page re-renders at a breakpoint, inject again after you resize.
