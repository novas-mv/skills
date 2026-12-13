---
name: image-trail
title: Hover Image Trail
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/image-trail.html
---
# Hover Image Trail
**What it does:** As the mouse moves over a section, small tilted cards pop up along its path and then fade away.
**Use it for:**
- A playful hero or "contact" block on a portfolio, fashion or agency site
- A big-text menu (Branding, Websites, ...) where each link leaves a trail of related pictures
- Adding life to a section with a large headline and little else
**Do not use it for:**
- Content pages with body text (the cards float over it)
- Touch-only audiences (no mouse, no trail)
- Sites where the real cursor must stay visible (the section hides it)
**How it works:**
- A pool of 20 `div` elements is created once and appended to `body`, `position: fixed`, 160x200px, radius 10px. Each is reused in turn (`idx % poolSize`).
- A new card spawns only when the mouse has moved more than 60px since the last spawn (distance threshold, so it is naturally throttled).
- On spawn: placed centred on the pointer, set to opacity 0.85, scale 0.8 and a random rotation of -10 to +10 degrees, transition turned off, a forced reflow (`offsetHeight`), then a transition of 0.8s (opacity delayed 0.3s) to opacity 0, scale 0.6 and a random rotation of -15 to +15.
- Demo cards are flat colours from an 8-colour array, not images.
- `cursor: none` on both sections; `will-change: transform, opacity` on the cards.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `poolSize` | 20 | Number of reusable cards |
| `threshold` | 60 | Pixels of mouse travel between spawns |
| card size | 160 x 200px | CSS `.trail-img` (JS offsets -80 and -100 must match half) |
| start opacity | 0.85 | How solid the card appears |
| fade | 0.8s, delay 0.3s | How long it lingers |
| `colors` array | 8 hex values | Card fill |
**Re-theme:** `:root` variables `--bg`, `--text`, `--muted`, `--accent` (#a8748e, hover colour of the links and hero span), `--border`. Replace the `colors` array in JS with brand colours, or change the pool loop to set `background-image` instead. Font: Outfit.
**Content needs:** To be useful, 6-10 real photos (4:5 portrait, about 160x200 displayed; 320x400 source is plenty) cycled through the pool. A headline under 4 words in the first area; 3-5 short link words in the second.
**Phone and accessibility:**
- Touch: not handled; only `mousemove` is listened to, so phones see no trail.
- Reduced motion: not handled.
- Keyboard/focus: links are real anchors so they tab normally, but the trail never fires for keyboard users and the hidden cursor is only hidden over the sections.
- Effect is decorative; nothing is announced, which is fine.
**Performance notes:** Cheap. Only 20 nodes. Using large real images would add decode cost on first spawn, so preload them. The 'lastX/lastY' state is shared between both sections.
**Pairs well with:**
- `kinetic-marquee`: big moving type behind the trail
- `cursor-reactive`: another pointer-driven background
- `text-mask`: reveal the headline the trail sits on
