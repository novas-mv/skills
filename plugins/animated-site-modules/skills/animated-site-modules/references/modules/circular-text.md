---
name: circular-text
title: Circular Text
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/circular-text.html
---
# Circular Text
**What it does:** Words printed around a circle like a stamp or badge, spinning slowly, or spinning with scroll speed.
**Use it for:**
- A rotating badge on a hero ("Est. 2026", "Available for work")
- A circular call to action around an arrow icon
- Logo or seal treatments for craft and studio brands
- A small accent that adds motion to a still layout
**Do not use it for:**
- Any text people must read quickly (it moves and curves)
- Long sentences (they will not fit the circle)
- Main navigation
**How it works:**
- Text is an SVG `<textPath>` attached to a circle path made of two arcs (radius 120 in a 300 box, or 80 in a 200 box).
- Spin is pure CSS: `@keyframes spin` rotating the whole SVG 360 degrees, linear and infinite, 20s for the big badge and 30s for the small ones (one uses `animation-direction:reverse`).
- The third badge is scroll-driven: GSAP ScrollTrigger `onUpdate` adds `self.getVelocity() x 0.02` to an angle and sets `rotate(angle deg)` on the SVG. It turns only while scrolling and keeps its angle when you stop.
- The phrase is repeated (and ends with a bullet) so the text fills the circumference; letter-spacing is .3em (big) or .2em (small).
- A centred HTML block (year, arrow, star) sits over the middle with absolute positioning.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| spin duration | 20s / 30s | Speed of rotation |
| `animation-direction` | normal / reverse | Spin direction |
| scroll factor | 0.02 | Degrees per unit of scroll velocity |
| circle size | 320px / 200px | `.circle-wrap` and `.circle-variant` |
| font-size | 14 / 11 | SVG text size in viewBox units |
| letter-spacing | .3em / .2em | Spread of letters |
| path radius | 120 / 80 | Circle size inside the viewBox |
**Re-theme:** Main badge text uses `fill:var(--text)`; `--accent`, `--muted`, `--bg` exist on :root. The three small badges set colours inline via the `fill` attribute (#5eadb5, #e85d3a, #a8748e) and matching centre colours, so change those directly. Font Outfit; swap in the `font-family` of the SVG text.
**Content needs:** One short phrase (2-4 words) repeated 3-4 times with a bullet separator, plus a centre mark (a year, arrow or star). Text length must match the circle: if it is too short a gap appears, too long it is cut off.
**Phone and accessibility:**
- Touch: works; scroll-velocity from flicks can spin it fast. Use at 160-200px on phones.
- Reduced motion: not handled; both CSS spins and the scroll spin keep going.
- Keyboard/focus: not interactive. If you make it a link, wrap it in an anchor with a clear label.
- Screen reader: the text is repeated so it is read several times. Not handled; hide with aria-hidden and give the badge one label.
- Note: a `text-transform` attribute on the SVG text does nothing; the text is already uppercase in the markup.
**Performance notes:** Rotating a whole SVG via transform is cheap. The scroll variant assigns style on every ScrollTrigger update, which is fine. Needs GSAP 3.12.5 and ScrollTrigger from cdnjs for the scroll badge only.
**Pairs well with:**
- kinetic-marquee: both react to scroll speed
- magnetic-grid: badge as a hover target
- text-mask: strong headline beside the badge
