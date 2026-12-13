---
name: mesh-gradient
title: Mesh Gradient
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/mesh-gradient.html
---
# Mesh Gradient
**What it does:** A canvas background of soft coloured glows that slowly drift and blend, like a lava lamp, behind your content.
**Use it for:**
- A hero or CTA section background with no images
- Pricing or signup sections that need atmosphere
- Giving a dark brand site a premium, living feel
- Behind a glass-style button or card
**Do not use it for:**
- Pages with heavy text directly on the colour (contrast shifts as blobs move)
- Light-themed brands without editing (the base is hard-coded near-black)
- Several sections at once on low-power phones
**How it works:**
- `initMesh(canvas, colors, speed)` makes one blob per colour with a random start (0-1), random velocity, and radius 0.3-0.5 of the larger canvas side.
- Each frame (requestAnimationFrame): fill the canvas #0a0a0b, then for each blob draw a radial gradient from its colour to transparent with `globalCompositeOperation='lighter'` (additive blend).
- Blobs move by `vx/w` per frame and bounce when they pass -0.2 or 1.2, so some wander slightly off-screen.
- Canvas size is set to 2x the element size on load and on window resize (a fixed 2, not devicePixelRatio).
- The demo passes 4 rgba colours (gold .25, teal .2, mauve .2, blue .15) and speed 0.4.
- Content sits above at z-index 2. No GSAP is used.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| colors array | 4 rgba values | Blob colours and strength (alpha) |
| speed | 0.4 | Drift speed |
| radius | .3 + random x .2 | Blob size (fraction of canvas) |
| canvas scale | 2x | Resolution |
| base fill | #0a0a0b | Background behind blobs |
| bounce limits | -0.2 / 1.2 | How far off-screen blobs roam |
**Re-theme:** Pass your brand colours as rgba strings in the `initMesh` call (keep alpha 0.15-0.3). Change the hard-coded base fill #0a0a0b in the draw function to your background; the page variables are `--bg`, `--text`, `--muted`, `--accent`. CSS for `.variants` grids exists but no variants are in the markup.
**Content needs:** A short headline (under 8 words), one or two lines of copy, and one button. White or near-white text.
**Phone and accessibility:**
- Touch: works; no interaction needed. Canvas at 2x on a tall phone section uses a lot of pixels.
- Reduced motion: not handled; the loop runs forever. Draw one frame and stop when the user prefers reduced motion.
- Keyboard/focus: none needed.
- Screen reader: canvas is decorative, not hidden with aria-hidden. Not handled.
- No flashing; changes are slow and soft.
**Performance notes:** Full-canvas fillRect per blob per frame is heavy at 2x on large or retina screens. The loop never pauses when scrolled off-screen or when the tab is hidden (only rAF throttling); pause with IntersectionObserver. Resize sets canvas size but does not clear blob data.
**Pairs well with:**
- text-mask: headline shape on top of the glow
- cursor-reactive: pointer-driven detail above an ambient base
- particle-button: a CTA that fits the dark atmospheric look
