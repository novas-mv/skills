---
name: split-scroll
title: Split Screen Scroll
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/split-scroll.html
---
# Split Screen Scroll
**What it does:** The screen is pinned in two halves; the left column scrolls its panels upward while the right column scrolls its panels the opposite way as the page scrolls.
**Use it for:**
- Comparisons such as problem and solution, or before and after
- Two parallel stories (strategy vs execution)
- A dual-track process where each step has a pair
- Portfolio pairs of work and result

**Do not use it for:**
- Content that needs to be read at its own pace (both sides move at once)
- Mobile-first pages (see the phone notes)
- More than 4 to 5 pairs

**How it works:**
- Section `height: 400vh`; sticky `100dvh` panel is a flex row of two `.split-col` (each `flex: 1`, `overflow: hidden`) with a 1px divider.
- Each column has an absolutely positioned inner list of 4 items, each `height: 100vh` with centred text and its own background colour.
- JS reads `itemH = window.innerHeight` once, with `count = 4`.
- Left: `gsap.to` y from 0 to `-(count-1) * itemH`. Right: `gsap.fromTo` y from `-(count-1) * itemH` to 0. Both `ease: 'none'`, `scrub: 0.3`, `start: 'top top'`, `end: 'bottom bottom'`.
- The two columns therefore always show a matching pair at the midpoint of each step: item 1 left with item 4 right, and so on, crossing in the middle.
- `will-change: transform` is on the inner lists.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `.split-section` height | `400vh` | Scroll length |
| `count` (JS) | `4` | Items per column (must match HTML) |
| `.split-item` height | `100vh` | Panel height (must equal `itemH`) |
| `scrub` | `0.3` | Smoothing lag |
| h3 font-size | `clamp(24px, 4vw, 40px)` | Heading size |
| item p max-width | `30ch` | Text width |
| `.left-1` to `.right-4` backgrounds | dark tinted hex | Panel colours |

**Re-theme:** Variables are `--bg`, `--text`, `--muted`, `--accent` (tag only), `--border` (divider). The eight panel colours (`.left-1` to `.right-4`) are hardcoded; set them to brand tints or replace with images. Font is Outfit.

**Content needs:** Two lists of 4 items each, with a heading of 1 to 2 words and a short line under 8 words. Left and right items should work as a contrasting pair, or as separate images.

**Phone and accessibility:**
- Touch: under 768px the sticky panel stacks columns vertically at 50vh each, but items stay `100vh` tall and travel distance still uses full window height, so each panel is half cropped and the text may sit off-screen. This is not handled correctly; use a simple stacked list on mobile.
- Resize: `itemH` is measured once on load and not refreshed, so resizing or mobile address-bar changes throw off alignment. Not handled.
- Reduced motion: not handled.
- Screen readers: reading order is left list then right list, which loses the pairing. Not handled.

**Performance notes:** Two transform tweens. Fine. Avoid heavy images in all 8 panels.

**Pairs well with:**
- `color-shift`: pairs a mood change with the move from split to normal flow.
- `horizontal-scroll`: a different multi-panel scroll-hijack; do not stack them back to back.
- `accordion-slider`: a lighter way to do side-by-side comparison on mobile.
