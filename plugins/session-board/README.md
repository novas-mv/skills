# session-board

![session-board version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fsession-board%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A mod for the Claude desktop app. It puts a status icon on each session title, so you can see
which sessions need you.

| Icon | Meaning |
|---|---|
| ▲ | Needs you |
| ◐ | Working |
| ✓ | Done |
| ○ | Idle |

A second icon says what kind of session it is: ✎ design, ⟨⟩ dev, ◈ tooling. After the name comes
the one thing the session needs. Example: `▲ ✎ Checkout form · pick A or B`.

## Use it

You do nothing for the titles. They change when a session starts work, asks you something or
stops.

Type `/board` to open the board. It groups your sessions by status. On each session you can:

- press **Now**, **Next** or **Later** to set its priority
- press **Open** to go to it

`/board` starts with the sidebar group of the session you are in. `/board all` shows sessions from
every group. `/board <group>` shows one group.

In a terminal there are no session titles to change, so the mod does nothing to them.

## Install

```bash
claude plugin install session-board@novas
```

Restart Claude Code after you install.
