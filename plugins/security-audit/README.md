# security-audit

![security-audit version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fsecurity-audit%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

Cloudflare's [security-audit skill](https://github.com/cloudflare/security-audit-skill), packaged as
a plugin. The skill files are an unmodified copy of upstream commit
[`ff8913c`](https://github.com/cloudflare/security-audit-skill/tree/ff8913ca900023b4b50b7d0db54fb9c321d7d29f)
(17 December 2026).

## What it can do

| Ask for | What runs | Size |
|---|---|---|
| A security question or a focused review | Guidance. It writes no files. | Your session |
| A review of one change | Diff review: one read-only pass over a branch, PR or MR | 1 agent, minutes |
| A full audit | Unit review: one agent for each group of about 12 files, then second checks | 50 to 65 agents for 50,000 to 80,000 lines, before the later passes |
| A six-phase audit | Reproduces findings in a sandbox and keeps a coverage ledger. Profiles: `quick`, `standard`, `deep`. | 120 to 150 agents, 6 to 9 hours |
| A threat model | Writes a draft for the owners to correct | One pass |

The sizes are Cloudflare's own measurements. Claude tells you the plan and waits for your approval
before it starts agents.

## Use it

- "Is this upload handler safe?"
- "Security review of this branch against main"
- "Security audit this codebase"
- "Six-phase audit, quick profile, only the changes since main, with a budget of 25 agents"

Reports describe open vulnerabilities, so keep them out of the repo. The dependency check sends public
package names and versions to an advisory database. It asks first.

## What it needs

- Node.js 18 or later, and git.

## Install

```bash
claude plugin install security-audit@novas
```

Restart Claude Code after you install.

## Licence

MIT, copyright Cloudflare, Inc. See [LICENSE](skills/security-audit/LICENSE).
