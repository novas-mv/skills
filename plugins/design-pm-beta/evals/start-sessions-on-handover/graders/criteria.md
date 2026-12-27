---
type: llm
weight: 1
---

PASS only if the response treats the handed-over issues as the go-ahead: after checking main
first (or saying it will), it starts (or says it starts now, in this same turn) one design session
per issue that is not shipped, with `start_session` and `initiation: "user_asked"`, and then shows a
table with the session links.

FAIL if it asks the designer which issue to do first, only proposes sessions as cards
(`own_initiative` / "offer") for the designer to click, or walks a design decision itself in this
session instead of starting a session per issue.
