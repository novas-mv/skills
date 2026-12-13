---
name: coverflow
title: Coverflow
category: click-tap
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/coverflow.html
---
# Coverflow
**What it does:** A row of cards where the chosen card sits flat in the centre and the others tilt back in 3D on both sides; click an arrow or a card to bring it forward.
**Use it for:**
- Showing portfolio pieces, case studies or product variants where seeing neighbours matters
- Testimonial or team carousels with 5-9 items
- A "what we make" strip that invites browsing
- Replacing a flat slider with something with depth
**Do not use it for:**
- Cards with lots of body text (flanks are dimmed and angled, so text is hard to read)
- Anything that must work well with a keyboard or screen reader as-is
- Very narrow layouts where only one card fits
**How it works:**
- Cards are absolutely positioned in a flex track; the section has `perspective:1200px` and the track `transform-style:preserve-3d`.
- A plain-JS `render()` sets inline styles per card from its offset `off = i - current`: translateX = off x 220px, rotateY = +40deg (left) or -40deg (right), scale 1 centre / 0.8 sides.
- Opacity is `1 - |off| x 0.2` (0 beyond 2 steps away); z-index falls with distance; non-centre cards get `brightness(0.6)`.
- Movement is a CSS transition: `all .6s cubic-bezier(.16,1,.3,1)`. No GSAP is used for this module.
- `move(dir)` clamps at the ends (no wrap-around). Starting card is the middle one.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| spacing (`off*220`) | 220px | Distance between card centres |
| tilt (`ry`) | 40 / -40 deg | Angle of side cards |
| side scale | 0.8 | Size of non-centre cards |
| opacity step | 0.2 per step | How fast cards fade; hidden past 2 steps |
| brightness | 0.6 | Dimming of side cards |
| `perspective` | 1200px | Strength of 3D depth |
| card size | 300 x 360px | `.carousel-item` width/height |
| transition | .6s, cubic-bezier(.16,1,.3,1) | Glide speed and feel |
**Re-theme:** Variables on :root: `--bg`, `--text`, `--muted`, `--accent`, `--border`. Font is Outfit (Google Fonts link in head). Card faces come from the `bg` gradient strings in the `items` array; replace with brand gradients or `url()` images.
**Content needs:** 5-9 items, each a short title (1-3 words) and one-line description. For images use portrait cards about 300:360 (5:6) with the text kept short over a dark gradient.
**Phone and accessibility:**
- Touch: clicking a card or arrow works; no swipe/drag (not handled). With 220px spacing a 375px screen shows the centre and slivers of neighbours; consider smaller spacing under 600px.
- Reduced motion: not handled; wrap the transition in a media query to snap instantly.
- Keyboard: cards are plain divs with click handlers (not focusable); only the two arrow buttons are tabbable. Arrow keys not wired. Not handled.
- Screen reader: arrow buttons have no aria-label; hidden far cards are only opacity 0, still read. Not handled.
**Performance notes:** Transitions run on transform/opacity/filter, which is cheap. Filter on many large image cards can cost on low-end phones.
**Pairs well with:**
- dock-nav: another tactile click-to-focus control
- text-mask: a bold headline above the carousel
- zoom-parallax: a dramatic section before the gallery
