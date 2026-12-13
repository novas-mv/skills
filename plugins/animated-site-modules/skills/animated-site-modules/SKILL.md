---
name: animated-site-modules
description: >
  A library of 30 animated website effects to use as inspiration and as build recipes: scroll
  reveals, sticky stacks, parallax, horizontal galleries, cursor and hover effects, 3D cards,
  click effects, counters, nav pills and docks, marquees, gradient backgrounds, text scramble,
  typewriter, glitch. Use whenever someone designs or builds a website, landing page, hero,
  feature section, pricing page or portfolio and wants it to "move", feel "premium", "cinematic",
  "interactive" or "alive"; asks which animation or effect to use for a goal; wants a mockup
  that shows motion; or asks to re-theme or adapt one of these effects to a brand. Not for
  product videos or MP4 clips (use product-motion for those).
---

# Animated site modules

30 live-page effects, each distilled into a short recipe: what it does, when to use it, when not
to, how it works, what to change, how to re-theme it, and what breaks on phones or for people who
need less motion. The effects come from the MIT-licensed
[cinematic-site-components](https://github.com/robonuggets/cinematic-site-components) library by
Jay from RoboLabs (RoboNuggets). Every entry links to the exact source file, pinned to one commit.

## How to use this skill

1. **Start from the goal, not the effect.** Open `references/catalog.md`. It lists the effects by
   what the page needs to do ("introduce the product", "walk through features", "build trust",
   "make the call to action pop").
2. **Pick one hero effect per page, at most two.** Read `references/guidelines.md` for the pairing
   and budget rules before you combine anything.
3. **Open the entry** in `references/modules/<name>.md` for the chosen effects. It tells you the
   content you need, the knobs, and the re-theme variables.
4. **Show it before you commit.** Link the live preview (below) so the person can see the real
   motion. For a design decision, show the options side by side first, then ask.
5. **Build from the recipe, not by pasting a demo.** Re-implement the effect in the project's own
   stack and tokens (see "Adapting" below). Keep credit to the source in a code comment.

Live gallery of all 30 (click a card for the full demo):
https://raw.githack.com/robonuggets/cinematic-site-components/master/index.html
(It may show a "One more step" notice; click "Open the page". It runs only in the browser.)

## Adapting to a project

- **Use the project's tokens.** The demos use plain CSS variables (`--bg`, `--text`, `--accent`,
  `--muted`). Map them to the project's colour and type tokens. Never ship the demo's dark gold
  palette or Outfit font by accident.
- **Match the stack.** The demos use GSAP + ScrollTrigger from a CDN, vanilla JS. In React or
  similar, wrap the same GSAP calls in the framework's effect hook and clean up the triggers on
  unmount. In a plain site, load GSAP once and share it.
- **Every effect needs a still fallback.** Add `prefers-reduced-motion` handling (show the end
  state, no scrub, no loop) and a phone plan. Many demos do not handle either; each entry says
  which.
- **Real content only.** Copy and images must come from the brand or product. Do not leave demo
  text such as "REVEAL" or "DEPTH".

## Boundaries

- Output is a web page effect. For a rendered clip or MP4 of a product flow, use `product-motion`.
- Do not copy the whole source of a demo into a repo without keeping the MIT licence notice and
  credit. Prefer re-implementing from the entry.
- The library is a snapshot. If the upstream repo changes, the pinned commit in each entry's
  `source` link still shows what the entry was written from.

## Files

- `references/catalog.md`: all 30 by goal and by category
- `references/guidelines.md`: choosing, pairing, budgets, accessibility, performance
- `references/modules/*.md`: one entry per effect
