---
name: sticky-cards
title: Sticky Card Stack
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/sticky-cards.html
---
# Sticky Card Stack
**What it does:** Full-width cards pile on top of each other as you scroll, each sliding over the previous one while the older cards shrink and dim slightly.
**Use it for:**
- A numbered process (discovery, design, build, launch)
- Pricing tiers or plan comparisons shown one at a time
- Case-study timelines or company history
- Any short list where one idea per screen helps

**Do not use it for:**
- More than about 6 items (the stack becomes a long scroll)
- Cards with a lot of text or tall content (they must fit the viewport while stuck)
- Items people need to compare in one view

**How it works:**
- Core effect is pure CSS: each `.stack-card` is `position: sticky` with its own `top` (80px, 100px, 120px, 140px, 160px for cards 1 to 5) and increasing `z-index`, so earlier cards peek out above later ones.
- Cards are `min-height: 320px`, 24px radius, 32px margin below, in a 720px wide column.
- GSAP is an optional extra: for every card except the last, one scrubbed tween (`scale: 0.95`, `opacity: 0.6`) triggered by the next card, `start: 'top 80%'`, `end: 'top 20%'`, `scrub: true`.
- Card colours and `top` offsets are set per `:nth-child` in CSS, so adding a sixth card needs a new rule.
- `transition: transform 0.1s` and `will-change: transform` sit on each card.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `:nth-child(n)` `top` | 80, 100, 120, 140, 160 px | Where each card sticks (the peek-out step is 20px) |
| `:nth-child(n)` background | dark, green, brown, blue, white | Colour per card |
| GSAP `scale` | `0.95` | How much older cards shrink |
| GSAP `opacity` | `0.6` | How much older cards dim |
| tween `start` / `end` | `top 80%` / `top 20%` | Timing of the shrink |
| `.stack-card` min-height | `320px` (260px under 768px) | Card height |
| `.cards-section` bottom padding | `200px` | Room after the last card |

**Re-theme:** Variables are `--bg`, `--surface`, `--text`, `--muted`, `--border`. Card colours are hardcoded hex per `:nth-child` (`#1a1a1f`, `#2d4a3e`, `#4a3a2d`, `#2d3a4a`, white), so change those to brand colours and check text contrast on each. Font is Outfit.

**Content needs:** 3 to 5 cards: small step label, heading under 5 words, 1 to 2 sentences (the demo copy is about 30 words). No images required; an icon or image on each card also works.

**Phone and accessibility:**
- Touch: padding drops to 32px/24px and min-height to 260px under 768px. Sticky works on touch, but 5 stacked cards plus offsets use a lot of the screen height.
- Reduced motion: not handled (the shrink and fade is small, but the sliding is the core effect). Sticky stacking itself is CSS and cannot be turned off without overriding `position`.
- Screen readers and keyboard: content is plain text in order, fine. Faded older cards drop to 0.6 opacity, which lowers contrast on the lighter card.

**Performance notes:** Light. A few cards, one tween each. Avoid heavy shadows or big images on every card.

**Pairs well with:**
- `sticky-stack`: use stack for features with a visual, cards for the process steps.
- `spotlight-border`: adds cursor-lit edges to each card on desktop.
- `view-transitions`: if cards link to detail pages, animates the jump between them.
