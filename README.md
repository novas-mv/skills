# novas-mv/skills

Claude Code plugins from novas-mv: a design workflow, a few desktop-app mods, two motion
skills, a release command and a security audit. Most come from real working sessions.

Open a name to read what it does, how to use it and what it needs.

| Plugin | Version | What it gives you |
|---|---|---|
| [`design-pm`](plugins/design-pm) | ![design-pm version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdesign-pm%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | The **design-pm-hub** agent and the **design-pm** skill. It runs a design backlog with a human designer who makes every decision. It shows each decision as a screenshot with numbered problems beside a mockup of the fix. It starts one design session per issue, a build session per locked decision, and a separate check session before any MR. |
| [`design-pm-beta`](plugins/design-pm-beta) | ![design-pm-beta version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdesign-pm-beta%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | **Beta.** The lean design-pm: the same rules, one short file per role, far fewer tokens per session. Use it in place of design-pm, not with it. |
| [`design-harness`](plugins/design-harness) | ![design-harness version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdesign-harness%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Makes mockups in three layers: UX structure, UI shape, then the product's own styling. Checks a build against the locked mockup. design-pm needs it. |
| [`session-board`](plugins/session-board) | ![session-board version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fsession-board%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Desktop app mod. Puts a status icon on each session title and adds a `/board` sorted by priority. |
| [`decision-queue`](plugins/decision-queue) | ![decision-queue version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdecision-queue%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Desktop app mod. `/decisions` lists every decision that waits on you: the ask, what changed, pictures and links. Buttons send your answer to the right session. |
| [`jev`](plugins/jev) | ![jev version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fjev%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Say "use Jev to sort these". Claude sends each text with typed questions to Jev on OpenRouter. Fast and almost free. |
| [`model-router`](plugins/model-router) | ![model-router version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fmodel-router%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Jev sizes each message and sends small jobs to a smaller model. OFF until you turn it on. |
| [`mods-pane`](plugins/mods-pane) | ![mods-pane version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fmods-pane%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Desktop app mod. One side pane (`/mods`) for the router switch, its counts and the decision count. |
| [`micro-motion`](plugins/micro-motion) | ![micro-motion version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fmicro-motion%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Easing, duration and spring tokens plus 10 recipes for UI micro-interactions in CSS, Motion and GSAP. |
| [`animated-site-modules`](plugins/animated-site-modules) | ![animated-site-modules version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fanimated-site-modules%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | 30 animated website effects (scroll, hover, click, ambient) with when-to-use rules and re-theme recipes. |
| [`ribbon-slim`](plugins/ribbon-slim) | ![ribbon-slim version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fribbon-slim%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Desktop app mod. One row of usage bars and a cache chip that fit a narrow chat column. |
| [`release`](plugins/release) | ![release version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Frelease%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Type `/release:release` to test, review, commit, push and open a PR or MR. It never merges or deploys. |
| [`security-audit`](plugins/security-audit) | ![security-audit version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fsecurity-audit%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555) | Cloudflare's skill for security reviews and full codebase audits. Separate agents check each finding. |

## Install

Add the marketplace once:

```bash
claude plugin marketplace add novas-mv/skills
```

Then install what you need. For the design workflow:

```bash
claude plugin install design-pm@novas
```

```bash
claude plugin install design-harness@novas
```

Other plugins install the same way: `claude plugin install <name>@novas`.
Restart Claude Code after you install.

## Get updates

```bash
claude plugin marketplace update novas && claude plugin update design-pm@novas
```

Restart Claude Code after you update.

To see which version you have, run `claude plugin list`. The [change list](CHANGELOG.md) says what is
new.

## Stable or beta

`design-pm` is the stable version. `design-pm-beta` is a shorter version that loads far fewer tokens in each
session. It is new, so it has little real use so far. Turn on only one:

```bash
claude plugin disable design-pm@novas
```

```bash
claude plugin install design-pm-beta@novas
```

## How to use design-pm

**What you need**

- The Claude desktop app, in the Code tab. Only the desktop app can start sessions. In a
  terminal the hub can plan, but you start each session yourself.
- `design-pm` and `design-harness`. `session-board` is optional: it shows a status icon on
  each session title.
- [anti-ui-slop](https://uizze.com), the default layout skill for mockups. Install it once:
  `npx skills add https://uizze.com --skill anti-ui-slop -g -a claude-code`. To use impeccable
  instead, ask for it, or put `UI shape: impeccable` in the product's styling profile.
- [Design Slop Cop](https://github.com/AdrianKrebs/design-slop-cop), which checks mockups and
  built pages for signs that they look AI-made. Install it once (it downloads a browser of about
  165 MB):
  `git clone https://github.com/AdrianKrebs/design-slop-cop ~/.local/share/design-slop-cop && cd ~/.local/share/design-slop-cop && npm ci --ignore-scripts && ./node_modules/.bin/playwright install chromium`
- A profile in the product repo at `.claude/design-pm-profile.md`. If there is none, the hub
  copies the [template](plugins/design-pm/skills/design-pm/profiles/TEMPLATE.md) there and
  fills it in with you.

**Start it**

- Open a session in the product repo.
- Type `/design-pm:design-pm`, or say "Use the design-pm skill".
- Give it your issues. Example: "design-pm: take #412, #415 and #420".
- In a terminal: `claude --agent design-pm:design-pm-hub`, then your issues.

**What happens next**

1. The hub checks main first. If an issue is already shipped, it shows the proof and asks to
   close the issue.
2. Each open issue gets its own design session.
3. The design session takes a screenshot of the current screen. It puts numbers on the problems
   and shows a mockup of the fix next to the screenshot.
4. The designer decides. When the designer says "lock", the session makes build-ready issues
   and starts a build.
5. The build runs in its own worktree and is checked against the locked mockup.
6. A different session checks the build by eye and clicks through each flow.
7. The hub asks before each MR.

**Useful phrases**

- "status check": shows all sessions and what each one waits on.
- "what's next on the design queue": a list in priority order.
- "resume the hub": continues after a break.

## Jev and the model router

`jev` needs an OpenRouter key in the macOS Keychain, never in a file:

```bash
security add-generic-password -a "$USER" -s openrouter-api-key -w
```

The router is OFF until you say "turn the model router on" or use `/router on`. While it is ON,
every message you type goes through OpenRouter to TypeSafe, the company that makes Jev. Keep it
OFF for private work.

## Versions

Each plugin has its own version, in `plugins/<name>/.claude-plugin/plugin.json`. The badges read it
from there. When you change a plugin:

1. Raise its version.
2. Add a line to [CHANGELOG.md](CHANGELOG.md).

The repo has a version too, in `.claude-plugin/marketplace.json`. Each repo version is a
[release](https://github.com/novas-mv/skills/releases).

## Rules for this repo

This repo is public. Never commit secrets, tokens, keys, real emails, client data, session ids
or local paths. Use made-up names (Acme, `example.com`) in examples and tests.

## Licence

MIT. See [LICENSE](LICENSE). Third-party credits are in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
