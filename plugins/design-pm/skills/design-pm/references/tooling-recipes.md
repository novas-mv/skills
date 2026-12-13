# Tooling recipes and gotchas

Generic recipes (verified Oct 2026 on macOS with Claude Code desktop). Product dev-environment
recipes (how to boot the app in a fresh worktree, seed data, dev login, deep links) live in the
profile under "Dev environment".

## Browser ($B, gstack headless browse)
- Binary: `~/.claude/skills/gstack/browse/dist/browse`; `$B goto/screenshot/js/snapshot -i/click/fill/viewport`.
- Screenshot is full-page by default; `--viewport` for the fold; `--clip x,y,w,h`.
- `file://` works only inside the current worktree: copy mockups there to render them.
- The daemon is shared across sessions in one checkout: open your own tab and re-check the URL
  before every capture.
- A closed headed window leaves the daemon stuck: kill the daemon pid from `.gstack/browse.json`.
- Custom in-page confirm dialogs (e.g. Turbo `Turbo.config.forms.confirm`) are DOM, not native:
  click the dialog's OK button, not a dialog-accept command.
- The built-in Claude Browser pane may refuse localhost; use $B for local dev servers.

## Mockups
- No AI image generation for decision boards by default: HTML mockups on the real product shell are
  more faithful (exact tokens, editable). See `visual-decision-boards.md`.

## Tracker: GitLab (`glab`)
- `glab api --hostname <host> projects/<id>/...`; post bodies with `-F body=@file.md`.
- `glab api -F file=@x.png` does NOT upload files (HTTP 400). Upload with node instead:
  ```js
  // tok=$(glab config get token --host <host>)  (never print or commit it)
  const fd = new FormData();
  fd.append('file', new Blob([fs.readFileSync(path)]), name);
  const r = await fetch(`https://${host}/api/v4/projects/${id}/uploads`,
    { method: 'POST', headers: { 'PRIVATE-TOKEN': process.env.TOK }, body: fd });
  // → r.json().markdown is the embed to paste into the comment
  ```
- Fix typos in an issue description: `-X PUT projects/<id>/issues/<iid> -F description=@file`.

## Tracker: GitHub (`gh`)
- `gh issue comment <n> --body-file file.md`; `gh issue create --title … --body-file …`.
- Images: GitHub has no upload API for issue bodies; publish the board as an artifact and link it,
  or commit images to a docs branch and link the raw URL (ask first).

## Shell gotchas
- zsh doesn't word-split `$var`: `for p in "a b"; do set -- $p` breaks; call a function per item.
- Don't `cd` into subfolders in Bash calls (it changes the session cwd); use absolute paths.

## Claude session tools (desktop app)
- `start_session` (fresh context + `background` ≥80 chars), `SendMessage` (`to` = the `local_…`
  session id), `list_sessions {"linked": true}`, `get_session`, `list_events` (read a child's
  transcript), `set_session_title`.
- Build sessions started from the hub can be detached by the user; they still accept SendMessage.
- Linked sessions report back automatically when they end a turn; never poll them.

## session-board plugin (optional, in this repo's marketplace)
- Exposes `mcp__session-board__set_status(status, needs, type)`; call once right before ending each
  turn. status ∈ needs_you | done | idle; `needs` ≤ 8 words; `type` ∈ design | dev | tooling.
- Turn start → 🔄 automatically; AskUserQuestion open → ⚠️; turn end without a call → falls back to
  wrap_up's ask (⚠️), a reply ending in "?" (⚠️ reply needed), else 💤.
- `/board` shows the board for the current sidebar group; `/board all` shows everything.
- Already-running sessions pick it up only after a restart (or `/reload-plugins` in a terminal).
- 🧭 titles (the hub) are never touched.
