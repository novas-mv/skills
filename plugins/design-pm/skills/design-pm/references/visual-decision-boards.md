# Visual decision boards and canvases

## Board anatomy (per decision)
- Left: TODAY — a live screenshot; numbered red callouts (ring + circled number) on each problem;
  a list explaining each number.
- Right: PROPOSED — the mockup; numbered blue callouts mapping to the fix for each problem.
- Optional third column for a second current screen (e.g. two steps that duplicate each other).
- Then ask one short question; the board carries the reasoning.

Worked example: `../examples/decision-board.md`.

## Canvas (Design artifact type) layout that worked
- Start it with `Artifact action: quickstart, intent: design` (the Design type), then follow the
  type's own instructions for canvas.json and artboards.
- Pages per topic (e.g. "#462 Booking funnel", "Accommodation", "Locked designs").
- Row 1 "Today on main" (title note), one artboard per screen with markers; a sticky note under each.
- Row 2 "Proposed", aligned left-to-right in flow order, notes under each.
- A teal note for "Decided / Open".
- "Locked designs" page: every locked mockup grouped by issue (multi-state grids in one artboard),
  plus a note listing decisions locked as text only.
- Artboard = `<img src="/_blob/<id>">` at natural size + absolutely positioned markers (circle 48px,
  white 4px halo; red #BE123C today, blue #0369A1 proposed, orange for "reads OK but one issue").
- Upload screenshots as artifact assets (asset: true, file_paths) — reference the returned /_blob url.
- Write canvas.json FIRST with all boards, then publish one artboard per call. Notes `fill` must be one
  of gray|red|orange|green|teal|blue|purple|pink. Read canvas.json fresh before any index change; the
  designer edits the canvas too. A refused publish means someone else saved: re-read, merge, republish.

## Mockups
- Make every mockup with the design-harness skill (layers 0-3) and run its
  `lock.mjs --check-only` and Design Slop Cop before it goes on the canvas. The notes below are how to build on the
  real shell inside layer 3.
- Low fidelity is fine but build on the REAL product shell so tokens/fonts/components are exact:
  capture the live page HTML (scripts stripped, main content replaced by a placeholder), inject a
  mockup body using the real design-system classes, render with the app's compiled CSS, screenshot.
- Prefix mockup-only CSS classes (e.g. `mk-…`): generic names (`.d`, `.run`, `.start`, `.end`,
  `.mid`, `.on`) collide with app utility rules.
- For "add one control to an existing screen", inject markup into the live page in the browser and
  screenshot (fast, faithful; mockup only — no code change).
- Show each STATE as its own frame; never an annotation strip.
- When a flow differs on phone (re-render at a breakpoint), re-inject after resizing.
- If image generation (design-shotgun) lacks an API key, HTML mockups on the real shell are the
  better default anyway (exact tokens, editable).
