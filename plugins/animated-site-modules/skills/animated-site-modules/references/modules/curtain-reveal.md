---
name: curtain-reveal
title: Curtain Reveal
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/curtain-reveal.html
---
# Curtain Reveal
**What it does:** A split headline (for example "DIS" and "COVER") covers the screen as two halves that slide apart on scroll, uncovering the content behind.
**Use it for:**
- A product launch or announcement reveal
- Opening a hero with a bold two-part word
- Revealing a call to action or video after a short tease
- Theatrical section changes on brand sites

**Do not use it for:**
- Pages where the first screen must already show the offer
- Long words (the two halves each hold half the width)
- Content that must be reachable without scrolling

**How it works:**
- Section is `height: 300vh` with a `position: sticky; top: 0; height: 100dvh` panel that holds three layers.
- Back layer `.curtain-content` (z-index 1) holds the real content on a dark gradient.
- Two front halves (z-index 2), each `width: 50%`, full height, solid `var(--bg)` background, with half the word aligned to the centre seam (left half `justify-content: flex-end`, right half `flex-start`, 40px padding).
- Two tweens, both `ease: 'power2.inOut'`, `scrub: 0.5`, `start: 'top top'`, `end: '60% top'`: left half `xPercent: -100`, right half `xPercent: 100`.
- The curtain finishes opening at 60% of the section, leaving the last part as breathing room with the content visible and pinned.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `.curtain-section` height | `300vh` | Total scroll length |
| tween `end` | `60% top` | How fast the curtain opens |
| `ease` | `power2.inOut` | Opening curve |
| `scrub` | `0.5` | Smoothing lag |
| `xPercent` | `-100` / `100` | Travel distance of each half |
| h2 font-size | `clamp(36px, 7vw, 80px)` | Curtain word size |
| half padding | `40px` | Gap between word and seam |

**Re-theme:** `--bg` (also the curtain colour), `--text`, `--muted`, `--accent` (button, tag), `--border` (seam lines). The back layer gradient `#1a120a` to `#0d0a08` is hardcoded. For a visible curtain, give the halves a different colour than the page background.

**Content needs:** A two-part word split at the middle (3 to 6 letters per half works best), plus reveal content: heading under 8 words, one sentence, one button; or a background image or video.

**Phone and accessibility:**
- Touch: works with swipe. The word is split with no break handling, and at small widths 36px minimum text still fits short halves.
- Reduced motion: not handled. A simple fallback is to skip the curtain and show the content.
- Screen readers: the heading reads as two separate fragments ("DIS", "COVER"). Not handled (add one `aria-label`).
- Keyboard: the button in the back layer is focusable while still covered by the curtain. Not handled.

**Performance notes:** Cheap. Two transform tweens. Keep any video behind it compressed and muted.

**Pairs well with:**
- `text-mask`: another headline-first reveal; use one per page.
- `zoom-parallax`: curtain opens the page, zoom takes the visitor deeper.
- `view-transitions`: continue the theatre feel when entering a detail page.
