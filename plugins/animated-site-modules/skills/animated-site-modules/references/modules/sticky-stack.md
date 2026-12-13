---
name: sticky-stack
title: Sticky Stack Narrative
category: scroll
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/sticky-stack.html
---
# Sticky Stack Narrative
**What it does:** A product mockup stays pinned on the left while feature cards scroll past on the right, and the mockup swaps its content to match the card in view.
**Use it for:**
- Walking through 3 to 5 product features next to a live visual
- Explaining a service, process or security story step by step
- Landing-page feature sections that need a "see it while you read it" feel
- Showing different screens of one app without tabs

**Do not use it for:**
- Long lists of features (more than about 6 cards gets slow to scroll)
- Pages where the visual needs to be large and full-width
- Content with no meaningful visual to pin

**How it works:**
- Two-column CSS grid (`1fr 1fr`, 48px gap). Left column `.stack-visual` is `position: sticky; top: 120px`.
- Each `.feature-card` gets its own ScrollTrigger: `start: 'top 60%'`, `end: 'bottom 40%'`, with `onEnter` and `onEnterBack` calling `activate(n)`.
- `activate` only toggles an `active` class on the matching card and on the matching `.mockup-state` (matched by `data-feature` / `data-state` numbers).
- All the motion is CSS: cards go from `opacity: 0.35` to 1 with a 0.4s `cubic-bezier(0.16,1,0.3,1)`; mockup states cross-fade in 0.5s. No scrub, no pin.
- Mockup states are absolutely positioned inside the mockup body, which is `min-height: 340px`.

**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| ScrollTrigger `start` / `end` | `top 60%` / `bottom 40%` | When a card counts as "current" |
| `.stack-visual` top | `120px` | Sticky offset from the top of the viewport |
| `.stack-container` columns / gap | `1fr 1fr` / `48px` | Layout split |
| `.stack-features` gap | `48px` | Scroll distance between cards |
| `.feature-card` inactive opacity | `0.35` | How dim non-current cards are |
| `.mockup-body` min-height | `340px` | Height of the pinned visual |
| `max-width` of `.stack-section` | `1100px` | Overall width |

**Re-theme:** `--bg`, `--surface` (cards, mockup), `--text`, `--muted`, `--accent` (active border, numbers, buttons), `--accent-light` (soft fill), `--border`. The mockup's dots and `#f5f5f7` bar are hardcoded. Font is Outfit.

**Content needs:** 3 to 5 cards, each with a number, a heading under 6 words, and 1 to 2 sentences. One matching visual state per card (screenshot, chart or UI panel), same aspect ratio. Card and state counts must match.

**Phone and accessibility:**
- Touch: under 768px the grid becomes one column and the visual becomes `position: relative`, so it no longer pins. The state swap still fires, but the visual scrolls away and the link between card and visual is lost.
- Reduced motion: not handled, though motion here is only fades and a 10px shift.
- Keyboard and screen readers: all states are in the DOM, so hidden states are still read out. Not handled (add `aria-hidden` to inactive states).
- Active card is shown by opacity only; the 0.35 dimming lowers text contrast on inactive cards.

**Performance notes:** Light. One ScrollTrigger per card and class toggles only. Avoid very large images in mockup states.

**Pairs well with:**
- `sticky-cards`: use it for the process section that follows the feature walkthrough.
- `spotlight-border`: adds a cursor-lit edge to the feature cards.
- `odometer`: animates the metric numbers shown in the mockup states.
