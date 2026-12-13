# Test scope for design/UX work

Design sessions ship UI and UX changes. Running the whole test suite after every change takes
forever and proves little about a UI change. **The diff decides the scope.** The full suite runs
exactly once, in CI on the MR, never locally in a design, build or verification session.

## The rule

1. Before running any test, compute the scope from the branch diff:
   `python3 <skill>/scripts/test_scope.py --config <profile test-scope config> --repo <worktree>`
   (the profile names the config, usually `.claude/design-pm.test-scope.json` in the product repo). It prints the tier,
   the files behind it, high-risk flags, the regression scope, and the exact commands.
2. Run only those commands. On a failure, re-run only the failing file until it passes, then the
   printed set once more.
3. Put the script's output (tier + flags + commands run + results) in the build report. The
   verifier and the hub use the same scope.

## Tiers

| Tier | When | Runs | Doesn't run |
|---|---|---|---|
| **visual** | Only templates, CSS, images, copy/locales, docs changed | UI lint gates (design system, contrast, class resolution…) · conformance harness for the touched areas · screenshot regression · the render tests of the touched views (one controller/view test per template) | Browser/system tests, model/service tests, the full suite |
| **ux** | Any functional file changed (controllers, helpers, JS, forms, models, services, routes…) | Everything in *visual* · the tests mapped to each changed file · the browser/system tests of the touched flows · the verifier's click-through | The full suite, tests for code the branch didn't touch |

Both tiers are design scope: a UX change that needs a model or service change is still the designer's
call. The tier only sets how much to test.

**High-risk files** (the profile lists them: pricing, migrations, dependencies, auth/payments/tenancy)
don't change the tier. They add their named contract tests and a line in the report so the hub can
flag them to the designer when asking about the MR.

**Regression scope:** screenshots are cheap, tests aren't. If a shared file changed (global CSS,
layouts, shared partials/components, the profile's `shared` list), the regression covers every page
in the harness registry. Otherwise only the touched pages.

## Copy changes
When user-facing copy changes (views or locales), grep the tests for the OLD string
(`git grep -n "<old copy>" -- test`) and add every hit to the run. Those tests assert the old
wording and will fail in CI otherwise. Update the assertion in the same change. This is the one
addition the script can't compute from file paths.

## When to widen (and only then)

- A mapped test fails in a way that points at code outside the diff → run that neighbouring test
  file, not the suite.
- The script finds no mapped test for a functional file → write one (TDD) or add a mapping rule to
  the profile config; don't fall back to the suite.
- CI's full suite fails on the MR → fix that failure in the build session, re-run that file and the
  scoped set, push. Don't re-run the full suite locally to "make sure".

## Red flags

| Thought | Reality |
|---|---|
| "I'll run the full suite to be safe" | CI does that once on the MR. Locally it is the slowest possible check of a UI change. |
| "It's only CSS, no tests needed" | Visual tier still runs the UI gates, the harness and the regression. |
| "A model changed, so this is out of design scope" | It's still UX scope. Tier ux: run the mapped tests and flag high-risk files. |
| "No test maps to this file, so run everything" | Add a mapping or a test. Widening to the suite is never the fix. |
| "I changed a test file, so rerun all tests" | Changed test files run themselves; that's all. |

## Adding a profile config

Copy `profiles/test-scope.TEMPLATE.json` (the Acme config, a Rails example) to
`.claude/design-pm.test-scope.json` in the product repo, then edit: `tiers` (ux globs are checked first, then visual; unknown
files count as ux), `always` (commands per tier), `unit_cmd` / `browser_cmd`, `browser_test_dirs`,
`map` (regex `from` → `to` test path, or `grep` test dirs for a captured name), `high_risk`,
`shared`. Check it against a real branch before relying on it.
