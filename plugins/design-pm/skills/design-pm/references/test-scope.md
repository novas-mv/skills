# Test scope: the diff decides

No design, build or verification session runs the full suite. It runs in CI on the MR, where the product
has CI (the profile says).

1. Compute the scope from the branch diff:
   `python3 <skill>/scripts/test_scope.py --config <config> --repo <worktree>`
   (config: usually `.claude/design-pm.test-scope.json` in the product repo). It prints the tier, the files
   behind it, high-risk flags, the regression scope and the exact commands.
2. Run only those commands. On a failure, rerun only that file until it passes, then the printed set once.
3. Put the output, commands and results in the build report.

| Tier | When | Runs |
|---|---|---|
| **visual** | Only templates, CSS, images, copy or docs changed | UI lint gates · page check for the touched areas · screenshot regression · render tests of the touched views |
| **ux** | Any functional file changed (controllers, JS, models, services, routes…) | All of *visual* · tests mapped to each changed file · browser tests of the touched flows · the verifier's click-through |

- **A model change is still design scope.** The tier only sets how much to test.
- **High-risk files** (profile list: pricing, migrations, auth, payments…) add their contract tests and a line
  in the report, so the hub can flag them when it asks about the MR.
- **Regression:** a shared file changed (global CSS, layouts, shared components) → every page in the
  registry. Otherwise only the touched pages.
- **Copy changed:** the script cannot see this. `git grep -n "<old copy>" -- test`, add every hit to the run,
  and update the assertions in the same change.

Go wider only when:
- a mapped test fails and points at code outside the diff → run that neighbouring file;
- no test maps to a functional file → write one, or add a mapping to the config;
- CI fails on the MR → fix it, then rerun that file and the scoped set.

New product: copy `profiles/test-scope.TEMPLATE.json` (a Rails example) and edit `tiers` (ux globs first, then
visual; unknown files count as ux), `always`, `unit_cmd`, `browser_cmd`, `browser_test_dirs`, `map`
(regex `from` → `to`, or `grep` dirs), `high_risk` and `shared`. Try it on a real branch first.
