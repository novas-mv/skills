---
name: svg-draw
title: Scroll SVG Draw
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/svg-draw.html
---
# Scroll SVG Draw
**What it does:** A curvy line draws itself down the page as you scroll, and short milestone labels fade in beside it one by one.
**Use it for:**
- A roadmap or project timeline
- A customer journey or "how it works" story
- A decorative path that links sections of a long page
- Showing progress through a multi-step process

**Do not use it for:**
- Data that needs exact reading (the path is decorative, not a chart)
- Many steps with long descriptions (labels are small and absolutely placed)
- Pages where a plain numbered list is clearer

**How it works:**
- Classic dash trick: JS reads `path.getTotalLength()` and sets `stroke-dasharray` and `stroke-dashoffset` to that length, so the line is hidden.
- One GSAP tween takes `strokeDashoffset` to 0, `ease: 'none'`, `scrub: 0.3`, from `top top` to `bottom bottom` of the 300vh section.
- The SVG sits in a `position: sticky; top: 0` panel (`min-height: 100dvh`, max width 600px, viewBox 400x500), so it stays on screen while drawing.
- Each of the 5 milestones (absolute, `top` 5%, 28%, 50%, 72%, 92%) gets a scrubbed opacity tween: start `(15 + i*20)% top`, end `(22 + i*20)% top`. They fade in and never fade out.
- Milestones scroll with the page (they are not in the sticky panel), while the line stays still and draws. The 5 dots are static circles at 30% opacity.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `.draw-section` min-height | `300vh` | Scroll length of the draw |
| path `d` | 5-point S-curve | Shape of the line (any path works) |
| `stroke-width` | `2` | Line thickness |
| `scrub` | `0.3` | Smoothing lag |
| `.draw-svg` max-width | `600px` | Drawing size |
| milestone `top` (inline) | 5, 28, 50, 72, 92 % | Vertical position of each label |
| milestone trigger | `(15+i*20)%` to `(22+i*20)%` | When each label appears |
| circle `r` / opacity | `6` / `.3` | Marker dots |

**Re-theme:** `--accent` colours the line (via `.draw-svg path`), `--text`, `--muted`, `--bg`, `--border`. The marker dots have `fill="#5eadb5"` hardcoded in the SVG; change those too. The path's `d` and dot coordinates must be edited together so labels line up with the dots.

**Content needs:** A custom SVG path (single stroke) and 3 to 6 milestones, each with a heading of 1 to 2 words and one short line under 8 words. Place labels by hand to match the dots.

**Phone and accessibility:**
- Touch: SVG scales to the screen width (100%, max 600px). Labels are `width: 80%` centred and absolutely placed over the SVG, so on narrow screens text can overlap the line. Check at 375px. Not handled.
- Reduced motion: not handled. Showing the full path and all labels is the easy fallback.
- Screen readers: labels are plain text in order, so they read fine; the SVG has no title or description. Not handled.
- Path length is measured once at load; if the SVG is resized responsively the dash length is unchanged, which is fine because the viewBox scales it.

**Performance notes:** Very light. Only the offset of one path changes. Avoid very complex paths with thousands of points.

**Pairs well with:**
- `horizontal-scroll`: use the line for the narrative, the cards for details.
- `gradient-stroke`: gives the drawn line an animated gradient colour.
- `color-shift`: shift mood as the journey moves between stages.
