---
name: cursor-reveal
title: Cursor Image Reveal
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/cursor-reveal.html
---
# Cursor Image Reveal
**What it does:** Four ways to uncover a second image or colour using the mouse: horizontal before/after wipe, circular spotlight, vertical split, and a hover cross-fade grid.
**Use it for:**
- Before/after proof (renovation, retouching, detailing, design)
- A dramatic "reveal the hidden version" hero moment
- A portfolio grid where each tile swaps to an alternate image on hover
**Do not use it for:**
- Content that only makes sense on one image (the second layer hides half of everything)
- Touch-first audiences for the spotlight variant (it needs a mouse and the wheel)
- Anything that must be keyboard operable without extra work
**How it works:**
- Wipe and vertical split: two stacked layers; the top one is cut with `clip-path: inset(...)`. JS sets it from pointer position as a percent of the container (`inset(0 X% 0 0)` horizontal, `inset(0 0 X% 0)` vertical). The divider line and 44px round handle move with the same percent.
- Dragging: mousedown on the container starts it, mousemove on `window` updates, mouseup stops. Touch uses touchstart/touchmove (passive) and updates directly.
- Spotlight: top layer has `clip-path: circle(0px at 50% 50%)`; on mousemove JS sets `circle(Rpx at x y)`. Default radius 80px. Mouse wheel changes the radius (`deltaY * 0.3`), clamped 30-200px, and the page scroll is blocked inside the box (`preventDefault`). Native cursor is hidden and a ring follows the pointer.
- Hover grid: two absolute layers per tile; `.cell-b` fades in over 0.4s and `.cell-a` fades out.
- No GSAP, no requestAnimationFrame; styles are written on every mousemove.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `radius` (JS) | 80 | Spotlight size in px |
| radius clamp (JS) | 30 to 200 | Wheel min and max |
| wheel factor (JS) | 0.3 | Wheel sensitivity |
| start position | 50% (CSS clip-path and divider left) | Where the wipe starts |
| container ratio | `aspect-ratio: 16/9`, radius 16px | Shape of each box |
| hover fade | 0.4s | Grid tile cross-fade |
| grid columns | 3 (2 below 768px) | Hover grid layout |
**Re-theme:** `:root` has `--bg`, `--surface`, `--text`, `--muted`, `--accent` (#c8a97e, used on the hero span and tag), `--border`. The divider, handle and pills are hardcoded white or black. Font: Outfit.
**Content needs:** For the wipe, two same-size photos (16:9 or 4:3 cropped) that are the same framing. For the spotlight and split, any two layers (demo uses gradients). For the grid, 6 pairs of 1:1 images with a one-word label.
**Phone and accessibility:**
- Touch: wipe and split work by touch. Spotlight does not (mouse events only) and shows only the base layer; the wheel radius does not exist. The hover grid has no tap handler, so the second image is only reachable by hover (not handled).
- Touch scrolling: the wipe uses passive touch listeners, so dragging sideways can also scroll the page.
- Reduced motion: not handled (there is little motion except fades, but there is no check).
- Keyboard/focus: not handled. No tabindex, no arrow-key control, no ARIA slider role.
**Performance notes:** Clip-path updates on every mousemove with no throttle; fine for one box. `getBoundingClientRect` is read on each event.
**Pairs well with:**
- `image-trail`: another cursor-driven image effect
- `spotlight-border`: same idea of lighting a surface under the pointer
- `zoom-parallax`: scroll-based image drama before the interactive part
