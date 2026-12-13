---
name: glitch-effect
title: Glitch Effect
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/glitch-effect.html
---
# Glitch Effect
**What it does:** Big text splits into red and cyan slices that jitter sideways while the pointer is over it, like a broken screen.
**Use it for:**
- A hero word or brand name for gaming, music, security or tech-edge brands
- A hover accent on feature cards (small text shake plus scanlines)
- A 404 or "error" page headline
- Short, loud one-word statements
**Do not use it for:**
- Calm, premium, medical, finance or family brands
- Long text or body copy
- Anything needed by users who can be harmed by flicker (see below)
**How it works:**
- Pure CSS, no JavaScript and no GSAP. The element has `data-text="GLITCH"` and the `::before` and `::after` copy that text with `content:attr(data-text)`, stacked on top.
- `::before` is cyan (`--cyan`) and shows only the top 30% via `clip-path:inset(0 0 70% 0)`; `::after` is red (`--accent`) and shows the bottom 30%.
- On `:hover`, `glitchTop` (0.4s, `steps(2)`, infinite) and `glitchBot` (0.4s, `steps(3)`, infinite) change the clip window and move the layers by 2-3px.
- Cards: hovering shakes the `h3` for 3 cycles (0.15s `steps(2)`) and fades in a scanline overlay (a 4px repeating gradient at 2% cyan).
- Default state is calm; the glitch happens only on hover.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `--accent` | #ff3b3b | Red slice colour |
| `--cyan` | #00f0ff | Cyan slice colour |
| top/bottom animation | .4s, steps(2) / steps(3) | Glitch speed and stutter |
| clip bands | 70% (resting) | How much of the text each slice shows |
| offset | up to 3px | Slice displacement in keyframes |
| title size | clamp(60px,12vw,160px) | Glitch word size |
| card shake | .15s x 3 | Card title shake |
**Re-theme:** :root variables `--bg`, `--text`, `--muted`, `--accent`, `--cyan`, `--border`. Use two strongly contrasting brand colours for the slices. Fonts: Outfit for the big word, JetBrains Mono for card titles (font link may need adding).
**Content needs:** One word or phrase under 12 characters (set it twice: text and `data-text`, they must match), plus optional short cards with 3-4 word titles.
**Phone and accessibility:**
- Touch: it is hover-only, so phones never see the effect. To trigger on tap or on load, add a class and a timed burst.
- Reduced motion: not handled; add a media query that disables the animations.
- Keyboard/focus: no `:focus` trigger. Not handled.
- Screen reader: pseudo-element copies are usually not announced, but some readers read generated content; keep the real text in the element. Fine as coded.
- Flashing: the stutter is 2-3 hops per 0.4s, which is under the 3-flashes-per-second limit but it is a rapid flicker over a large area; keep it short, hover-only, and avoid auto-looping.
**Performance notes:** Animates clip-path and transform on pseudo-elements, which is cheap. No real issues.
**Pairs well with:**
- text-scramble: matching tech tone for headings
- cursor-reveal: pointer-driven reveal on a dark hero
- gradient-stroke: another loud display-type treatment
