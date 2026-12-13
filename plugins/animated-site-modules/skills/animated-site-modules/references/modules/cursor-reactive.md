---
name: cursor-reactive
title: Cursor-Reactive Environment
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/cursor-reactive.html
---
# Cursor-Reactive Environment
**What it does:** Four small mouse effects in one file: a soft glow that trails the cursor, cards that tilt in 3D with a spotlight, a button that leans toward the cursor, and ripples that spread where you click.
**Use it for:**
- A hero that feels alive on desktop
- Feature cards that react to hover
- A primary call-to-action button with a magnetic pull
- A playful click area (contact, "try it" section)

**Do not use it for:**
- Touch-first audiences (all four effects are mouse-only)
- Dense text or data cards (tilt makes reading harder)
- Pages where several effects at once would feel noisy; pick one or two

**How it works:**
- No GSAP. Plain vanilla JS with `mousemove`, `requestAnimationFrame` and inline styles.
- Glow: a fixed 500px radial-gradient circle. Position eases toward the mouse with `gx += (mx - gx) * 0.12` every frame, and is hidden under 768px.
- Tilt cards: on `mousemove` sets `perspective(600px) rotateY(x*12deg) rotateX(-y*12deg) scale(1.02)` from the cursor's offset in the card; resets on `mouseleave`. CSS `transition: transform 0.15s ease-out` smooths it. A spotlight div gets a radial gradient at the cursor position (`rgba(79,143,255,0.06)`).
- Magnetic button: translates by `0.3 *` the cursor offset from the button centre; resets on leave. Only reacts while the cursor is over the button itself (not nearby), so the pull is short-range.
- Ripples: a canvas fills the section; each click pushes `{x, y, r: 0, alpha: 0.5}`; each frame `r += 4`, `alpha -= 0.006`, drawn as a 1.5px stroke circle.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| glow ease factor | `0.12` | Trail speed (lower is lazier) |
| glow size / alpha | `500px` / `0.12` | Glow size and strength |
| tilt multiplier | `12` (degrees) | Max tilt per axis |
| tilt `perspective` / `scale` | `600px` / `1.02` | Depth and lift |
| spotlight alpha | `0.06` | Card highlight strength |
| magnet factor | `0.3` | Button pull strength |
| ripple step / fade | `r += 4`, `alpha -= 0.006` | Speed and life of ripples |
| ripple line | `1.5` px | Ring thickness |

**Re-theme:** `--bg`, `--text`, `--muted`, `--accent` (`#4f8fff`, used for button, icons, tag). The blue is also hardcoded as `rgba(79,143,255,...)` in the glow, spotlight and ripple colour, so replace all of those when changing brand colour. Card fill `#111114` and border `#1e1e22` are hardcoded.

**Content needs:** 2 to 4 cards with an icon glyph, heading under 4 words and one sentence under 20 words; one button label under 3 words; a section with a short prompt for the ripple area.

**Phone and accessibility:**
- Touch: all effects are hover-based. The glow is hidden under 768px; tilt and magnet need `mousemove`, which touch devices do not fire, so they do nothing (harmless). Ripples use `click` and do work on tap.
- Reduced motion: not handled. Tilt, glow and ripples all run regardless.
- Keyboard: tilt and magnet do not respond to focus; the button works normally and `:active` scales to 0.97. Focus styles are not customised.
- The glow `div` has no `aria-hidden`; it is empty so it is not read.

**Performance notes:** The glow's `requestAnimationFrame` loop and the ripple draw loop both run forever, even when idle, which keeps a tab active. The canvas is sized once and on resize; its pixel size ignores device pixel ratio, so ripples look soft on retina screens. Tilt writes style on every `mousemove`; fine for a few cards.

**Pairs well with:**
- `magnetic-grid`: a fuller version of the magnetic idea for a grid of items.
- `spotlight-border`: a more polished version of the card spotlight.
- `cursor-reveal`: another cursor-driven effect, for imagery.
