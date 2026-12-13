---
name: spotlight-border
title: Spotlight Border Cards
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/spotlight-border.html
---
# Spotlight Border Cards
**What it does:** A joined grid of cards where a soft light follows the mouse across all of them, making the thin lines and card surfaces glow near the pointer.
**Use it for:**
- A feature grid on a SaaS or developer-tools site
- A "what we offer" block with 4-6 short items
- Subtle polish where a loud effect would feel wrong
**Do not use it for:**
- Light backgrounds (the glow is white at 6% opacity and would vanish)
- Image-heavy cards (the glow sits over the surface and is hard to see)
- Touch-only audiences (hover is the only trigger)
**How it works:**
- Grid is `repeat(auto-fit, minmax(280px, 1fr))` with a 1px gap on a `--border` coloured background, so the gaps read as shared hairlines. The grid has radius 20px and `overflow: hidden`.
- Each card has a `::before` layer: `radial-gradient(circle 180px at var(--mx) var(--my), rgba(255,255,255,.06), transparent)`, opacity 0, fading to 1 on card hover (0.3s).
- One `mousemove` on the grid loops all cards and sets `--mx` and `--my` custom properties to the pointer position relative to each card, so the light lines up across card boundaries.
- No GSAP, no rAF.
```css
background: radial-gradient(circle 180px at var(--mx,50%) var(--my,50%), rgba(255,255,255,.06), transparent);
```
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| gradient radius | 180px | Size of the glow |
| glow colour | rgba(255,255,255,.06) | Strength and tint of the light |
| fade | 0.3s | Appear and disappear speed |
| card padding | 48px 32px | Space inside each card |
| grid gap | 1px | Border thickness between cards |
| min card width | 280px | When the grid wraps |
**Re-theme:** `:root` has only `--bg`, `--text`, `--muted`, `--border`. The card background is `--bg`, the lines are `--border`. For a brand glow, change the rgba in the gradient (for example an accent at 0.08-0.15). The big number uses rgba(234,231,226,.08), hardcoded. Font: Outfit.
**Content needs:** 4-6 cards (a multiple of the column count looks tidiest, for example 6). Each: a number or icon, a heading under 3 words, and one sentence under about 90 characters.
**Phone and accessibility:**
- Touch: not handled; no glow on phones, but the cards still read fine as a plain grid.
- Reduced motion: not handled, though the only motion is a short fade.
- Keyboard/focus: cards are not focusable; the glow never shows for keyboard users. If cards become links, add a focus style.
**Performance notes:** Each mousemove reads `getBoundingClientRect` for every card and writes two custom properties; fine for 6 cards, not for dozens. No throttle.
**Pairs well with:**
- `gradient-stroke`: a coloured border treatment for a featured card
- `cursor-reactive`: other pointer-aware surfaces
- `flip-cards`: reveal detail on the same kind of cards
