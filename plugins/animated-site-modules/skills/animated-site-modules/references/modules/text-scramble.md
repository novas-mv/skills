---
name: text-scramble
title: Text Scramble
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/text-scramble.html
---
# Text Scramble
**What it does:** Headline letters flicker through random characters and then lock into the real text one by one, on scroll-in or on hover; the same file also counts numbers up.
**Use it for:**
- Revealing a hero or section headline with a "decoding" feel
- Hover labels on cards (feature names) in tech-style sites
- Stat counters (projects, uptime, regions)
- Developer tools, fintech, security, AI products
**Do not use it for:**
- Warm, human, or editorial brands where it feels cold
- Long headlines or body copy (hard to read while it changes)
- Anything that must be readable instantly for accessibility or SEO-first copy
**How it works:**
- The engine `scrambleText(el, finalText, duration)` runs on requestAnimationFrame and rebuilds the element's innerHTML each frame, one span per character.
- Each character resolves when progress passes `(i/len) x 0.7 + 0.15`, so letters lock left to right; unresolved ones show a random pick from letters, digits and `!@#$%&*`. Spaces are kept.
- Scroll variant: GSAP ScrollTrigger (`start:'top 80%'`, `once:true`) runs it for 1200ms and fades in the sub line 800ms later. Placeholder random glyphs are shown before it fires.
- Hover variant: `mouseenter` on `[data-scramble-hover]` runs it for 600ms.
- Counters: ScrollTrigger at 'top 85%' counts 0 to `data-count` over 2000ms with ease-out cubic; decimals use toFixed(2), integers use toLocaleString.
- Colour: resolved letters use `--accent`, scrambling letters use `--muted`.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `data-scramble` | text | Final headline text (scroll mode) |
| `data-trigger` | scroll | Only "scroll" is read for headlines |
| `data-scramble-hover` | text | Final text for a hover label |
| `data-count` | number | Counter target |
| duration | 1200 / 600 / 2000 ms | Scroll, hover, counter lengths |
| `chars` | A-Z a-z 0-9 !@#$%&* | Glyph pool |
| resolve window | 0.15 to 0.85 of time | Stagger of letter locking |
**Re-theme:** :root variables `--bg`, `--surface`, `--text`, `--muted`, `--accent` (#4aff8b green), `--border`. Headline uses JetBrains Mono, body Outfit; swap the font-family on `.scramble-headline`, `.hover-card h3`, `.counter-num`. A monospace font stops the width from jumping.
**Content needs:** Headlines of 2-4 short words (about 12-20 characters), 4 or so hover labels (one word), and 3-4 stats with numbers and a short label.
**Phone and accessibility:**
- Touch: no hover on phones, so hover labels never scramble (they stay readable). Scroll mode works.
- Reduced motion: not handled; check `prefers-reduced-motion` and print final text directly.
- Keyboard/focus: hover-only; no focus trigger. Not handled.
- Screen reader: the headline starts as random characters in per-letter spans with no aria-label, so assistive tech may read gibberish. Not handled; set aria-label to the real text.
- Flashing: letters change every frame for about 1.2s; no strobing of the whole screen, but sensitive users may find it busy.
**Performance notes:** innerHTML is rewritten every frame, which is fine for a few short strings but not for paragraphs. Needs GSAP + ScrollTrigger from cdnjs.
**Pairs well with:**
- odometer: both make numbers feel computed
- glitch-effect: same cyber tone, different trigger
- typewriter: alternative text-reveal for a hero
