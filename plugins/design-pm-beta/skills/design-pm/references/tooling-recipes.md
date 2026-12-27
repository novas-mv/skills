# Tooling gotchas

Only what is not obvious from the tools. How to boot the product is in the profile, "Dev environment".

## Browser (`$B` = `~/.claude/skills/gstack/browse/dist/browse`)
- The daemon is shared by all sessions in one checkout. Use your own tab, and check the URL before every
  capture. A screenshot of the wrong page is usually this.
- Commands hang after a headed window closes: kill the pid in `.gstack/browse.json`.
- `file://` works only inside the current worktree. Copy mockups there.
- Screenshots are full-page by default; `--viewport` for the fold, `--clip x,y,w,h` for a part.
- In-page confirm dialogs (e.g. Turbo) are DOM. Click their button.

## GitLab (`glab`)
- `glab api --hostname <host> projects/<id>/...`; post a body with `-F body=@file.md`; edit a description
  with `-X PUT projects/<id>/issues/<iid> -F description=@file`.
- `glab api -F file=@x.png` does not upload (HTTP 400). Use node:
  ```js
  // TOK=$(glab config get token --host <host>)  (never print or commit it)
  const fd = new FormData();
  fd.append('file', new Blob([fs.readFileSync(path)]), name);
  const r = await fetch(`https://${host}/api/v4/projects/${id}/uploads`,
    { method: 'POST', headers: { 'PRIVATE-TOKEN': process.env.TOK }, body: fd });
  // (await r.json()).markdown is the embed for the comment
  ```

## GitHub (`gh`)
- There is no upload API for issue images. Link the canvas, or commit images to a docs branch (ask first).

## design-harness scripts
- Find `check/`: `ls -d ~/.claude/plugins/*/*/design-harness/check ~/.claude/plugins/cache/*/design-harness/*/check 2>/dev/null | head -1`,
  or `plugins/design-harness/check` in this marketplace repo. Its `README.md` has the flags and registry format.

## Sessions
- `SendMessage` takes the `local_…` id. `list_events` reads a child's transcript.
- session-board: sessions that were already running need a restart to load it. It never changes 🧭 titles.
- Fresh worktree with blank styles or a seed crash: see the profile (asset build, known seed gaps).
