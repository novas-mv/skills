# Mockup conformance (the design-harness page check)

Purpose: make "does the build match the locked design?" checkable, not eyeballed.

Do not build a harness. It exists: the design-harness plugin's `check/` scripts
(`lock.mjs`, `run.mjs`, `check.js`; see that folder's `README.md`). Locate it as in SKILL.md §5.

## Shape (one registry per repo)
- Registry: `.design/registry.json`, written by `lock.mjs` when the designer locks a mockup. The
  format is fixed by `lock.mjs`; build sessions only set `url` on their own entries (or add
  assertions). Nothing to agree by message.
- Command: `node <check>/run.mjs [.design/registry.json] [--only <page>]`. Exit 1 on any hard
  failure, any error, or an entry with no `url`.
- Fixtures: still the build session's job. Recreate the exact sample data the mockups show (same
  names, prices, states), including stubs for external systems the dev seed lacks.

## Outputs
- Per page and viewport: pass/fail, hard and soft findings, and a screenshot match against
  `locked/<page>/<vp>.png` (built, locked and diff PNGs). The run prints the report path
  (a per-run temp dir).
- The pixel diff is info only unless the entry sets `max_diff_pct`.
- The source gate, hallmark (os-ds), runs next to the page check and must also pass. It reads the code, so it catches naked hex equal to a token, raw palette or spacing utilities and undefined tokens, which the page check cannot see.

## Workflow
- Set `url`, run `run.mjs`, show the designer the first report before the big build.
- Rerun after each issue; it must pass before reporting back to the hub.
- Hand the command + report path to the verification session.

## Registry entry (as `lock.mjs` writes it)
```json
{
  "page": "quote-guest",
  "url": "http://localhost:3000/book/x/quotes/abc",
  "viewports": ["375x812", "1440x900"],
  "mockup_png": "locked/quote-guest/{vp}.png",
  "must_have_text": ["Your quote"],
  "max_count": { ".os-btn--primary": 1 },
  "locked_from": "http://localhost:8733/quote.html",
  "locked_at": "2026-11-10"
}
```
Optional keys you may add: `max_diff_pct`, `tolerance`, `must_not_have_text`, `must_have_selectors`.
