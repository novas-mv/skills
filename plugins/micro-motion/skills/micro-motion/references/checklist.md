# Motion review checklist

Run this before you say an interaction is done. Look at each one in the demo page or the real app
with slow motion on (5x) at least once.

## Checks

- [ ] **Job.** Each animation acknowledges an action, shows a state change, or keeps the user
      oriented. Remove it if it does none.
- [ ] **Tokens only.** No raw `ms` values or ad-hoc `cubic-bezier` in components. No `ease`,
      `ease-in-out` keyword or `linear` on movement.
- [ ] **Timing.** Feedback ≤ 150 ms. Repeated actions ≤ 250 ms. Nothing a user triggers often
      over 300 ms.
- [ ] **Direction.** Enter uses `out`, exit uses `in`, on-screen moves use `in-out` or a spring.
- [ ] **Exit faster than enter.**
- [ ] **Origin.** Popovers and menus scale from their trigger.
- [ ] **Interrupt.** Double-click the trigger fast. It turns around from where it is; no jump, no
      restart from zero.
- [ ] **Properties.** Only `transform`, `opacity`, colours, `filter` on small areas, and
      `grid-template-rows`. No animated `width`/`height`/`top`/`left`/`margin` (except Motion
      `height: "auto"` and FLIP).
- [ ] **Reduced motion.** Turn on the OS setting (or the demo switch). Travel, scale-in and
      parallax are gone. State is still clear from opacity and colour. Nothing is stuck invisible.
- [ ] **Focus.** Focus moves into an opened dialog or sheet at the start of the open and returns
      to the trigger on close. Keyboard users get the same feedback as pointer users.
- [ ] **No layout shift.** The button does not change width when its label or icon swaps.
- [ ] **Performance.** No dropped frames on a mid-range phone in the browser's performance
      panel. `will-change` only while animating.

- [ ] **Profile.** If the project has a motion profile, every value and ban in it is followed.
- [ ] **No motion nobody caused.** Nothing moves on first load or on a refresh that changed
      nothing; indicators are placed without a glide on load.
- [ ] **Frame holds still.** Tab bar, top bar and step trail do not fade or slide with the page.

### Calm dialect, also check

- [ ] Nothing runs over 400 ms; nothing travels over 4 px (edge panels and pages excepted).
- [ ] No scale-on-open, no overshoot or spring, no stagger, no pulse, no hover lift.
- [ ] Toasts fade in place; dropdowns grow by `clip-path` from the field edge.

## Common faults and fixes

| It feels | Usual cause | Fix |
|---|---|---|
| slow, laggy | duration over 300 ms on a repeat action, or `ease-in` on an enter | cut to `--dur-base`, use `--ease-out` |
| floaty | long tail on a soft curve with a long duration | shorter duration, or `snappy` spring |
| stiff, mechanical | `linear` or the default `ease` | `--ease-out` / spring |
| cheap, toy-like | bounce on everyday UI | `snappy` (2% overshoot) or a plain curve |
| jumpy on double-click | `@keyframes` on a toggle | CSS transition or spring |
| from nowhere | scale from centre on a menu | `transform-origin` at the trigger |
| busy | stagger on menus, or several things moving at once | one moving thing per interaction |
| page jumps | animating `height` / `margin` | `grid-template-rows` or FLIP |
| snaps with no transition | a `var(--ease-x)` that is not defined drops the whole declaration | define the token in `:root` |
| "gimmicky", "not luxury" | scale-on-open, overshoot, fade-ups on load | switch the surface to the Calm dialect |
