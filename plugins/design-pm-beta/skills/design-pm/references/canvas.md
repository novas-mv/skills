# Canvas and mockups

**Make it** from the **Design** artifact type: `mcp__claude-artifacts__*` (`list_types`, `create_from_type` once,
then `publish_files` with `mode: "patch"`), or `Artifact` (`action: quickstart, intent: design`). Follow the type's
own instructions. If the product has a canvas already, add a page to it. Save the link in the snapshot.

**Layout.** One page per issue. Top row "Decisions": one small frame per decision (cropped, ringed, one question,
max 2 options, your pick first). Below: rows Today, Proposed and states, in flow order, short titles, one sticky
note per screen, no questions mixed in. One "Locked designs" page for all issues: "Locked by <designer> · <date>".
Markers: 48px circle, white halo, red #BE123C today, blue #0369A1 proposed.

**Publish.** Upload screenshots as assets and use the `/_blob` URL. Write `canvas.json` first, then one artboard
per call. The designer edits the canvas too: read `canvas.json` fresh before a change. A refused publish means
someone saved: read, merge, publish again.

**Mockups on the real shell.** Capture the live page HTML (no scripts), replace the main content with real
design-system classes, render with the app's compiled CSS. For one new control, inject it into the live page.
Prefix mockup-only classes `mk-`; short names such as `.run` or `.on` collide with app utilities. No AI images.
