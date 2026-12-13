# Micro-interaction recipes

Ten recipes. Each gives the job, the tokens, then CSS, Motion and GSAP versions, then a **Calm** line for the Calm dialect. Tokens are from
`tokens.md` (`ease.out` etc. in JS). Every recipe is live in `../demo/index.html`.

Contents: 1 button press · 2 toggle switch · 3 dropdown / menu · 4 modal / dialog · 5 sheet /
drawer · 6 toast · 7 list add and remove · 8 tab indicator · 9 accordion · 10 copy / success.

---

## 1. Button press

**Job:** confirm the press before the result arrives. **Tokens:** `--dur-instant`, `--ease-out`.
**Animate:** `transform: scale()` only. Press down to 0.97, release back. Never scale above 1 on
hover for dense UI; use colour.

```css
.btn { transition: transform var(--dur-fast) var(--ease-out), background-color var(--dur-fast) var(--ease-out); }
.btn:active { transform: scale(0.97); transition-duration: var(--dur-instant); }
```

```tsx
<motion.button whileTap={{ scale: 0.97 }} transition={{ duration: dur.instant, ease: ease.out }} />
```

```js
btn.addEventListener("pointerdown", () => gsap.to(btn, { scale: 0.97, duration: dur.instant }));
["pointerup", "pointerleave"].forEach(e => btn.addEventListener(e, () => gsap.to(btn, { scale: 1, duration: dur.fast })));
```

**Reduced motion:** keep it. A 3% scale is not travel. **Fault to avoid:** a bounce on release.

**Calm:** press scale .94 on `--t-quick` `--ease-settle` for a stepper; for other buttons colour only (`--t-fast`). No hover lift.

---

## 2. Toggle switch

**Job:** show on/off with the thumb's position. **Tokens:** `snappy` spring.
**Animate:** thumb `transform: translateX()`, track `background-color`.

```css
.switch .thumb { transition: transform var(--spring-snappy-dur) var(--spring-snappy); }
.switch[aria-checked="true"] .thumb { transform: translateX(calc(20px * var(--motion-distance, 1))); }
.switch { transition: background-color var(--dur-fast) var(--ease-out); }
```
With `--motion-distance: 0` the thumb no longer moves, so reduced motion must still show state
by colour and an inner icon or label. If that is not true, keep the travel and shorten it to
`--dur-fast` instead.

```tsx
<button role="switch" aria-checked={on} onClick={() => setOn(!on)}
  style={{ justifyContent: on ? "flex-end" : "flex-start", display: "flex" }}>
  <motion.span layout transition={spring.snappy} className="thumb" />
</button>
```

```js
gsap.to(thumb, { x: on ? 20 : 0, duration: dur.springSnappy, ease: "springSnappy" });
```

**Interrupt:** fast double-click must turn the thumb around mid-way. CSS transition and Motion do
this; never use `@keyframes` here.

