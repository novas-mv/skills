---
name: view-transitions
title: View Transition Morphing
category: click-tap
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/view-transitions.html
---
# View Transition Morphing
**What it does:** Clicking a product card opens a detail panel with a fade and scale, and a small pill button expands into a larger info card.
**Use it for:**
- Product grids that open a quick-view without leaving the page
- A compact notification or status pill that expands into detail (the "dynamic island" idea)
- Keeping browsing flow smooth between a list and a detail
**Do not use it for:**
- Real page-to-page navigation (it does not do that)
- Cases where you need the card to physically travel into the detail (it does not; see odd note)
- Detail views needing deep links or a back button
**How it works:**
- Important: despite the name, the code never calls `document.startViewTransition`. Cards only get `view-transition-name` values (swatch-1 to swatch-3 from a `--vt-name` variable, plus `detail-image`), which do nothing on their own.
- Open: JS fills the overlay from a `products` object, adds `.open` (display flex), forces a reflow, adds `.visible`. The dark backdrop (rgba 0,0,0,.4 with 8px blur) fades in over 0.3s; the detail card goes from scale .9 and 20px down to scale 1 over 0.4s `cubic-bezier(0.16, 1, 0.3, 1)`.
- Close: click the backdrop or Close; removes `.visible`, then removes `.open` after 300ms.
- Pill morph: toggling `.expanded` changes max-width 180 to 500px, padding, radius (100px to 20px) and colours over 0.5s on the same easing. Layout mode switches (display none/block), so content swaps rather than animates.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `products` object | 3 entries | Name, price, gradient/image and description of each item |
| overlay fade | 0.3s | Backdrop speed |
| detail transition | 0.4s, scale .9 | Pop-in feel |
| backdrop | rgba(0,0,0,.4), blur 8px | Dimming |
| pill max-width | 180px to 500px | Collapsed and open widths |
| pill transition | 0.5s | Morph speed |
| grid columns | 3 (1 under 768px) | Card layout |
**Re-theme:** Light module. `:root` has `--bg` #fafafa, `--surface`, `--text`, `--muted`, `--accent` #e85d3a (tag, price, primary button), `--accent-light`, `--border`. Swatches are inline gradients. Font: Outfit.
**Content needs:** 3-6 products with a 1:1 image (or colour), name under 3 words, price, and about 120-160 characters of description.
**Phone and accessibility:**
- Touch: works with click; grid becomes one column at 768px.
- Reduced motion: not handled.
- Keyboard/focus: not handled. Cards and the pill are divs with inline onclick, no tabindex, no Escape to close, no focus trap, no `aria-modal`. Needs work before real use.
- Overlay does not lock page scroll (not handled).
**Performance notes:** Backdrop blur on a full-screen layer can be costly on low-end phones. Otherwise light.
**Pairs well with:**
- `dynamic-island`: the full version of the pill idea
- `flip-cards`: another card-to-detail pattern
- `particle-button`: celebrate the "Add to bag" click
