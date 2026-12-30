# security-audit

![security-audit version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fsecurity-audit%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

Cloudflare's [security-audit skill](https://github.com/cloudflare/security-audit-skill), packaged as
a plugin. The skill files are an unmodified copy of upstream commit
[`c1c8a8c`](https://github.com/cloudflare/security-audit-skill/tree/c1c8a8c1471069fb0e188eeaff69b8e8db6564a8)
(14 September 2026). Upstream has newer versions.

## Two modes

- **Guidance**: answers security questions and does focused reviews. It writes no files.
- **Full audit**: six phases, from mapping the code to a report. Separate agents check each finding.
  It starts only when you ask for an audit, a pen test or a report.

## Use it

- "Is this upload handler safe?"
- "Security audit this codebase, quick profile"
- "Audit the diff between main and this branch, with a budget of 25 agents"

A full audit starts many agents, so it can cost a lot. There are three profiles: `quick`, `standard`
(the default) and `deep`. You can also set a maximum number of agents.

Reports go to `~/security-audit-skill/<repo-name>/run-<N>` unless you choose another folder. They
describe open vulnerabilities, so keep them out of the repo.

## What it needs

- Node.js, for the scripts that check the report files.

## Install

```bash
claude plugin install security-audit@novas
```

Restart Claude Code after you install.

## Licence

MIT, copyright Cloudflare, Inc. See [LICENSE](skills/security-audit/LICENSE).