**Calm:** no spring. Thumb and track on `--t-calm` `--ease-settle`; the thumb's travel is the toggle's own width, which is allowed (it is the control's origin).

---

## 3. Dropdown / menu / popover

**Job:** show where the menu came from. **Tokens:** open `--dur-base` `--ease-out`; close
`--dur-fast` `--ease-in`.
**Animate:** `opacity` 0→1, `transform: scale(0.96) translateY(-4px)` → none. Set
`transform-origin` to the trigger side (`top left` for a menu below a left-aligned button).

```css
.menu { transform-origin: top left; transition: opacity var(--dur-fast) var(--ease-in), transform var(--dur-fast) var(--ease-in); }
.menu[data-state="closed"] { opacity: 0; transform: scale(0.96) translateY(calc(-4px * var(--motion-distance, 1))); pointer-events: none; }
.menu[data-state="open"] { opacity: 1; transform: none; transition-duration: var(--dur-base); transition-timing-function: var(--ease-out); }
```
The open state sets the slower, `out` timing; the base rule is the close timing. This gives
"exit faster than enter" with no JS. With the native `popover` attribute or `<dialog>`, add
`transition-behavior: allow-discrete` and an `@starting-style` block for the closed values.

```tsx
<AnimatePresence>
  {open && (
    <motion.div style={{ transformOrigin: "top left" }}
      initial={{ opacity: 0, scale: 0.96, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
      exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: dur.fast, ease: ease.in } }} />
  )}
</AnimatePresence>
```

```js
const tl = gsap.timeline({ paused: true })
  .fromTo(menu, { autoAlpha: 0, scale: 0.96, y: -4, transformOrigin: "top left" },
                { autoAlpha: 1, scale: 1, y: 0, duration: dur.base, ease: "out" });
open ? tl.timeScale(1).play() : tl.timeScale(1.4).reverse(); // 1.4x = exit faster
```

**Faults:** scaling from the centre; a slide distance over 8 px; staggering menu items (it delays
the item the user wants).

**Calm:** no scale. The panel's shape grows **vertically** from the edge that faces its field with `clip-path: inset(0 0 100% 0)` → `inset(0)`, full width, `--t-grow` `--ease-settle`; content fades in 120 ms later over 200 ms. Close: content out in 100 ms, then the shape shrinks back in `--t-calm` `--ease-exit`.

---

## 4. Modal / dialog

**Job:** bring focus forward without a long wait. **Tokens:** open `--dur-slow` `--ease-out`
(content) and `--dur-base` (backdrop); close `--dur-base` `--ease-in`.
**Animate:** backdrop `opacity`; panel `opacity` + `scale(0.96)` → 1 and `translateY(8px)` → 0.
Do not slide a centred modal in from off-screen.

```css
dialog { opacity: 0; transform: translateY(calc(8px * var(--motion-distance, 1))) scale(0.96);
  transition: opacity var(--dur-base) var(--ease-in), transform var(--dur-base) var(--ease-in),
              overlay var(--dur-base) allow-discrete, display var(--dur-base) allow-discrete; }
dialog[open] { opacity: 1; transform: none; transition-duration: var(--dur-slow); transition-timing-function: var(--ease-out); }
@starting-style { dialog[open] { opacity: 0; transform: translateY(8px) scale(0.96); } }
dialog::backdrop { background: rgb(0 0 0 / 0); transition: background-color var(--dur-base) var(--ease-out), overlay var(--dur-base) allow-discrete, display var(--dur-base) allow-discrete; }
dialog[open]::backdrop { background: rgb(0 0 0 / 0.4); }
@starting-style { dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }
```

```tsx
<AnimatePresence>
  {open && (<>
    <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} transition={{ duration: dur.base }} />
    <motion.div role="dialog" aria-modal="true"
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.slow, ease: ease.out } }}
      exit={{ opacity: 0, scale: 0.96, y: 8, transition: { duration: dur.base, ease: ease.in } }} />
  </>)}
</AnimatePresence>
```

```js
const tl = gsap.timeline({ paused: true })
  .fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur.base })
  .fromTo(panel, { autoAlpha: 0, scale: 0.96, y: 8 }, { autoAlpha: 1, scale: 1, y: 0, duration: dur.slow, ease: "out" }, "<");
```

**Focus:** move focus into the dialog at the start of the open, not after it ends. Return focus
to the trigger on close.

**Calm:** no scale. Panel fades in place with at most `--motion-drift` (4 px) of rise, `--t-calm` `--ease-settle`; out `--t-calm-out` `--ease-exit`. On phones prefer a sheet (recipe 5).

---

## 5. Sheet / drawer

**Job:** a panel that belongs to an edge. **Tokens:** `gentle` spring in; `--dur-base`
`--ease-in` out. **Animate:** `transform: translateX(100%)` (right sheet) or `translateY(100%)`
(bottom sheet) → 0. Reduced motion: fade it in place instead of sliding.

```css
.sheet { transform: translateX(100%); transition: transform var(--dur-base) var(--ease-in); }
.sheet[data-state="open"] { transform: none; transition: transform var(--spring-gentle-dur) var(--spring-gentle); }
@media (prefers-reduced-motion: reduce) {
  .sheet { transform: none; opacity: 0; transition: opacity var(--dur-fast) linear; }
  .sheet[data-state="open"] { opacity: 1; }
}
```

```tsx
<motion.aside initial={{ x: "100%" }} animate={{ x: 0, transition: spring.gentle }}
  exit={{ x: "100%", transition: { duration: dur.base, ease: ease.in } }}
  drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.6 }}
  onDragEnd={(_, i) => (i.offset.x > 120 || i.velocity.x > 500) && close()} />
```

```js
gsap.fromTo(sheet, { xPercent: 100 }, { xPercent: 0, duration: dur.springGentle, ease: "springGentle" });
```

**Swipe to close:** close on distance *or* speed (over 120 px or over 500 px/s). If it does not
close, spring back with `snappy`.

**Calm:** no spring. In `--t-edge` `--ease-edge` (380 ms), out `--t-edge-out` `--ease-exit` (266 ms); the scrim fades with the panel.

---

## 6. Toast

**Job:** say something happened without stealing focus. **Tokens:** in `--dur-base`
`--ease-out`; out `--dur-fast` `--ease-in`. **Animate:** in from the edge it lives at
(`translateY(100%)` for bottom) plus `opacity`; out with `opacity` and `scale(0.96)`, not
travel. When a toast leaves a stack, move the others with a layout animation (recipe 7).

```css
.toast { animation: toast-in var(--dur-base) var(--ease-out) both; }
.toast[data-leaving] { animation: toast-out var(--dur-fast) var(--ease-in) both; }
@keyframes toast-in { from { opacity: 0; transform: translateY(calc(100% * var(--motion-distance, 1))); } }
@keyframes toast-out { to { opacity: 0; transform: scale(0.96); } }
```
`@keyframes` are fine here: a toast is one-shot. Remove the element on `animationend` of
`toast-out`.

```tsx
<AnimatePresence initial={false}>
  {toasts.map(t => (
    <motion.li key={t.id} layout
      initial={{ opacity: 0, y: "100%" }}
      animate={{ opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: dur.fast, ease: ease.in } }} />
  ))}
</AnimatePresence>
```

```js
gsap.from(toast, { yPercent: 100, autoAlpha: 0, duration: dur.base, ease: "out" });
// leave:
gsap.to(toast, { autoAlpha: 0, scale: 0.96, duration: dur.fast, ease: "in", onComplete: () => toast.remove() });
```

**Timing:** keep it on screen at least 4 s plus 1 s per 30 words; pause the timer on hover and
focus.

**Calm:** no slide. Fade in place, `--t-calm` `--ease-settle` in, `--t-calm-out` `--ease-exit` out. Other toasts still close the gap.

---

## 7. List add and remove (and reorder)

**Job:** show which item came or went, and let the others close the gap smoothly.
**Tokens:** add `--dur-base` `--ease-out`; remove `--dur-fast` `--ease-in`; siblings `snappy`.
**Animate:** the item: `opacity` + `scale(0.98)`; the siblings: position via FLIP. Never
animate `height` on the siblings.

```js
// Vanilla FLIP: record, change the DOM, invert, play.
function flip(list, change) {
  const items = [...list.children];
  const first = new Map(items.map(el => [el, el.getBoundingClientRect()]));
  change();
  for (const el of list.children) {
    const a = first.get(el); if (!a) continue;
    const b = el.getBoundingClientRect();
    const dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
      { duration: 420, easing: getComputedStyle(document.documentElement).getPropertyValue("--spring-snappy") });
  }
}
```
For a removed item: first fade it out (`--dur-fast`), then call `flip(list, () => el.remove())`.
For an added item: `flip(list, () => list.prepend(el))`, then fade `el` in from
`opacity: 0; scale(0.98)`.

```tsx
<AnimatePresence initial={false}>
  {items.map(i => (
    <motion.li key={i.id} layout transition={spring.snappy}
      initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: dur.fast, ease: ease.in } }} />
  ))}
</AnimatePresence>
```
Use `<AnimatePresence mode="popLayout">` when siblings should start moving while the removed
item is still fading.

```js
gsap.registerPlugin(Flip);
const state = Flip.getState(list.children);
change(); // add new items; hide leaving items with display: none (do not remove them yet)
Flip.from(state, { targets: list.children, duration: dur.springSnappy, ease: "springSnappy",
  onEnter: els => gsap.fromTo(els, { autoAlpha: 0, scale: 0.98 }, { autoAlpha: 1, scale: 1, duration: dur.base, ease: "out" }),
  onLeave: els => gsap.to(els, { autoAlpha: 0, scale: 0.98, duration: dur.fast, ease: "in",
    onComplete: () => els.forEach(el => el.remove()) }) });
```

**Bulk:** for more than about 20 items at once, skip FLIP and just fade the list.

**Calm:** no stagger, no spring. Siblings close the gap in `--t-calm` `--ease-settle`. A changed row warms (its fill eases to a soft accent and back) and its state mark settles `scale(.6)` → 1 in `--t-calm`.

---

## 8. Tab indicator

**Job:** show the active tab moved, and from where. **Tokens:** `snappy` spring, or
`--dur-base` `--ease-in-out`. **Animate:** one shared indicator element, `transform:
translateX()` and `scaleX()` (or `width` via FLIP). Do not fade one underline out and another in.

```css
.tabs { position: relative; }
.tabs .indicator { position: absolute; bottom: 0; left: 0; height: 2px; width: 1px; transform-origin: left;
  transform: translateX(var(--x)) scaleX(var(--w));
  transition: transform var(--spring-snappy-dur) var(--spring-snappy); }
```
```js
function moveIndicator(tab) {
  indicator.style.setProperty("--x", tab.offsetLeft + "px");
  indicator.style.setProperty("--w", tab.offsetWidth);
}
```

```tsx
{tabs.map(t => (
  <button key={t.id} onClick={() => setActive(t.id)}>
    {t.label}
    {active === t.id && <motion.span layoutId="tab-indicator" transition={spring.snappy} className="indicator" />}
  </button>
))}
```

```js
gsap.to(indicator, { x: tab.offsetLeft, scaleX: tab.offsetWidth, duration: dur.springSnappy, ease: "springSnappy" });
```

**Content:** cross-fade the panel (`--dur-fast` out, `--dur-base` in). Slide the panel only if
the tabs are swipeable.

**Calm:** no spring. One real pill or line glides on `--t-calm` `--ease-settle`; the tab bar itself holds still and options never fade their own fill. Place it without a glide on load.

---

## 9. Accordion / disclosure

**Job:** open in place without the page jumping. **Tokens:** `--dur-slow` `--ease-out` open,
`--dur-base` `--ease-in` close. **Animate:** `grid-template-rows: 0fr → 1fr` (CSS can animate
this; no height measuring), plus chevron `rotate()`.

```css
.panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--dur-base) var(--ease-in); }
.panel > div { overflow: hidden; }
[aria-expanded="true"] + .panel { grid-template-rows: 1fr; transition-duration: var(--dur-slow); transition-timing-function: var(--ease-out); }
.chevron { transition: transform var(--dur-base) var(--ease-out); }
[aria-expanded="true"] .chevron { transform: rotate(180deg); }
```
Newer browsers can also animate `<details>` with `interpolate-size: allow-keywords` and
`::details-content`; use the grid method when you need wide support.

```tsx
<AnimatePresence initial={false}>
  {open && (
    <motion.div style={{ overflow: "hidden" }}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1, transition: { duration: dur.slow, ease: ease.out } }}
      exit={{ height: 0, opacity: 0, transition: { duration: dur.base, ease: ease.in } }} />
  )}
</AnimatePresence>
```
(Motion animates `height: "auto"` with measurement; this is the one place height is fine.)

```js
gsap.to(panel, { height: open ? "auto" : 0, duration: open ? dur.slow : dur.base, ease: open ? "out" : "in" });
```

**Fault:** content inside fading in with a stagger. Just let it be revealed.

**Calm:** open `--t-calm` `--ease-settle`, close `--t-calm-out` `--ease-exit`. Chevron turns on the same timing.

---

## 10. Copy / success confirmation

**Job:** confirm a quiet action (copy, save, add) right where it happened. **Tokens:**
`--dur-fast` cross-fade, optional `bouncy` on the tick for a playful brand, else `snappy`.
**Animate:** swap the icon (copy → check) with `opacity` + `scale(0.8 → 1)`; revert after
about 1.5 s. Keep the button the same width.

```css
.copy { display: inline-grid; } /* stacks both icons in one cell */
.copy .icon { grid-area: 1 / 1; transition: opacity var(--dur-fast) var(--ease-out), transform var(--spring-snappy-dur) var(--spring-snappy); }
.copy .check { opacity: 0; transform: scale(0.8); }
.copy[data-done] .check { opacity: 1; transform: none; }
.copy[data-done] .clip { opacity: 0; transform: scale(0.8); }
```

```tsx
<AnimatePresence mode="popLayout" initial={false}>
  <motion.span key={done ? "check" : "copy"}
    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1, transition: spring.snappy }}
    exit={{ opacity: 0, scale: 0.8, transition: { duration: dur.fast, ease: ease.in } }}>
    {done ? <Check /> : <Copy />}
  </motion.span>
</AnimatePresence>
```

```js
gsap.timeline()
  .to(clip, { autoAlpha: 0, scale: 0.8, duration: dur.fast, ease: "in" })
  .fromTo(check, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: dur.springSnappy, ease: "springSnappy" }, "<");
```

**Also:** announce it for screen readers (`aria-live="polite"`: "Copied").

**Calm:** tick fades in over `--t-quick` and settles `scale(.6)` → 1 over `--t-calm`, `--ease-settle`. No bouncy spring.

---

## Error shake (bonus, one-shot)

Only for a failed submit, never on every keystroke. 3 cycles, 4 px, 300 ms, `@keyframes`.
**Calm:** allowed only for a wrong PIN or code (3 × 100 ms, ±6 px). Other errors appear without motion.
Reduced motion: no shake; show the error colour and message only.

```css
@keyframes shake { 20%, 60% { transform: translateX(-4px); } 40%, 80% { transform: translateX(4px); } }
.field[data-error] { animation: shake 300ms var(--ease-in-out); }
@media (prefers-reduced-motion: reduce) { .field[data-error] { animation: none; } }
```
