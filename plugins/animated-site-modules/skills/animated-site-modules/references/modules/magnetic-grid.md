---
name: magnetic-grid
title: Magnetic Repel Grid
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/magnetic-grid.html
---
# Magnetic Repel Grid
**What it does:** A field of small square tiles that push away from the mouse like a force field, then ease back.
**Use it for:**
- A decorative hero background or empty-state flourish
- An interactive logo or partner wall (swap tiles for logos)
- A "we care about craft" moment on a creative portfolio
**Do not use it for:**
- Anything people must read or click inside the grid (tiles move away from the pointer)
- Touch-only audiences (there is no touch input)
- Low-power devices or pages with many other animations
**How it works:**
- JS builds 12 x 8 = 96 tiles (8 x 6 = 48 if the window is under 600px wide at load) in a CSS grid of 36px tiles, 8px gap.
- One `mousemove` on `document` stores the pointer position. A `requestAnimationFrame` loop runs forever and, for every tile, reads `getBoundingClientRect()`, measures distance from the pointer to the tile centre.
- Inside 120px, the tile is pushed away along the angle from pointer to centre by `(1 - dist/120) * 18` px (max 18px), set as an inline `translate`. Outside, it is reset to `translate(0,0)`.
- The smooth motion is not physics: it comes from a CSS transition on transform, 0.4s `cubic-bezier(.16,1,.3,1)`. The pointer starts at -9999 so nothing moves until the mouse enters.
- Hovered tile turns `--accent` (0.3s).
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `cols` / `rows` (JS) | 12 / 8 (8 / 6 on narrow) | Tile count |
| tile size | 36px (32px under 600px) | Size of each tile; also update grid template |
| grid gap | 8px | Space between tiles |
| `maxDist` | 120 | Radius of influence in px |
| force multiplier | 18 | Max push in px |
| transform transition | 0.4s cubic-bezier(.16,1,.3,1) | How fast tiles settle |
| tile radius | 8px | Corner rounding |
**Re-theme:** `:root` variables `--bg`, `--text`, `--muted`, `--accent` (#e85d3a, hover fill), `--border`. Tile base colour #151518 is hardcoded in `.repel-dot`; change it to match your surface colour. Font: Outfit.
**Content needs:** None; tiles are empty. For a logo wall, replace the empty divs with images (square, 36-64px) and keep the grid template in sync.
**Phone and accessibility:**
- Touch: not handled. No touch listeners, so on phones the grid is static.
- Mobile column count is only chosen once at load; it does not update on resize or rotation.
- Reduced motion: not handled. The loop runs regardless.
- Keyboard/focus: tiles are inert divs; nothing to focus. Effect is purely decorative.
**Performance notes:** Real cost. The loop never stops, even with no pointer or when scrolled off screen, and it calls `getBoundingClientRect` for all 96 tiles every frame, forcing layout reads while writing transforms in the same loop (layout thrash). Fine at 96 tiles; cache tile centres or pause off screen before scaling up. `will-change: transform` is set on each tile.
**Pairs well with:**
- `cursor-reactive`: another pointer-field background
- `text-mask`: a headline above or over the grid
- `mesh-gradient`: soft colour behind the tiles
