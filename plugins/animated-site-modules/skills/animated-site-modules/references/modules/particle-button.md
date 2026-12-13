---
name: particle-button
title: Particle Explosion Button
category: click-tap
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/particle-button.html
---
# Particle Explosion Button
**What it does:** Clicking a button throws out a burst of dots, confetti strips, or an expanding ring from its centre.
**Use it for:**
- Confirming a form submit, subscribe or add-to-cart
- A celebratory moment on a main call to action
- Making a pricing or signup button feel tactile
**Do not use it for:**
- Destructive actions (the demo puts confetti on "Delete", which sends the wrong signal)
- Buttons clicked repeatedly (spam creates many elements)
- Serious or regulated contexts (finance, health)
**How it works:**
- No GSAP, no canvas. Each click creates DOM elements, `position: fixed`, at the button's centre, then animates them with a CSS transition set after a forced reflow.
- Particles: 20 dots (8px), random angle, travel 40-120px, lifted 40px up, ending at scale 0 and opacity 0 over 0.6s `cubic-bezier(.16,1,.3,1)`. Removed after 700ms.
- Confetti: 30 strips (6x12px) in a 6-colour array, horizontal spread +/-100px, rise 60-180px, random rotation up to 720deg, 0.8s, removed after 900ms.
- Ring: one 10px circle grows to 120px over 0.5s, fades out after 200ms, removed after 600ms.
- The mode is chosen per button with `data-type` ("particles", "confetti", "ring") and `data-color`. The button itself scales to 0.95 on `:active`.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `data-type` | particles / confetti / ring | Which effect a button fires |
| `data-color` | e.g. #4f46e5 | Colour of dots and ring (not confetti) |
| particle count | 20 | Dots per click (loop in `spawnParticles`) |
| confetti count | 30 | Strips per click |
| travel distance | 40 + random 80 px | Dot spread |
| confetti `colors` array | 6 hex values | Confetti palette |
| ring end size | 120px | Final ring diameter |
**Re-theme:** `:root` has `--bg`, `--text`, `--muted`, `--accent` (#4f46e5, primary button), `--border`. The danger (#e85d3a) and success (#22c55e) buttons are hardcoded classes. Pass the same colour in `data-color` as the button fill. Font: Outfit.
**Content needs:** A button with a short label under 3 words. No images.
**Phone and accessibility:**
- Touch: works on tap (click event). Particles are fixed to the viewport, so they stay put if the page scrolls mid-effect.
- Reduced motion: not handled. Add a check and skip the spawn.
- Keyboard/focus: a real `button`, so Enter and Space also fire the effect from the element centre. No focus style defined (browser default only).
- Particles have `pointer-events: none` and are unannounced, which is fine.
**Performance notes:** Up to 30 DOM nodes created and removed per click, with a forced reflow per node. Fine for occasional use; rapid clicking stacks effects (no guard).
**Pairs well with:**
- `view-transitions`: pair with the add-to-bag action
- `odometer`: a counter that rises after the click
- `magnetic-grid`: another tactile cursor-based effect
