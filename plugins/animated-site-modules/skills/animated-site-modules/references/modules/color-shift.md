---
name: color-shift
title: Scroll Color Shift
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/color-shift.html
---
# Scroll Color Shift
**What it does:** The whole page background and text colour fade to a new palette as each section scrolls into view.
**Use it for:**
- Giving each chapter of a long story its own mood
- Marking a change in tone (story to action) with a light-to-dark flip
- Multi-product pages where each product has a colour
- Annual reports or brand pages with distinct sections

**Do not use it for:**
- Pages with many cards, tables or images that assume a fixed background colour
- Sections with fixed or sticky elements that rely on a set contrast
- Brands that need one strict palette

**How it works:**
- Each section carries its palette in data attributes: `data-bg` and `data-text`.
- One `ScrollTrigger.create` per section, `start: 'top 60%'`, `end: 'bottom 40%'`, with `onEnter` and `onEnterBack` setting `document.body.style.background` and `color` from those attributes.
- The smooth fade is pure CSS: `body { transition: background .8s, color .8s }`.
- No scrub, no GSAP tween; GSAP is used only for the trigger positions.
- Secondary text uses `opacity` (.5 or .6) rather than fixed greys, so it adapts to any text colour. Borders use `rgba(128,128,128,.2)` for the same reason.
- Demo palettes: dark `#0a0a0b`, warm `#1a0d08`, forest `#081a12`, night `#0d081a`, light `#f5f3ef`, then back to dark.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `data-bg` (per section) | e.g. `#0a0a0b`, `#1a0d08`, `#081a12` | Page background for that section |
| `data-text` (per section) | e.g. `#eae7e2`, `#f0e8df` | Text colour for that section |
| ScrollTrigger `start` | `top 60%` | When the colour change fires |
| ScrollTrigger `end` | `bottom 40%` | Region the section counts as active |
| body `transition` | `.8s` | Fade speed |
| `.section` min-height | `100dvh` | Section height |
| secondary text opacity | `.5` / `.6` | Muted text strength |

**Re-theme:** There are no CSS variables here. Colours live in each section's `data-bg` and `data-text`, plus the body defaults `#0a0a0b` / `#eae7e2`. Replace those pairs with brand palette pairs, and make the first and last match the page default. Font is Outfit.

**Content needs:** Sections that each fill about one screen: label, heading under 8 words, one sentence. A palette pair per section with enough contrast (aim for at least 4.5:1 between text and background).

**Phone and accessibility:**
- Touch: works with no changes; uses `100dvh`.
- Reduced motion: not handled. An 0.8s colour fade is mild, but a light-to-dark flip may still bother some users (consider `prefers-reduced-motion` to shorten the transition).
- Contrast: depends on each pair; the code does not check it. Not handled. Muted text at 0.5 opacity can fall below readable contrast on mid-tone backgrounds.
- Keyboard and focus: no controls. Fixed headers or buttons must work on every palette.
- Fast scrolling: the change happens at a threshold, so a jump skips straight to the final section's palette (fine).

**Performance notes:** Changing page background repaints the whole viewport during the 0.8s transition. Cheap in practice. Avoid full-page images that depend on the background colour.

**Pairs well with:**
- `text-mask`: reveal a headline, then change palette for the next chapter.
- `sticky-cards`: each card can then sit on a shifting page tone.
- `mesh-gradient`: a moving gradient background can take the section colours as inputs.
