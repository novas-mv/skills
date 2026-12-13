---
name: accordion-slider
title: Accordion Slider
category: cursor-hover
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/accordion-slider.html
---
# Accordion Slider
**What it does:** A row of narrow image strips where the hovered (or clicked) strip widens and reveals its number, heading and text, while the others stay thin.
**Use it for:**
- Showing 4-6 services, case studies or portfolio items in the space of one hero image
- A "how we work" or process walk-through (the vertical variant)
- Dense image galleries where each item has a short caption
**Do not use it for:**
- Long copy, forms or anything the visitor must read in full (the text is clipped to about 30 characters per line)
- Pages where most traffic is on touch devices and hover is the only trigger you rely on
- More than 6 items (strips become too thin to recognise)
**How it works:**
- Pure CSS, no GSAP. Each panel is `flex: 1`; on `:hover` or `.active` it becomes `flex: 5`, animated with `transition: flex 0.6s cubic-bezier(0.16, 1, 0.3, 1)`.
- Background image sits in `.panel-bg` and scales to 1.05 on open (0.6s, same easing).
- Collapsed strips show a vertical label (`writing-mode: vertical-rl`); it fades out on open. Number, h3 and description fade and slide up 8-10px with staggered delays (0.1s, 0.15s, 0.2s).
- A small script moves the `.active` class to the clicked panel (the first panel starts active). That is the click-to-lock for touch.
- Vertical variant: panels go from `height: 60px` to `240px` over 0.5s; the label swaps from a left-aligned title to a bottom-left heading and paragraph.
- Below 768px the horizontal row stacks into a column: 60px collapsed, 280px open.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `.accordion` height | `70vh`, min 400px, max 600px | Height of the row |
| `.accordion` gap | 8px | Space between strips |
| open flex | 5 (closed 1) | How wide the open strip is relative to closed ones |
| panel radius | 16px (vertical 14px) | Corner rounding |
| open height (vertical) | 240px (closed 60px) | Vertical variant sizes |
| transition | 0.6s, cubic-bezier(0.16,1,0.3,1) | Speed and feel |
| `.panel-overlay` gradient | 0.85 to 0.2 to 0 black | Text legibility scrim |
**Re-theme:** Colours come from `:root` variables `--bg`, `--surface`, `--text`, `--muted`, `--accent` (#e85d3a), `--border`. `--accent` colours the panel number. The scrim hardcodes rgba(10,10,11,...) so change it with `--bg`. Font is Outfit (Google Fonts link); swap the `font-family` on `body`.
**Content needs:** 4-6 images (the demo uses 800x600, 4:3, cropped with `cover`), each with a one-word label, a heading under 4 words, and a description under about 120 characters.
**Phone and accessibility:**
- Touch: hover does not exist, so the click handler is the only trigger; it works but there is no way to close a panel again. Mobile layout is handled by the stacked column.
- Reduced motion: not handled.
- Keyboard/focus: not handled. Panels are plain divs with no tabindex, role or key handler, and no focus style.
- Text lives in the DOM so screen readers can read it, but hidden state is only opacity, so all panels are read.
**Performance notes:** Animating `flex` and `height` triggers layout on every frame, fine for 5 panels but do not go much higher. Images are CSS backgrounds, so no lazy loading.
**Pairs well with:**
- `flip-cards`: another way to reveal detail on hover
- `text-mask`: a headline reveal above the strips
- `sticky-stack`: use the accordion as one stop in a longer story
