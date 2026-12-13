# Choosing the runtime

Use what the project already has. Add a library only when the job needs it.

| Need | CSS transition | WAAPI (`el.animate`) | Motion (React) | GSAP |
|---|---|---|---|---|
| Hover, press, focus, colour | best | - | ok | overkill |
| Open/close with a class or attribute | best | ok | ok | ok |
| Exit animation before unmount (React) | hard | hard | best (`AnimatePresence`) | ok, with cleanup |
| Size or position change (layout) | FLIP by hand, or `grid-template-rows` | FLIP by hand | best (`layout`) | `Flip` plugin |
| Interrupt and keep velocity | no (retargets, loses velocity) | no | yes (springs) | no (`overwrite`) |
| Pointer follow, drag, magnetic | no | no | yes (`useSpring`, `drag`) | best (`quickTo`, `Draggable`) |
| Timelines, sequences across elements | no | weak | ok (`useAnimate`) | best |
| Bundle cost | 0 | 0 | ~15-35 kB | ~25 kB core |

**Default order:** CSS, then WAAPI, then the library the project already uses. If the project
uses neither library: React projects pick Motion, other stacks pick GSAP.

## Interruption, per runtime

The test: click the trigger twice fast. The element must turn around from where it is.

- **CSS transitions** retarget from the current value. Good enough for most UI. They lose
  velocity, so a fast double-click looks slightly stiff.
- **CSS `@keyframes`** restart from frame 0 on re-trigger. Do not use them for anything a user
  can toggle. Use them only for one-shot effects (a success tick, a shake).
- **WAAPI**: read the live value first, or reverse the running animation:
  ```js
  const anim = el.getAnimations()[0];
  if (anim && anim.playState === "running") anim.reverse();
  else el.animate(frames, { duration: 220, easing: "cubic-bezier(0.16,1,0.3,1)", fill: "both" });
  ```
  After a `fill: "both"` animation ends, call `anim.commitStyles(); anim.cancel();` so animations
  do not pile up on the element.
- **Motion** handles it: changing `animate` mid-flight starts from the current value and, with a
  spring, keeps velocity.
- **GSAP**: set `overwrite: "auto"` (in `gsap.defaults`) so a new tween kills the old one on the
  same properties. For open/close, build one paused timeline and call `.play()` / `.reverse()`.
  For values that change every frame (pointer), use `gsap.quickTo`.

## Reduced motion, per runtime

- **CSS**: `@media (prefers-reduced-motion: reduce)` and the `--motion-distance` token from
  `tokens.md` (multiply travel by it).
- **WAAPI / vanilla JS**: `matchMedia("(prefers-reduced-motion: reduce)").matches`, and listen
  for `change`.
- **Motion**: `<MotionConfig reducedMotion="user">` once at the root; `useReducedMotion()` for
  custom cases.
- **GSAP**: `gsap.matchMedia()` with `"(prefers-reduced-motion: no-preference)"` and
  `"(prefers-reduced-motion: reduce)"` branches; it reverts the other branch for you.

## React and GSAP

Use `@gsap/react` and `useGSAP(() => { ... }, { scope: ref })`. It reverts tweens on unmount.
Do not call `gsap.to` straight in a `useEffect` without cleanup.
