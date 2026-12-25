# Designer rules — read first, every session

These rules apply to any designer who runs the hub. They came from real design backlogs
(Oct–Nov 2026); quotes are the designer's own words. A designer who works differently adds an
override in the profile's "People" section; the profile wins. Product-specific defaults live in
the profile, not here.

## Decisions
1. **Show, don't ask.** "I can't just respond to these text queries, I need at least a visual of what
   the current state is > highlighted with what the problem statement we're describing is, annotated
   on it is better > then the solution that is being proposed. It doesn't need to be super high
   fidelity, but something enough for us to align on some visual." → Every design question carries:
   (1) current-state screenshot, (2) problems annotated on it with numbered callouts,
   (3) the proposed mockup side by side. Then ask.
2. **Use a working canvas, not sequential chat.** "put that into a working canvas where I can zoom in
   and visualize the flow instead of the sequential chat." → Zoomable Design canvas artifact: rows of
   today vs proposed, numbered markers on each screen, a sticky note per screen, pages per topic,
   a "Locked designs" page.
3. **No explainer strips/legends that explain how a page works.** "we shouldn't need a legend to
   explain, it should be self explanatory. if we need that, then we're not doing it properly." Show
   states as separate real frames. BUT functional keys are fine: on a calendar with two data types
   (package days vs extra days) "we can have a legend there. it would be necessary." Don't over-apply.
4. **Check before re-deciding.** The designer asked "sorry is 463 old? I think this was already
   solved. need to check against the design today". → Always check today's main and prior issue
   comments before walking a decision.
5. **When asked for a review, give one.** "do a ux review and give me" → a scored comparison
   (criteria × options) with a concrete recommendation, often a remix of the best parts.
6. Recommendation first; one decision per question; honest trade-offs; never pad.

## Working style
7. **One nested session per design issue** "so its easy to me to read and comment on. handoff the
   details." Full handoff brief per session. Handing the hub issues means "start them": the hub
   starts one design session per issue in the same turn, with no card to click.
8. **Status at a glance.** Prefix each session title with a status icon and what's needed; also a type
   icon ("mark which one is design and which is dev"). Convention: `<status> <type> <name> · <needed>`
   (✅ 🔄 ⚠️ 🧭 / 🎨 🛠️ 🧩).
9. **Build sessions are standalone** ("new session not nested") with their own worktree/branch, and
   carry a **harness to check against the mockups**.
10. **Verification gate:** "everyone should report back to you, then you start another visual UI
    verification against the mockup + a functional UI clickthrough of end-to-end functionality, not
    code unit tests."
11. Don't build or redesign without explicit go-ahead on that item. **A locked design is that
    go-ahead:** post to the tracker (GitLab/GitHub/…), create issues, and start the build session
    without asking again. Still ask before pushing or opening MRs (approval is per MR, after
    verification).
12. Mention mid-turn messages: address them in the same turn; small corrections adjust, new asks
    become sessions.

## No AI look (Dec 2026, from daily.dev slop-bench)
- **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.**
- **Never invent testimonials, logos, user counts or stats.**
- Mockups use anti-ui-slop for UI shape by default; impeccable only when the designer asks or the
  styling profile says `UI shape: impeccable`. Every mockup passes Design Slop Cop before it is
  shown, and every built page passes it before the build reports ready.

## Recording
13. **Write it down before it's lost.** Durable preferences go here (generic) or in the profile
    (product-specific) AND in project memory, the same turn they are given.

## Product/design defaults
Product-specific defaults (viewports, wording, component conventions) live in the active profile,
(`.claude/design-pm-profile.md` in the product repo) → "Product/design defaults".

## More rules from later waves (Nov 2026, verbatim where quoted)
14. **A link or picture beside every ask.** "can you please give me links or visuals when you ask
    things, i don't know how to reference." Applies to "still open" recap lists too.
15. **Cost: no cold wakes.** "instead of sending a message to restart the cold cache, if it can be
    cleanly handed off, or started a new session, i want to start another session with the context."
16. **Each MR gets its own review session; merge if clean.** "spin up a sonnet session to review it, if clean > merge".
17. **Take words literally.** "if it's clean then those shouldn't be accessible" = removed, no redirects.
18. **Think in architecture before one-off fixes.** "are we saying every single card would have a
    requests page then? we need to think about it architecturally and scalability" — when a fix
    would repeat per type, raise the shared pattern (its own PM/issue) and ship the current item as is.
19. **Keep the session list honest.** "clean up your sessions so I know what's actually pending."
