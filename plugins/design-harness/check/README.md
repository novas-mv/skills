# Page check (prototype)

The harness runs this for you at each gate (see `skills/design-harness/SKILL.md` → Automatic gates). Commands below are what it runs.

- `lock.mjs --page <name> --mockup <url> --check-only`: check the mockup only. Writes nothing.
- `lock.mjs --page <name> --mockup <url> [--viewports a,b] [--build-url <url>] [--max-diff <pct>]`: check the mockup; only if it passes (or `--force`), save locked screenshots and write the registry entry. No `--max-diff` means the diff is info only.
- `run.mjs [registry] [--only <page>] [--allow-pending]`: check every locked page against its build. Default registry: `.design/registry.json`. An entry without `url` fails unless `--allow-pending`. A page that errors (e.g. unreachable) is a hard failure; the report is always written.

Each run makes its own temp dir (`os.tmpdir()`) and its own browse daemon (via `BROWSE_STATE_FILE`), so many sessions can run at once. If the `browse` binary is missing the scripts exit 2 with a message; set `BROWSE=/path/to/browse` to override.

Stack-neutral page rules. Opens a rendered page in the gstack browser and checks the DOM, the stylesheets and the computed styles. Works on any product (tested on os-ds without Tailwind, and Acme with Tailwind).

```bash
python3 -m http.server 8732 -d examples/fixtures &   # serve the committed fixtures (port 8732)
node run.mjs examples/fixtures.registry.json      # proves it: "bad" fails, "good" passes
node run.mjs examples/match.registry.json         # screenshot match vs a live mockup
node run.mjs examples/png.registry.json           # screenshot match vs fixtures/good.locked.png
```

`examples/token-sources.registry.json` (port 8732): `scope-clean` passes, `scope-own-token` fails `token-outside-source`.
`examples/tailwind4.registry.json` (port 8732): `tw4-tokens` passes with no `allow_colours`, `tw4-stray` fails `off-token-colour` on its stray hex.

`examples/harbor-ops.registry.json` (port 8731) and `examples/acme.registry.json` (port 8733) are illustrative only: they point at mockups served from those products' repos, which are not in this plugin.

Needs the gstack `browse` binary. Exit code 1 when any hard rule fails. Full JSON report: `last-report.json` in the per-run temp dir (path printed at the end).

## Rules in `check.js`
| Rule | Level | What it does |
|---|---|---|
| unknown-class | hard (soft if any cross-origin sheet was unreadable) | A class in the page that no readable stylesheet defines. Skipped sheets are listed in `info.skipped_sheets`. |
| banned-class | hard | A class with a dead prefix (`dv-`, `ao-`) |
| off-token-colour | hard | A computed colour that matches no colour token |
| token-outside-source | hard (only with `token_sources`) | A custom property with a literal colour in a sheet that is not a token source. Page CSS uses `var()`; it does not make its own colours. |
| off-scale-type | hard | A font size that is not on the `--text-*` scale (exact match) or a `type_tokens` size (0.5px slack for fluid rounding) |
| inline-style | set per product | `style="..."` attributes, minus the narrow allowances below |
| touch-target | soft | Tap target under 44px on small screens |
| must-have-text / must-not-have-text / must-have-selector / max-count | hard | Per-page registry assertions |
| mockup-match | hard if `max_diff_pct` is set, else info | Screenshot of the build vs the locked mockup. Writes a diff image (red = different). |
| mockup-size | hard | The two screenshots have different sizes |

## Product rules (`rules` in the registry)
Set once per product in `.design/registry.json`. The rules that change what counts as a token or an allowed inline style:

| Rule | Example | What it does |
|---|---|---|
| `token_scopes` | `[".ec"]` | Selectors whose custom properties count as tokens, besides `:root` and `html`. A selector also counts when it ends in the scope after a space (`html.d-col .ec`). `.ec .card` does not count: that is a component. Use it when a design system sets its tokens on a wrapper class, as EC 2.0 does on `.ec`. |
| `token_sources` | `["/stylesheets/", "/ec/ec-", "/treatbook-tokens.css"]` | The stylesheets that are the design system: href substrings (`"(inline)"` for `<style>`). Only they declare tokens. Any other sheet that sets a colour in a custom property fails `token-outside-source`, and its "tokens" do not count. Sheets loaded with `@import` are read too. Unset: every sheet counts (old behaviour). Set it for every product, or page CSS can pass by naming its own hex. |
| `type_tokens` | `"^--d-h[12]$"` | A regex of extra token names on the type scale, for fluid sizes that are not named `--text-*`. Only these sizes get 0.5px slack, because `clamp()` rounds differently on the probe and the element. `--text-*` sizes must match exactly. |
| `inline_style_allow_props` | `["left", "width", "top", "height"]` | An inline style passes only if it sets nothing but these properties. For data geometry, such as timeline bars placed with `left`/`width`. A style that also sets a colour still fails. |
| `inline_style_allow_selectors` | `[".tl__bar"]` | An inline style passes on elements that match one of these. Prefer `inline_style_allow_props`. |

Where tokens come from (no product rule needed):
- Any rule whose selector list has a `:root`, `:host` or `html` part. Each part of the list is read on its own, so Tailwind 4's `:root, :host` (inside `@layer theme`) counts. A part may carry its own state: `:root.dark`, `html[data-theme]`, `:where(:root)`.
- The computed value on `<body>` of every custom property a token source declares. So tokens re-pointed on a body scope (`body.mk-buyer { --color-brand: ... }`, as the EC 2.0 buyer layer does) count, and so do tokens that exist only there. A property set on a component (`.card { --x: ... }`) does not reach `<body>`, so it does not count.

Tokens are read twice: the raw value, and the live value of `var(--name)` on a probe inside the first `token_scopes` element. So a token that points at another token still counts. A token declared in a nested scope (`.ec .v2 { --v2-h1: 48px }`) is also read on a probe inside the first element that matches that selector, so it resolves where it is declared, at the current viewport (a `@media` override inside that scope applies). `info` in the report lists `token_scopes`, `type_scale` (exact), `type_fluid` (with slack) and `inline_styles_allowed`.

Do not use `allow_colours` or `"colours": "warn"` to get past real hits. Tailwind 4 and body-scoped tokens need no `allow_colours` list: drop one that only lists token values. A raw hex in a component rule is a real hit: give it a token.

## Known limits
- A raw hex that equals a token value passes the colour rule. Source-level hallmark `NakedHex` still needs to run for that.
- Registry is JSON for now (no YAML parser without a download). Move to YAML later.
- Screenshot match is pixel based. Mockups are low fidelity, so set `max_diff_pct` loosely, or leave it off to get the number only. Fonts and text wrap can move pixels.
- Saved dev pages carry dev widgets (for example the Rails mini-profiler). Use `exclude_selectors`.

## Screenshot match
Add one of these to a registry entry:
- `"mockup": "http://.../locked.html"`: render the locked HTML at the same size and compare.
- `"mockup_png": "path/to/locked.png"`: compare to a saved PNG (path is relative to the registry file).

Optional: `"max_diff_pct": 2` (fail above this), `"tolerance": 16` (colour step that counts as different).
Images go to `shots/` in the per-run temp dir (`.built.png`, `.locked.png`, `.diff.png`).
Example: `node run.mjs examples/match.registry.json`.
