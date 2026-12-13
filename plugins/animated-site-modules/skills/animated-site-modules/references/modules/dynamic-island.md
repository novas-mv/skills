---
name: dynamic-island
title: Dynamic Island
category: click-tap
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/dynamic-island.html
---
# Dynamic Island
**What it does:** A small pill fixed at the top of the page that shows a status line and, when tapped, grows into a card listing notifications.
**Use it for:**
- A compact status or announcement bar (launch news, offer, live status)
- SaaS or dashboard sites with alerts to surface without a modal
- A mini-menu that opens from the top centre
- Showing state changes (download, payment, error) with colour
**Do not use it for:**
- Primary site navigation on a marketing site (it only holds a few lines)
- Long or important content that must always be visible
- Pages with a fixed header already sitting at the top centre
**How it works:**
- `.island` is `position:fixed` top 16px, centred, pill-shaped (`border-radius:100px`, `max-height:44px`).
- Clicking toggles `.expanded`: radius 20px, `max-height:280px`, padding 20x24, column layout, width 320px. Hidden label swaps for the list.
- The morph is one CSS transition: `all .5s cubic-bezier(.16,1,.3,1)`. No GSAP.
- `setIsland(text,color)` collapses the island, changes the dot colour and label, and runs a 0.3s scale pulse (1 to 1.05 to 1) via `islandPulse`.
- The dot "breathes" with a 2s opacity loop (0.6 to 1).
- Quirk: the expanded state uses both `margin-left:-160px` and the base `translateX(-50%)`, which looks like it shifts the card left of centre; check visually and drop one.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `--accent` | #4f46e5 | Dot colour and heading highlight |
| collapsed max-height | 44px | Pill height |
| expanded width / max-height | 320px / 280px | Open card size |
| top offset | 16px | Distance from top |
| transition | .5s cubic-bezier(.16,1,.3,1) | Morph speed |
| `.island-dot` animation | 2s | Breathing speed |
| status list | 3 `.island-item` rows | Edit text and dot colours inline |
**Re-theme:** Variables `--bg`, `--text`, `--muted`, `--accent`, `--border` on :root. The pill background (#1a1a1f) and border (#2a2a30) are hard-coded in `.island`; change them to match brand surfaces. Font Outfit.
**Content needs:** A label under about 25 characters (collapsed) and 2-4 list items of one short line each, with a status colour per item.
**Phone and accessibility:**
- Touch: works on tap; pill is about 44px tall which is an acceptable target; 320px open width fits phones.
- Reduced motion: not handled (dot pulses forever, morph always animates).
- Keyboard: the island is a div with an inline onclick, so it cannot be focused or opened by keyboard. Not handled; use a button with aria-expanded.
- Screen reader: label changes are not announced (no aria-live). Not handled. Collapsed content is display:none, which is fine.
**Performance notes:** Animating max-height/padding triggers layout, but it is one small element so cost is low.
**Pairs well with:**
- dock-nav: top pill plus bottom dock gives an app-like frame
- mesh-gradient: soft living background behind the pill
- magnetic-grid: playful hover feel for the cards below
