# Profile: <Product>

Copy to `<repo>/.claude/design-pm-profile.md`, fill it in with the designer, and commit it to the
product repo (un-ignore it if `.claude/` is ignored). Change it in the same MR as the product
change it describes. Every section the hub can't fill from the repo is a question for them.

## People
- Designer and decision-maker: <name>. Extra rules or overrides of `references/designer-rules.md`: <…>

## Product + repo
- Stack: <…>. Repo: <path>.
- Tracker: <GitLab/GitHub> <project> on <host>, id <n>. CLI: <glab api --hostname … | gh …>
- Design docs (read before any UI decision): <files>. Which source wins on conflict: <…>
- Styling profile for the design-harness (layer 0): <path to design-styling*.md>. None yet? Write
  one with the designer before the first mockup.
- UI-shape skill for mockups (layer 2): anti-ui-slop (default). To use impeccable for this
  product, add the line `UI shape: impeccable` to the styling profile.
- Design-system enforcement: <agent/skill/gate test, if any>.
- Protected branches / release rules: <…>

## State
- Snapshot folder: <path> (outside any product worktree, so it survives worktree cleanup).
- Sidebar group: <…>. Hub title: `🧭 <Product> design PM hub`.

## Viewports
- <surface>: <w×h>, …

## Product/design defaults
- <wording, component and layout conventions the designer has locked>

## Dev environment (fresh worktree)
- Toolchain, asset build, per-worktree DB/port, seed data + known seed failures, dev login,
  deep-link URLs for key flows, conformance harness command + report path.

## Test scope
- Config: `.claude/design-pm.test-scope.json` (copy `profiles/test-scope.TEMPLATE.json`, a Rails
  example; ux globs match first, unknown files count as ux).
- What CI runs on every MR (the full suite lives there, not in sessions): <…>

## Mockup sources
- <where mockup HTML/PNGs live>
