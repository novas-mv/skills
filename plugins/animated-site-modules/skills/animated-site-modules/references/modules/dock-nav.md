---
name: dock-nav
title: Dock Nav
category: click-tap
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/dock-nav.html
---
# Dock Nav
**What it does:** A floating bar of icons at the bottom of the screen where icons grow as the mouse moves near them, like the macOS dock.
**Use it for:**
- A playful bottom navigation for a portfolio or creative studio
- A tool palette or quick-action bar for an app-style site
- Linking 5-7 top-level sections with icons
- Adding a tactile detail on desktop
**Do not use it for:**
- Touch-first sites (there is no magnify effect on phones)
- Navigation with long labels or many items
- Sites aimed at users who need clear text labels at all times
**How it works:**
- `.dock-container` is fixed at bottom 16px, centred; the dock is a frosted bar (`backdrop-filter:blur(20px)`, radius 20px).
- A `mousemove` listener loops over every item, reads its centre with `getBoundingClientRect()`, and takes distance from the cursor to its centre.
- Size is linear: `maxSize - (dist/range) x (maxSize - baseSize)`, so 72px at the cursor falling to 48px at 120px away. Width, height and font-size (45% of size) are set inline.
- `mouseleave` resets everything to 48px / 22px.
- Each item has a CSS transition `all .2s cubic-bezier(.16,1,.3,1)` that smooths size changes, plus a hover lift of -6px and a tooltip fading in above.
- No GSAP and no links: items are divs with a glyph and background colour.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `baseSize` | 48 | Resting icon size (px) |
| `maxSize` | 72 | Size under the cursor |
| `range` | 120 | Distance over which icons react |
| font factor | 0.45 | Glyph size relative to icon |
| item background | inline per item | Icon tile colour |
| `.tooltip` text | per item | Label shown on hover |
| bar background | rgba(26,26,31,.8) | Dock glass colour |
**Re-theme:** Variables on :root: `--bg`, `--text`, `--muted`, `--accent`, `--border`. Tile colours are inline `style="background:..."` on each item, so set them to brand colours. Replace the unicode glyphs with inline SVG icons. Dock glass colours are hard-coded.
**Content needs:** 5-7 items, each an icon (SVG, square) and a one-word label; each should link to a section or page (add anchors; none exist).
**Phone and accessibility:**
- Touch: mouse events only, so magnification and tooltips never appear on phones; items still sit at 48px. Not handled beyond that.
- Reduced motion: not handled; the effect is cursor-driven, but the transitions still run.
- Keyboard: divs with no tabindex, role or href, so not reachable. Not handled; use anchors/buttons with aria-label.
- Screen reader: the tooltip is inside the item so the label is read after the glyph, but there is no nav landmark. Not handled.
**Performance notes:** Each mousemove reads layout of all items and then writes sizes, which causes repeated layout; fine for 7 items, avoid for many. Changing width/height (not transform) also reflows neighbours.
**Pairs well with:**
- dynamic-island: top pill and bottom dock for an app-like shell
- cursor-reactive: another pointer-driven effect for the hero
- spotlight-border: glow on cards above the dock
