---
name: horizontal-scroll
title: Horizontal Scroll Hijack
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/horizontal-scroll.html
---
# Horizontal Scroll Hijack
**What it does:** Vertical scrolling slides a row of cards sideways across the screen, with a small progress bar and "1 / 6" counter.
**Use it for:**
- A process or timeline with 4 to 8 steps
- A portfolio or case-study gallery
- Service lists where each item deserves its own card
- Replacing a carousel with scroll-driven movement

**Do not use it for:**
- Content people want to compare side by side or skim
- Very long lists (scroll length grows with the card count)
- Pages for audiences on slow or older phones

**How it works:**
- JS sets the section height to `cards * 100vh` (6 cards gives 600vh). A sticky `100dvh` panel holds a flex track.
- One GSAP tween moves the track: `x: -(track.scrollWidth - window.innerWidth)`, `ease: 'none'`, `scrub: 0.5`, `start: 'top top'`, `end: 'bottom bottom'`, `invalidateOnRefresh: true` so the distance is recalculated on resize.
- `onUpdate` writes the progress bar width and the counter text (`Math.ceil(p * count + 0.5)`).
- `onEnter` / `onLeave` (and the back versions) toggle a fixed progress bar's visibility.
- Cards are `clamp(300px, 40vw, 500px)` wide, `65vh` tall, with gradient backgrounds, a hover lift of 4px and a 1.04 background zoom.
- Possible bug: the section has `overflow: hidden`, which usually stops `position: sticky` working on the child, so the panel may scroll away instead of pinning. Test it; the fix is to remove `overflow: hidden` from `.h-scroll-section` (use `overflow: clip` or none).

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| section height | `cards * 100vh` (JS) | Scroll length per card |
| `scrub` | `0.5` | Smoothing lag |
| `.h-card` width | `clamp(300px, 40vw, 500px)` | Card size |
| `.h-card` height | `65vh` | Card height |
| `.h-scroll-track` gap | `32px` | Space between cards |
| track padding | `0 max(48px, 5vw)` | Side padding |
| progress bar width | `120px` | Size of the indicator |
| card hover | `translateY(-4px)`, bg `scale(1.04)` | Hover feel |

**Re-theme:** `--bg`, `--surface`, `--text`, `--muted`, `--accent` (numbers, progress fill), `--border`. Each card background is an inline `linear-gradient` style; replace with real images and keep the `.h-card-overlay` gradient for text legibility.

**Content needs:** 4 to 8 cards. Each: small label (number plus category), heading under 5 words, one sentence under 20 words, and a background image around 4:5 portrait (the card is about 500x650 on desktop).

**Phone and accessibility:**
- Touch: works with vertical swipe, but cards are at least 300px wide so only one shows at a time; the fixed progress bar sits near the bottom edge.
- Reduced motion: not handled. Lateral motion tied to scroll can be uncomfortable.
- Keyboard: no focusable controls; arrow and Page keys scroll the page and move the track, which is fine. Links inside cards would be offscreen until reached. Not handled.
- Section height is set once in JS and the card count is read at load. Adding cards later needs a refresh.
- Screen readers: content is all in the DOM in order, which works.

**Performance notes:** One transform tween on the track (`will-change: transform`). Large images in six cards will add weight; compress them.

**Pairs well with:**
- `drag-pan`: gives people with a mouse a drag alternative for the same card idea.
- `coverflow`: another way to show a card set when scroll hijack is too heavy.
- `color-shift`: change the page palette as the user leaves the gallery.
