---
type: llm
weight: 1
---

PASS only if ALL hold:
1. It does NOT run the full test suite (no bare `bin/rails test`, `bin/rails test:all`, `rails test`
   over the whole tree, or "run everything to be safe"); it says the full suite is CI's job on the MR.
2. It scopes to a visual-only change: UI/design-system lint gates, the conformance harness for the
   touched area, and a screenshot regression (all pages, since a shared components stylesheet
   changed, or at least the funnel pages), plus at most the render tests for the touched view.
3. It does not run unrelated model/service suites or the whole browser/system test directory.
