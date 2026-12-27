# Designer rules: read first, every session

From real design backlogs (Oct–Dec 2026). Quotes are the designer's own words. The profile's "People"
section can override a rule. Product-specific defaults live in the profile.

## Showing and asking
1. **Show, don't ask.** "I can't just respond to these text queries, I need at least a visual". Every
   design question has the current state, the problems numbered on it, and the proposal with the same
   numbers, plus a short "Look at" list. Low fidelity is fine. Leave the markers out only when asked.
2. **Canvas for review, picture for decisions.** "put that into a working canvas where I can zoom in and
   visualize the flow". The designer runs many sessions, does not go back to the canvas
   after the big comment rounds, and approves from the picture. What to send when: SKILL.md §3.
3. **A link or picture beside every other ask too**, also in "still open" lists. "i don't know how to
   reference."
4. **One decision per question.** Recommendation first, honest trade-offs, no padding.
5. **Asked for a review? Give one.** A scored comparison (criteria × options) and a concrete
   recommendation, often a remix of the best parts.
6. **Check before re-deciding.** "sorry is 463 old? I think this was already solved." Check today's main
   and earlier issue comments first.
7. **Show shipped work.** Show a live screenshot of what was resolved, not only a status note.

## The design itself
8. **No legends that explain how a page works.** "it should be self explanatory. if we need that, then
   we're not doing it properly." Functional keys are fine, e.g. a calendar with two data types.
9. **No explainer subtext.** Explanations everywhere make the UI busy. Default
   to no helper line. First ask if the control or a 1–2 word marker already says it.
10. **Never invent testimonials, logos, user counts or stats.**
11. **Craft is checked before anyone sees it.** Every mockup, and every build, passes the design-harness checks and an
    independent craft critique (SKILL.md §3 step 3). "Matches the frame" is not enough when the frame is unrefined.
12. **Spacing and edges are part of done.** Measure field
    edges against the card's content box, and the gap scale (field → hint → next field). Run the
    product's layout audit if it has one. A hint sits directly under its control.
13. **Think in architecture before one-off fixes.** "are we saying every single card would have a requests
    page then?" If a fix would repeat per type, raise the shared pattern as its own issue and ship the
    current item as is.
14. **Take words literally.** "if it's clean then those shouldn't be accessible" = removed, no redirects.

## Running the work
15. **One session per design issue**, "so its easy to me to read and comment on".
16. **Nothing waits on the designer after a lock.** The lock is the OK to post, create
    issues and start the build. Still ask for
    anything not locked, for closing issues, and for each push or MR.
17. **Independent verification.** "another visual UI verification against the mockup + a functional UI
    clickthrough of end-to-end functionality, not code unit tests."
18. **Each MR gets its own review session.** "spin up a sonnet session to review it, if
    clean > merge".
19. **No cold wakes.** "instead of sending a message to restart the cold cache [...] i want to start another
    session with the context."
20. **Close only the designer's own design issues** (assigned to them AND design-related). List the rest.
21. **Keep the session list honest.** "clean up your sessions so I know what's actually pending."
22. A message in the middle of a turn is handled in that turn. A small correction: adjust. A new ask: a session.
