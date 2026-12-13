---
name: odometer
title: Odometer Counter
category: click-tap
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/odometer.html
---
# Odometer Counter
**What it does:** Numbers roll into place like mechanical wheels, one digit at a time, when they scroll into view.
**Use it for:**
- A stats strip (projects, satisfaction, offices, response time)
- A pricing or results page that needs proof numbers
- A hero metric you want to feel earned
**Do not use it for:**
- Numbers that update live (it plays once)
- Values with commas, decimals or a currency symbol (digits only; see below)
- Very long numbers (every digit is a 10-row strip)
**How it works:**
- JS reads `data-value` (digits) and optional `data-suffix` from each `.odometer` and builds one `.odo-digit` window per digit, each containing a vertical strip of the numbers 0-9. Each window is 1.15em high with `overflow: hidden`.
- A GSAP ScrollTrigger (`start: 'top 85%'`, `once: true`) fires on enter and sets the strip's `translateY` to minus (digit x row height). The motion itself is a CSS transition: 1.5s `cubic-bezier(.16,1,.3,1)`, not a GSAP tween.
- Digits are staggered left to right by 0.12s each via `transition-delay`.
- Suffix (%, ms) is a plain span after the digits. Strips start at 0, so every digit rolls up from 0 (never down, never a long spin).
- Uses JetBrains Mono so every digit has the same width.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `data-value` | e.g. 2847 | Target number (digits only) |
| `data-suffix` | e.g. % or ms | Text after the digits |
| roll duration | 1.5s | Strip transition |
| stagger | 0.12s per digit | Delay between digits |
| trigger start | top 85% | When the roll starts |
| font size | clamp(36px, 6vw, 64px) | Number size |
| row height | 1.15em | Window height (must match strip row height) |
**Re-theme:** `:root` has `--bg`, `--text`, `--muted`, `--accent` (#5eadb5, the digit and suffix colour), `--border`. Stat cards use #111114 hardcoded. Replace the JetBrains Mono font link and the `font-family` on `.odometer` and `.stat-suffix` with any monospace or tabular-figure brand font.
**Content needs:** 3-4 stats, each a whole number up to about 5 digits, an optional 1-2 character suffix, and a label under 4 words.
**Phone and accessibility:**
- Touch: no interaction needed; works the same on phones. The grid wraps at 200px per card.
- Reduced motion: not handled. The roll still plays.
- Screen readers: the real number is never in the DOM as text, only as ten stacked digits per window, so they read "0123456789" per digit. Add an `aria-label` with the value and `aria-hidden` on the strips (not handled).
- Without JavaScript the box is empty (not handled).
- Needs GSAP and ScrollTrigger from cdnjs; if they fail to load the script throws and nothing shows.
**Performance notes:** Cheap: a handful of transform transitions. Only fires once.
**Pairs well with:**
- `color-shift`: a stats band on a colour change
- `sticky-stack`: stats as one stop in a scroll story
- `text-scramble`: scramble the labels as the digits roll
