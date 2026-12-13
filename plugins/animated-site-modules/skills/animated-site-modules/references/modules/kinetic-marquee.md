---
name: kinetic-marquee
title: Kinetic Marquee
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/kinetic-marquee.html
---
# Kinetic Marquee
**What it does:** Endless horizontal bands of text that drift sideways and speed up when the visitor scrolls fast.
**Use it for:**
- A brand statement band between sections ("Design, Build, Ship, Scale")
- Client names or tech-stack pills
- Service lists in agency or portfolio sites
- Adding constant background motion to a calm page
**Do not use it for:**
- Important text people must read (it keeps moving)
- Sites for motion-sensitive audiences unless you add a pause
- Dense paragraphs or links people need to click
**How it works:**
- On load, each `.marquee-row` gets a clone of its `.marquee-content` appended, so two copies sit side by side for a seamless loop.
- One rAF loop per row moves a value `x`; when `x` passes one content width it wraps by that width. Applied as `translateX` on the row (`will-change:transform`).
- Speed per frame = `(baseSpeed + scrollVelocity x 0.15) x data-speed`, divided by 60 (assumes 60fps), with `baseSpeed = 80` px/s.
- Scroll velocity comes from a global ScrollTrigger `onUpdate` (`getVelocity()`), so scrolling either way speeds the bands; it does not reverse them.
- `data-direction` is "left" or "right" per row; `data-speed` is a multiplier (0.4 to 1 in the demo).
- A small bar (`#speedFill`) shows velocity: width = `min(20 + velocity x 0.02, 100)`% (demo only, can be deleted).
- Five looks: giant filled text, outlined text (`-webkit-text-stroke:2px`), filled pills, outline pills, dark band.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `baseSpeed` | 80 px/s | Resting drift speed |
| velocity factor | 0.15 | How much scroll adds speed |
| `data-speed` | 0.4 to 1 | Per-row speed multiplier |
| `data-direction` | left / right | Travel direction |
| giant font-size | clamp(48px,10vw,120px) | Band text size |
| item padding | 40px (giant), 32px | Gap between words |
| outline stroke | 2px | Outline thickness |
**Re-theme:** This module is light by default: :root `--bg:#fafaf8`, `--text:#1a1a1f`, `--muted`, `--accent`, `--border`. The dark band uses `--text` as its background and `--bg` as text colour, so one pair of variables re-themes everything. Font Outfit, weight 800 for giant rows.
**Content needs:** 4-8 words or short phrases per row (about 4 words for giant rows, 8 for pill rows), with a divider dot or logo-style marker. Logos can replace text if they share a height.
**Phone and accessibility:**
- Touch: works; scroll velocity from touch flicks is large, so bands can race. Cap the velocity term for phones.
- Reduced motion: not handled; the bands never stop. Add a media query to stop the loop.
- Keyboard/focus: no interactive content; if you add links, moving targets are hard to use.
- Screen reader: content is duplicated by the clone, so words are read twice. Not handled; set aria-hidden on the clone.
- Speed is frame-based (not time-based), so on 120Hz screens bands run about twice as fast.
**Performance notes:** One rAF loop per row (6 in the demo) and the speed bar is updated inside every loop. `contentWidth` is measured once, so a resize or late font load can leave a gap in the loop; re-measure on resize.
**Pairs well with:**
- text-mask: giant headline just above the band
- horizontal-scroll: continues the sideways motion theme
- color-shift: band colours that follow section colour changes
