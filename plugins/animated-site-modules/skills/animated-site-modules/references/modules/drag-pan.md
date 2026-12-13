---
name: drag-pan
title: Drag-to-Pan Grid
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/drag-pan.html
---
# Drag-to-Pan Grid
**What it does:** A big board of scattered cards that the visitor drags in any direction to explore, like a moodboard.
**Use it for:**
- A creative portfolio or moodboard that breaks from vertical scrolling
- Showing a large set of work categories without a strict order
- A playful "explore" section on an agency site
**Do not use it for:**
- Information people must find quickly or in order
- Content that needs links or buttons inside cards (a drag will fight with clicks)
- Pages where the frame sits in the middle of a long scroll on phones (touch drag may fight page scroll)
**How it works:**
- A frame (`.pan-section`, height 80vh, `overflow: hidden`, grab cursor) holds one absolutely positioned canvas. Ten cards are created by JS from an `items` array of x, y, width, height, gradient, title, caption.
- Card positions are offsets from the frame centre (measured once at load), so some cards start off screen.
- Drag: mousedown stores the offset; mousemove on `window` sets `translate(cx, cy)` on the canvas; mouseup stops. Touch listeners do the same with `touches[0]`.
- It is a direct 1:1 drag with no inertia, no bounds and no easing, so the canvas can be dragged completely out of view.
- The hint text fades out on the first mouse drag (not on touch). No GSAP.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `items` array | 10 entries | Position (x, y from centre), size and content of each card |
| card size range | about 180-280 wide, 200-300 high | Per item w and h |
| frame height | 80vh | Visible window |
| card radius | 16px | Corner rounding |
| hover | border #333 and shadow | Card hover state |
**Re-theme:** `:root` has `--bg`, `--text`, `--muted`, `--accent` (#a8748e, hero span and tag), `--border`. Card fills are inline gradient strings in the `items` array; replace with brand gradients or images. Font: Outfit.
**Content needs:** 8-14 items. Each: an image (portrait or landscape, 200-300px on screen) or gradient, a title under 3 words and a caption under 30 characters. Spread them so edges are not empty.
**Phone and accessibility:**
- Touch: handled with passive touch listeners, but the page cannot scroll vertically while the finger is on the frame in a predictable way (no `touch-action` set), so dragging may scroll the page instead. Add `touch-action: none` on the frame.
- Reduced motion: not applicable (no automatic motion) but nothing is checked.
- Keyboard/focus: not handled. No arrow-key panning, no focusable cards. Screen-reader users see the cards in DOM order, which is acceptable.
- Layout is computed once; no resize handling (not handled).
**Performance notes:** Light: one transform per move on a `will-change: transform` layer. Many large photos on one layer would be heavy; keep to about a dozen.
**Pairs well with:**
- `cursor-reveal`: other pointer-led exploration
- `horizontal-scroll`: an ordered alternative for the same content
- `image-trail`: another playful portfolio effect
