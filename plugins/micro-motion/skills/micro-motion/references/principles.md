# Principles

Rules learned from shipped product UI and from product films. Every rule here comes from a real
fix or a rejected version. They apply in both dialects (`tokens.md` → Default and Calm).

## When motion runs

1. **Motion has a job or it does not run.** It (a) confirms a cause the person just made,
   (b) shows where something came from, or (c) shows what changed. Nothing moves on a load
   nobody caused.
2. **Never animate on first load.** Place indicators (tab pill, segmented pill) without a
   glide on page load and on resize. Glide only when the previous position came from a
   user-caused change.
3. **Animate only what changed.** After a server refresh or a re-render, compare the old and
   new state and animate only the rows whose state is different. A full page swap animates no
   rows.
4. **Errors appear; they do not animate in.** A sticky error message is just there. The one
   exception is a shake that confirms the cause (a wrong PIN, a failed submit).

## What moves

5. **The app frame holds still.** Tab bars, top bars and step trails do not fade or slide with
   the page. Only their own indicator moves.
6. **Going deeper slides; going sideways cross-fades.** A child page pushes in from the side;
   tabs and sibling pages cross-fade in place. Back always reverses the push.
7. **Change the element; do not cover it.** Confirm an action by changing the thing that was
   used (the row warms, the chip turns green, the button shows a tick). Do not put a new card
   on top of it.
8. **Short throw, from the source.** Things come from where they logically live, over a short
   distance. Nothing flies in from far away or from off-frame, except an edge panel (sheet,
   drawer) or a pushed page, whose origin really is the edge.
9. **Cause, then effect.** The action lands first; then the data it changes reacts. Do not
   move both at the same instant.
10. **One moving thing per interaction.** If two things must move, overlap them in one gesture.
    Do not stagger menus or form fields.

## How it moves

11. **Exits are faster.** About 0.7× the entrance, on an `in` curve. The thing that was
    dismissed gets out of the way.
12. **The destination state owns the timing.** Put the arrival timing on the open state
    (`.is-open`, `[data-state=open]`) and the exit timing on the base rule. Then open and close
    need no JS to differ.
13. **Small text does not bounce.** Numbers count from muted to full ink colour with tabular
    figures, `opacity .35 → 1`, `scale 1.05 → 1`, plain ease-out. No overshoot.
14. **A fill and its mark change together.** If a checkbox tick appears at once, its fill
    appears at once too. A fill that eases in while the tick snaps looks broken.
15. **Do not tint a whole row as a focus cue.** Carry the change in the value or the mark.
16. **Stay inside the frame.** Nothing leaves the visible area during a transition.

## Making it work

17. **Every easing variable must exist.** If a `transition` names `var(--ease-x)` and
    `--ease-x` is not defined, the browser drops the whole declaration and the element snaps.
    Define every motion token in `:root` and lint for undefined ones.
18. **JS needs numbers.** WAAPI cannot read custom properties for duration. Mirror each token
    in a JS constant and name the token in a comment.
19. **Check reduced motion when the animation starts,** not once at boot. The setting can
    change while the page is open.
20. **Motion is progressive enhancement.** Feature-detect View Transitions and newer CSS. Without
    them, the state changes at once and every flow still works.
21. **Clean up before the page is cached.** Remove injected motion elements (indicator ghosts,
    roll copies) and transient classes before a page snapshot is saved (for example on
    `turbo:before-cache`), so a restored page never replays a half-finished animation.
22. **JS close fallbacks must outlast the exit.** A 266 ms exit needs a fallback of at least
    300 ms before the element is hidden or removed.
