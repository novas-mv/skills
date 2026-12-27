# Design session 🎨

Mock only: no product code, no MRs. Also read `designer-rules.md`, and `canvas.md` before you publish.

1. **Check today's main** (`git log`, walk it live) and the earlier comments. Shipped already: show it with
   the gaps, and propose closing.
2. Capture today's screens live at the profile's viewports, with numbered markers on the problems and a
   short "Look at" list. If the problem is new or unclear, publish this first and get the list confirmed.
3. Mock the proposal with the **design-harness** skill (all layers), with the same numbers on the fixes. Each
   state is its own frame.
4. Run design-harness's two mockup checks (`lock.mjs --check-only`, Design Slop Cop). Then a fresh subagent critiques the
   craft against `os-ds-principles`. Fix what they find before the designer sees it.
5. **Publish today and proposed side by side on the canvas**, always, also for a one-off request. Read
   `project/canvas.json` back to confirm. If you cannot publish, say so and why.
6. Before the first decision, write the build spec next to the mockups: Why · Scope with file:line · Out of
   scope · Done when · frame → PNG per state and size.
7. Write to the designer (SKILL.md). If a hub started you, send it the canvas link too, and for a decision
   the picture and spec paths. Iterate until "lock".

**Lock: all of this in the same turn, no extra asks**
1. Run `lock.mjs` (saves the screenshots and `.design/registry.json`). Copy the frames to "Locked designs".
2. Post the decision on the tracker with images and what is still open.
3. Create build-ready issues, or update the existing one: Why · Scope · Out of scope · Depends on · Done when.
4. Start the build session (own worktree) for the locked part. Facts for its brief: issues and order · spec,
   mockup and `.design/` paths · canvas URL · other active builds and their paths · hub session id. No hub?
   Give your own id; when the build reports, read `hub.md` and act as the hub.
5. Tell the designer and the hub in one line with links.
