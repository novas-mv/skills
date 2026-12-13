---
name: zoom-parallax
title: Layered Zoom Parallax
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/zoom-parallax.html
---
# Layered Zoom Parallax
**What it does:** A huge headline rushes toward the viewer and fades out while soft background shapes drift, then a product card fades in at the centre, like flying through layers.
**Use it for:**
- A dramatic brand or product-launch intro
- Leading into a single call to action after a story
- A "journey into the product" transition between sections
- Giving a flat dark page a sense of depth

**Do not use it for:**
- Pages where people want fast access to content (it costs 500vh of scrolling)
- Long or detailed headlines (one word works best)
- Content-heavy product cards (the card sits over a busy moving scene)

**How it works:**
- `.zoom-section` is `height: 500vh`; inside is a `position: sticky; top: 0` panel with `perspective: 1000px` and four absolutely positioned layers.
- All tweens are `ease: 'none'` with `scrub: true`, driven by the section:
  - Background layer: scale 1 to 1.15 across the whole section (slowest).
  - Mid shapes layer: scale 1 to 1.6 and y 0 to -100.
  - Foreground headline: scale 1 to 6 and opacity 0.9 to 0, from `top top` to `50% top`.
  - Product card: opacity 0 to 1 and scale 0.85 to 1 from `40% top` to `60% top`, then opacity back to 0 from `75% top` to `90% top`.
- Layers use `will-change: transform`; the glow shapes are radial gradients, not images.
- Possible bug: the card's fade-out is a second `fromTo` on the same element starting at opacity 1, which likely renders at load and shows the card before it should appear. Test it; fix by using `.to` or `immediateRender: false`.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `.zoom-section` height | `500vh` | Total scroll length |
| Headline end scale | `6` | How far the headline zooms |
| Mid layer scale / y | `1.6` / `-100` | Midground drift |
| Background scale | `1.15` | Background drift |
| Product fade-in | `40%` to `60% top` | When the card arrives |
| Product fade-out | `75%` to `90% top` | When it leaves |
| `perspective` | `1000px` | Depth feel (little effect since only scale is used) |
| `.shape` opacity | `0.15` | Strength of glows |

**Re-theme:** `--bg`, `--text`, `--muted`, `--accent` (headline accent, button, tag). Glow shape colours `#6a7fff` and `#ff6a8a` and the card colours `#111114` / `#222228` are hardcoded. Swap the shapes for brand photos or illustrations if wanted.

**Content needs:** One headline word or very short phrase (under 8 characters is ideal), one product card with a heading, 1 to 2 sentences and one button. Optional: brand images in place of shapes.

**Phone and accessibility:**
- Touch: shapes 1 and 3 are hidden under 768px. The details grid becomes one column. The scale-6 text can overflow on small screens (clipped by `overflow: hidden`, so it just crops).
- Reduced motion: not handled. This is a strong zoom, so offer a static version.
- Screen readers: the headline and card are always in the DOM, so a hidden card is still readable. Not handled.
- Button inside the card is focusable even when the card is invisible (opacity 0). Not handled.

**Performance notes:** Large scaled layers (the background is `inset: -20%`) can strain low-end phones. Scaling text by 6x may blur if rasterised early. Keep the number of layers low.

**Pairs well with:**
- `text-mask`: another full-screen headline moment; place it elsewhere on the page.
- `mesh-gradient`: a moving gradient fits as the background layer.
- `curtain-reveal`: a different kind of reveal for a later section.
