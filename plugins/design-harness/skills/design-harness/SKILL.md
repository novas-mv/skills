---
name: design-harness
description: Use for any UI or UX design decision that needs a mockup or a choice between options. Runs three layers in order: UX structure (intent skills), UI shape (anti-ui-slop by default, or impeccable), then styling from the project's own styling profile, and checks every mockup with Design Slop Cop before it is shown. Works in any project; the styling layer changes per project.
---

# Design harness

Three layers, in this order. Never skip the styling layer.

## Layer 0: find the styling profile

Look for `design-styling*.md` at the project root or in `.claude/`. A profile names the design system, its class rules, its tokens, and how to build a mockup from its real CSS.

- One file: read it fully. Its rules win over any other skill.
- More than one (for example `design-styling.md` for staff screens and `design-styling-ec2.md` for guest screens): each file says at the top which surfaces it covers (a `Covers:` line). Use the file that covers the surface you design, and read it fully. If the surface is not clear, ask the owner. Never mix two profiles in one mockup.
- Not found: stop before layer 3. Ask the owner which design system to use. Do not invent styling.

## Layer 1: UX (intent)

Decide what the screen is for before drawing it.

1. `intent:journey`: map the states and the user's task on the surface.
2. `intent:fortify`: list the empty, loading, error, and edge states (very large lists, missing data, long names).
3. `intent:articulate`: labels and button words. Sentence case, verb first.
4. `intent:include`: keyboard, focus, and small-screen use.

Output: the screen's jobs, its states, and its words.

## Layer 2: UI shape (anti-ui-slop by default, or impeccable)

Pick the UI-shape skill. One per mockup, never both:

| Use | When |
|---|---|
| `anti-ui-slop` (default) | Always, unless one of the rows below applies. |
| `impeccable:impeccable` | The owner asks for impeccable in this request, or the styling profile has the line `UI shape: impeccable`. The owner's request wins over the profile. |

Say which one you used in the output to the owner (one line).

Use the chosen skill to propose layout, hierarchy, and order. Keep it to structure. Colour, type, and component choices come from layer 3. With anti-ui-slop:

- Write its short contract (audience, primary task, what this product shows that a generic page does not).
- Use its rules: real labels and data only, every state (loading, empty, error, success), one primary action.
- Skip its "image first" step and its own styling: the mockup is built from the project's real CSS in layer 3. The project's design system wins over the skill's visual advice.

Output: a layout sketch in words: regions, order, and the one primary action.

Then check the layout against the `os-ds-principles` skill. The UI-shape skill gives general design judgment; `os-ds-principles` is the standard it is measured against, with numbers (48px primary targets, 4.5:1 contrast, one primary action, spacing before boxes). Where they disagree, `os-ds-principles` wins. Fix every finding before layer 3.

## Layer 3: styling (from the project profile)

Follow the profile chosen in layer 0 exactly. In general:

1. Refresh the project's CSS snapshot if the profile says to.
2. Use only classes that exist in the real CSS. Grep the design system and the app's stylesheets before writing a class. Never invent a class.
3. Use the named tokens only. Never raw colour values.
4. Build the mockup from the real CSS, not a copy of it that can drift.
5. Run the project's source gate on code that will ship. For os-ds products this is **hallmark** (`bundle exec hallmark`, or `bin/hallmark` where the repo has it). It scans the source (ERB, CSS, JS, HTML) against the os-ds base policy plus the product overlay (`.hallmark.yml`), and fails only on new offenses beyond `.hallmark-baseline.yml`. It catches what the page check cannot: naked hex equal to a token, raw palette and spacing utilities, undefined tokens, look-alike components.

## Automatic gates (the harness runs these; the owner does not)

The page check lives in `${CLAUDE_PLUGIN_ROOT}/check/` (see its `README.md`). The registry is `.design/registry.json` in the project. Run the commands from the project root. The scripts need the gstack `browse` binary (or `BROWSE=/path/to/browse`) and exit with a clear error if it is missing. Each run uses its own temp dir and browser, so parallel sessions are safe.

1. **Before showing any mockup:** serve it, then run both checks:
   - `node "${CLAUDE_PLUGIN_ROOT}/check/lock.mjs" --page <name> --mockup <url> --check-only`. It writes nothing. Fix every hard problem.
   - `node ~/.local/share/design-slop-cop/check.js <url>`. It finds AI-look tells (pill badge above the headline, a row of giant stats, purple gradient, and others). Fix what it finds, then run it again. It is wrong 5–10% of the time: if a flag is wrong for this design (for example, the design system requires it), write one line in the output to the owner that says why you kept it.

   The owner never sees a mockup that fails either check.
2. **When the owner says lock:** run `node "${CLAUDE_PLUGIN_ROOT}/check/lock.mjs" --page <name> --mockup <url> --viewports <sizes>` (sizes from the profile). It saves the locked screenshots and writes the registry entry. It derives the checks from the mockup. It writes nothing if a hard rule fails. No pixel-diff limit is set unless you pass `--max-diff <pct>`; without it the diff number is info only. No manual registry editing.
3. **Slop check on the real page:** build sessions run `node ~/.local/share/design-slop-cop/check.js <route url>` on each built route, and fix what it finds (same rule for wrong flags as step 1).
4. **Source gate (hallmark):** build sessions run hallmark (layer 3, step 5) next to the page check. Both must pass before the build reports ready. If the product has no hallmark, say so in the build report.
5. **Build sessions** set the entry's `url` to the real route and run `node "${CLAUDE_PLUGIN_ROOT}/check/run.mjs"`. It must pass before the build reports ready. An entry with no `url` fails the run; `--allow-pending` skips such entries, for design-time runs only.

## Output to the owner

For each decision:
- One mockup per option, side by side, styled by layer 3.
- One trade-off line per option.
- One recommendation, then one question.
- Record the decision wherever the project tracks decisions.

## Do not

- Do not use a generic widget look. If it does not match the project's design system, layer 3 failed.
- Do not change repo files just to make a mockup. Mockups go in scratch space or a private preview.
- Do not show options as text alone when the decision is visual.
- Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.
- Never invent testimonials, logos, user counts or stats. Use real data, or a plain placeholder that is clearly a placeholder.
