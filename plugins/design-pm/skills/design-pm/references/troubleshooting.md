# Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| After compaction the hub doesn't know its sessions | No recent snapshot | `list_sessions {"linked": true}`, read each last turn (`list_events`), write a snapshot NOW |
| Snapshot and a session disagree | Snapshot is stale | Trust the session's transcript; update the snapshot |
| Screenshot shows another session's page | Shared browser daemon | Own tab; re-`goto` and re-check the URL before every capture |
| Browser commands hang after closing a headed window | Stuck daemon | Kill the pid in `.gstack/browse.json` |
| Artifact publish refused | The designer (or another session) saved the canvas | Re-read canvas.json and the artifact, merge, republish |
| Mockup looks off: wrong spacing/colors | Mockup class names collide with app utilities | Prefix mockup classes (`mk-…`); build on the real product shell |
| Image upload to GitLab → HTTP 400 | `glab api -F file=@` doesn't upload | Node FormData recipe in tooling-recipes |
| Fresh worktree: blank styles | Assets not built | Profile's asset build step |
| Fresh worktree: seed crash / missing prices | Known seed gaps | Profile's dev environment notes; fixtures add the missing data |
| Two build sessions invent two harnesses | Brief skipped the page check | Point both at the design-harness `check/run.mjs` and `.design/registry.json`; format is fixed by `lock.mjs` |
| Child session asks a design question in its own chat | Normal | Leave it for the designer there; mention it in the status table. Never answer for them |
| Session titles stale | No session-board, or session started before it was installed | `set_session_title`; restart sessions to load the plugin |
| Designer asks "is this already solved?" | Main wasn't checked | Check main, show evidence, propose closing |
