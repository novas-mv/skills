---
name: flip-cards
title: 3D Flip Cards
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/flip-cards.html
---
# 3D Flip Cards
**What it does:** Cards rotate 180 degrees on hover (or tap) to show a different back face with more detail.
**Use it for:**
- Service or feature cards: teaser on the front, detail on the back
- Team bios (photo front, role and bio back)
- Pricing tiers or "what's included" summaries
**Do not use it for:**
- Content the visitor needs to compare side by side (they can only see one face per card)
- Long text on the back (fixed 320px height, no scroll)
- Critical info that must be visible without interaction
**How it works:**
- Pure CSS 3D, no GSAP. `.flip-card` has `perspective: 800px` and height 320px; `.flip-inner` has `transform-style: preserve-3d` and a 0.6s `cubic-bezier(.16,1,.3,1)` transition.
- Front and back are absolutely stacked with `backface-visibility: hidden`; the back is pre-rotated 180deg on the Y axis.
- `.flip-card:hover .flip-inner` and `.flip-card.flipped .flip-inner` both rotate `rotateY(180deg)`.
- Inline `onclick="this.classList.toggle('flipped')"` gives tap support. Note on desktop hover and click can fight: a hovered then clicked card stays flipped after the mouse leaves.
- Grid: `repeat(auto-fit, minmax(260px, 1fr))` with 20px gap, so it reflows without a media query.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `perspective` | 800px | Depth of the 3D effect (lower is more dramatic) |
| card height | 320px | Fixed height of every card |
| transition | 0.6s cubic-bezier(.16,1,.3,1) | Flip speed and feel |
| card radius | 20px | Corner rounding |
| grid min width | 260px | When columns wrap |
| rotation | `rotateY(180deg)` | Use `rotateX` for a vertical flip (also change the back's pre-rotation) |
**Re-theme:** This is the light module. `:root` has `--bg` #f5f3ef, `--surface` #fff (front face), `--text`, `--muted`, `--accent` #4f46e5 (back face background), `--border`. White text on the back is hardcoded, so check contrast against a new `--accent`. Font: Outfit.
**Content needs:** 3-6 cards. Front: an icon or image, a title under 3 words, a line under 30 characters. Back: a title and about 150-200 characters of text, plus an optional link.
**Phone and accessibility:**
- Touch: tap toggles the flipped class, which works. Cards cannot be unflipped except by tapping again; that is fine.
- Reduced motion: not handled.
- Keyboard/focus: not handled. Cards are divs with no tabindex or role, so keyboard users never reach the back. The "Learn more" text on the back is a div, not a link.
- Both faces stay in the DOM, so screen readers read both.
**Performance notes:** Cheap (transform only). Avoid blur or heavy shadows on faces inside 3D transforms.
**Pairs well with:**
- `accordion-slider`: alternative hover-to-reveal for image-led content
- `spotlight-border`: another card-grid treatment
- `sticky-cards`: cards that stack on scroll before they flip
