---
name: gradient-stroke
title: Gradient Stroke
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/gradient-stroke.html
---
# Gradient Stroke
**What it does:** Giant display text filled with a multi-colour gradient that flows endlessly along the letters.
**Use it for:**
- A brand name or hero word as a colourful accent
- Section divider words between content blocks
- Big stat or keyword highlight
- Adding colour movement to an otherwise dark, quiet page
**Do not use it for:**
- Body text or small sizes (the gradient hurts legibility)
- Text on a busy or coloured background
- Brands with strict single-colour logo rules
**How it works:**
- Pure CSS, no JavaScript. The text has a `linear-gradient` background clipped to the letters with `background-clip:text` and a transparent fill.
- Variant 1 ("OUTLINE"): a 90deg gradient of six colours (first and last the same), `background-size:300% 100%`, animated by `gradientMove 6s linear infinite` from 0% to 300%, which loops seamlessly.
- Variant 2 ("GRADIENT"): a 135deg four-colour gradient at 200% size, shifting with `gradShift 4s ease infinite` back and forth.
- Code oddity: the "outline" sets a 2px `-webkit-text-stroke` but the colour is transparent, so it likely renders as a filled gradient, not a thin outline. For a true outline you need a solid stroke colour or a clipped inner hole.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| gradient stops | #c8a97e, #5eadb5, #a8748e, #e85d3a, #4f46e5 | Colours (inline in each rule) |
| `gradientMove` duration | 6s linear | Flow speed, variant 1 |
| `gradShift` duration | 4s ease | Sweep speed, variant 2 |
| background-size | 300% / 200% | How stretched the gradient is |
| font-size | clamp(60px,14vw,200px) | Text size |
| stroke width | 2px | Outline width (see oddity above) |
| letter-spacing | -.05em | Tightness |
**Re-theme:** There are no gradient variables: only `--bg`, `--text`, `--muted` on :root. Replace the colour list inside the two `linear-gradient(...)` rules with brand colours (keep first and last identical in the flowing one so it loops). Font Outfit at weight 800.
**Content needs:** One word, 5-9 characters, in capitals; heavy font weight (800) so the gradient shows.
**Phone and accessibility:**
- Touch: no interaction needed; scales with `clamp`. A 9-letter word at 14vw may overflow narrow phones; test.
- Reduced motion: not handled; the gradients animate forever.
- Keyboard/focus: none needed.
- Screen reader: real text, so read normally.
- Contrast: moving colours cross dark/light stops, so check the weakest stop against the background. No flashing.
**Performance notes:** Animating background-position on large text repaints every frame (not GPU-composited); use one or two instances per page.
**Pairs well with:**
- text-mask: another display-type treatment
- mesh-gradient: complementary colour motion behind it
- svg-draw: line-art sections with the same refined feel
