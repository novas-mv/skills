---
name: text-mask
title: Text Mask Reveal
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/text-mask.html
---
# Text Mask Reveal
**What it does:** A giant outlined headline sits on a dark screen and fills with a colour gradient from the bottom up as the visitor scrolls.
**Use it for:**
- Revealing a hero or chapter headline as a single big statement
- Making visitors scroll before seeing the main message
- A brand moment between two content sections
- A short slogan or product name shown full-screen

**Do not use it for:**
- Long headlines or sentences (it is sized for 1 to 2 short words)
- Content people need to read right away (the text is only an outline until scrolled)
- Pages where the scroll-linked fill would hide the key message from skimmers

**How it works:**
- Section is `min-height: 300vh`; inside it a `position: sticky; top: 0` panel holds everything for the whole scroll.
- Two copies of the same text: an outlined one (`color: transparent`, 2px `-webkit-text-stroke` at 15% opacity) and a filled copy on top.
- The filled copy uses `background-clip: text` with an inline SVG gradient (gold tones) as the fill.
- GSAP animates the filled layer's `clip-path` from `inset(100% 0 0 0)` to `inset(0% 0 0 0)`, `ease: 'none'`, `scrub: 0.3`, start `top top`, end `60% bottom`.
- A subtext block fades in via a second scrubbed tween, `55% top` to `70% top`.
- The "video" background is only an animated CSS gradient div (`shiftBg`, 8s loop). The comment says video, but no video element exists.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `.mask-section` min-height | `300vh` | Total scroll length of the effect |
| `.mask-text` font-size | `clamp(60px, 15vw, 220px)` | Headline size (set on both copies, keep them equal) |
| `-webkit-text-stroke` | `2px rgba(240,237,232,0.15)` | Outline thickness and strength |
| `clipPath` end/`end` | `60% bottom` | How soon the fill completes |
| `scrub` | `0.3` | Smoothing lag on the fill |
| subtext trigger | `55% top` to `70% top` | When the caption appears |
| `background-image` (SVG data URI) | gold gradient `#c8a97e`, `#e8d5b5`, `#a07850` | Fill colours, or swap in a real image/video frame URL |

**Re-theme:** `--bg` (page and overlay), `--text`, `--muted` (labels, subtext), `--accent` (links, tag). The fill gradient is hardcoded hex inside the data URI, so edit those three stops to match the brand. Font is Outfit (weight 800 for the mask); change `font-family` on `body` and keep a heavy weight so the fill shows.

**Content needs:** A headline of 1 to 3 words, ideally under 14 characters per line, in caps, two lines max. One caption sentence (under 25 words) and one link label. Optionally a looping muted video or image for the background.

**Phone and accessibility:**
- Touch: works with finger scroll; `100dvh` and clamp sizing adapt. Long words can overflow at 60px minimum, so test the word length.
- Reduced motion: not handled. Scrub tweens and the pulsing background run regardless.
- Screen readers: the text is duplicated in two divs, so it reads twice. Not handled (add `aria-hidden` on the outline copy).
- Contrast: the outline is 15% opacity, so the headline is nearly invisible before reveal. Not handled.
- Keyboard: no interactive parts beyond the caption link.

**Performance notes:** Animating `clip-path` repaints a large area each frame. The infinite background-position animation also repaints. Keep any real video short and compressed.

**Pairs well with:**
- `zoom-parallax`: both are full-screen sticky "moments", good back-to-back with a calm section between.
- `color-shift`: a palette change right after the reveal makes the next chapter feel new.
- `kinetic-marquee`: a moving text band after the reveal keeps the type theme going.
