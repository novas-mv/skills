---
name: micro-motion
description: >
  Easing, duration and spring tokens plus ready recipes for product UI micro-interactions: button
  press, toggle, dropdown and menu, modal and sheet, toast, list add and remove, layout change,
  tab indicator, accordion, copy and success feedback. Each recipe has CSS, Motion (Framer
  Motion) and GSAP versions, with interruption and reduced-motion handling. Use whenever someone
  wants an interface to feel smoother, snappier, "more polished" or "less janky"; asks about
  easing curves, cubic-bezier, springs, timing or durations; adds hover, press, open/close or
  enter/exit animations to an app; asks to use GSAP or Motion for UI; or reviews why an animation
  feels slow, floaty, stiff or cheap. Has a Calm dialect (no overshoot, 4 px travel, 400 ms
  cap) for luxury, editorial or staff UI, and reads a project's own motion profile first. Not for scroll effects and marketing-page showpieces (use
  animated-site-modules) or rendered video clips (use product-motion).
---

# Micro-motion

Small motion on controls and state changes, done the same way every time. This skill gives you
principles, two token dialects (Default and Calm), ten recipes, and a page to check them in the
browser.

The timing table matches impeccable's `animate` reference, so the two skills agree. impeccable
decides *whether* and *where* motion belongs. This skill says *how* to build it.

## How to use this skill

0. **Find the project's motion profile first.** Look for `motion-profile*.md` at the project
   root or in `.claude/`. If the project uses a design-system package or gem, also look in that
   package for `docs/motion-profile.md` or `docs/motion.md` (`bundle info <gem> --path`,
   `node_modules/<pkg>/`). A profile names the dialect, the project's own token names, extra
   bans and which surfaces it covers (a `Covers:` line). **The profile wins over this skill.**
   If there are several, use the one that covers the surface you work on. With no profile, use
   the Default dialect unless the brief asks for calm.
1. **Find the job first.** Read `references/principles.md`. Motion on a control must acknowledge an action, show a state change,
   or keep the user oriented through a layout change. If none applies, do not animate it.
2. **Pick the runtime** with `references/runtime.md`. Default: CSS transitions, then the Web
   Animations API (WAAPI). Use Motion or GSAP only when the project already has it, or when the
   recipe says CSS cannot do the job (layout animation, exit animation in React, pointer follow).
3. **Install the tokens** for the chosen dialect from `references/tokens.md` in the project's
   own token file. Map them to the existing names if the project already has motion tokens.
   Never mix two easing sets or two dialects.
4. **Build from the recipe** in `references/recipes.md`. Each one lists the tokens, the
   properties to animate, the interruption rule, the reduced-motion rule and a **Calm** line.
5. **Check it** with `references/checklist.md`, and in the live page: open `demo/index.html`
   from this skill folder in a browser. Use its slow-motion switch (5x), its reduced-motion
   switch and its Calm switch. Look at the motion slowed down before you say it feels right.

## Rules that matter most

These are the Default dialect. The Calm dialect is stricter: see `tokens.md` → Calm.

- **Fast.** Feedback is 100-150 ms. Most state changes are 150-250 ms. Nothing a user triggers
  often goes over 300 ms. A slow animation reads as a slow app.
- **Exit faster than enter.** About 70% of the enter time, with an `in` curve.
- **Enter with `out`, leave with `in`, move with `in-out`.** Never `linear` for movement.
  Never the browser default `ease` in a design system.
- **Animate `transform` and `opacity`.** Not `width`, `height`, `top`, `left` or `margin`. For
  size and position changes use FLIP, `grid-template-rows`, or the library's layout animation.
- **Interruptible.** A second click mid-animation must reverse from where it is, not jump.
  CSS transitions and springs do this. CSS `@keyframes` do not.
- **Origin-aware.** Menus and popovers scale from the trigger (`transform-origin`), not from
  the centre.
- **Bounce is rare.** Use the `bouncy` spring only for playful, celebratory moments, never for
  menus, modals or anything a user opens many times a day.
- **Reduced motion keeps meaning.** Remove travel, scale and parallax. Keep short opacity and
  colour changes so state is still clear.
- **No motion nobody caused.** Nothing animates on first load; the app frame holds still; errors
  just appear. See `references/principles.md`.

## Files

- `references/principles.md`: 22 rules on when motion runs, what moves, how, and making it work
- `references/tokens.md`: Default and Calm dialects: durations, curves, springs, in CSS, Motion and GSAP
- `references/runtime.md`: CSS vs WAAPI vs Motion vs GSAP, and how each handles interruption
- `references/recipes.md`: the ten micro-interaction recipes
- `references/checklist.md`: review checklist and common faults
- `demo/index.html`: live check page, no dependencies (CSS and WAAPI), with a Calm switch
