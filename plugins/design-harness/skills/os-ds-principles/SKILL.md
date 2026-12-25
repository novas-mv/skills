---
name: os-ds-principles
description: Use when reviewing or proposing a UI layout, spacing, type, colour, forms, or buttons, to check it against the os-ds practical UI principles (interaction cost, Fitts's and Hick's laws, Gestalt grouping, measure and leading, neutral-heavy colour, contrast, elevation, forms, buttons).
---

# os-ds design principles

The judgment layer behind the os-ds design system. Source: *Practical UI*, 2nd edition, distilled in the os-ds gem at `docs/practical-ui-principles.md`. Use these as review lenses. Where a value is measurable, the project's gate may enforce it.

## The laws

- **Interaction cost:** effort is looking, scrolling, clicking, reading, waiting, and thinking. Lower is easier. Prefer an inline control over a modal, and a stepper over a dropdown plus scroll.
- **Fitts's Law:** bigger and closer targets are faster. Primary and mobile actions get a large target (48px). Dense desktop rows may use the base 36px.
- **Hick's Law:** decision time grows with the number of choices. Give a clear default. Disclose detail progressively.
- **Gestalt grouping:** proximity, then similarity, then alignment, then a container. Use spacing before boxes. Do not box every group (no box-in-box).

## Typography

- **Line length:** about 45 to 90 characters. The measure shrinks as text grows (about 90 for small body, 45 for display).
- **Line height:** set absolute leading on a 4pt grid. The ratio falls as size grows. Body is at least 1.5.

## Colour

- **Neutral-heavy:** most of the UI is neutral. Saturation signals importance. Use one accent. Put status in semantic colours.
- **Contrast:** 4.5:1 for small text, 3:1 for large text (24px, or 18px bold), and for control fills and borders.
- **About two elevations:** a raised level and an overlay level are usually enough.

## Layout and forms

- **Forms:** one column, labels above the field. No placeholder used as a label. Validate inline rather than disabling the submit button.
- **Buttons:** one primary action per view. Avoid disabled buttons, because they hide why. Show the reason instead.

## How to use

In the design harness this runs in layer 2, right after the UI-shape skill (anti-ui-slop by default, or impeccable) proposes the layout: it proposes, these rules measure. They win where the two disagree. Measurable rules on shipped code are enforced by hallmark.


When reviewing a proposal, name the law that the layout breaks, quote the element, and propose the fix. Keep to one or two findings per review, the most important ones.
