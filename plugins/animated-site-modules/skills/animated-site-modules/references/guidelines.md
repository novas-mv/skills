# Guidelines

These are working rules for choosing and combining the effects. They are our guidance, not part
of the upstream library. Entries in `modules/` hold the facts read from each effect's code.

## Choose

1. **Name the job first.** "Introduce", "explain", "prove", "convert". Pick the effect that does
   that job (see `catalog.md`). If you cannot name the job, you do not need the effect.
2. **One hero effect per page. A second only if it works on a different input.** A scroll effect
   plus a hover effect is fine. Two scroll-pinned effects back to back wear people out.
3. **Match the effect to the brand's voice.** Calm and trustworthy: curtain-reveal, color-shift,
   sticky-stack, odometer. Playful: magnetic-grid, particle-button, dock-nav. Edgy: glitch-effect,
   text-scramble. If the brand is a bank, skip the edgy ones.
4. **Match the effect to the content.** Short headlines suit text effects. Real photos suit
   galleries and reveals. Do not stretch thin content over a long pinned scroll.

## Combine

- A pinned scroll section (sticky-stack, sticky-cards, horizontal-scroll, zoom-parallax) needs
  plain, unpinned space before and after it.
- Ambient effects (mesh-gradient, kinetic-marquee) are backgrounds. Keep them behind content and
  low contrast. Do not put text effects on top of them.
- Keep one accent colour across all effects on a page. Map every demo's `--accent` to it.
- Cursor effects only help on mouse devices. Never put essential content behind a hover.

## Accessibility (apply to every effect)

- Honour `prefers-reduced-motion`: show the finished state, stop loops, no scrubbed motion.
- Flashing and fast glitching can harm some people. Do not flash more than three times in a
  second. Keep glitch and scramble short and rare.
- Animated or typed text still needs the real text in the page for screen readers (use a label or
  visually hidden copy when the visible text changes).
- Anything you hover must also work with the keyboard and with touch.
- Contrast must still pass on the final frame, not just the demo's dark theme.

## Phone

- Hover-only effects need a tap version or a static fallback.
- Pinned scroll on phones can fight the browser's address bar. Use `100dvh`-style heights and test
  on a real device.
- Drag-to-pan and horizontal hijack can trap scroll. Always leave an exit.

## Performance

- Animate `transform` and `opacity`. Avoid animating width, height or top/left.
- Compress images before putting them in galleries. Limit counts of particles, trail images and
  blobs.
- Load GSAP once. Kill triggers when leaving a view in single-page apps.

## Showing options to a designer

- Show 2 to 3 effects as side-by-side mockups (or link the live preview cards), then ask. Do not
  ask from text alone.
- Say what real content each option needs, so the choice is honest.

## Known problems in the upstream demos

Found by reading the code (not by running it). Do not copy these when you re-implement.

- Every demo has a fixed RoboNuggets credit bar at the bottom. Leave it out of your page. Keep
  credit in a code comment and keep the MIT notice if you copy any source.
- `horizontal-scroll`: the section has `overflow: hidden`, which probably stops the pin.
- `zoom-parallax`: a second tween probably shows the product card at load.
- `split-scroll`: item height is measured once, and the phone layout heights do not match.
- `view-transitions`: does not use the browser's View Transitions API. It fakes the morph in CSS.
- `gradient-stroke`: the "outline" text probably renders filled, because the stroke is transparent.
- `dynamic-island`: the expanded state probably sits left of centre.
- `kinetic-marquee`: speed depends on frame rate, and width is measured once.
- `magnetic-grid`: a never-stopping loop reads every tile's size each frame.
- `particle-button`: the demo uses confetti on a "Delete" button. Use it on positive actions only.
- Almost no demo handles keyboard, touch or reduced motion. Each entry says what is missing.
