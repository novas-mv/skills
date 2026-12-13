# Example: build report → verification → verdict

## 1. Build session → hub (SendMessage), then title `⚠️ 🛠️ <name> · awaiting verification`

```
Ready for verification: Quote pages #582/#583/#584
Branch claude/quotes-583-584-redesign-e2c178 @ 1a2b3c4 (worktree …/quotes-583-584-redesign-e2c178)
Run: APP_DB_NAME=app_quotes bin/rails db:prepare && bin/rails conformance:fixtures
     server on :3081, staff login /dev/login?email=<staff user>
Harness: bin/rails design:conformance[quotes] → tmp/conformance/quotes/index.html (42/42 hard checks)
Test scope: tier ux · HIGH-RISK pricing (builder_pricing.rb, price_lines.rb), schema (1 migration)
  ran: UI lint gates, 2 schema gates, 44 mapped files incl. 5 system tests → all green (6 min)
  regression scope: touched pages only · full suite: CI on the MR
Click-through checklist:
  1. Staff builds a quote for a mixed party (diver picker, tier-change confirm) → saves
  2. Guest opens the quote at 375 → accepts → booking created, guest code shown
  3. Staff detail shows the same guest code; special requests kept
Known gaps: email preview not styled (out of scope, #5xx)
```

## 2. Hub → verifier: a fresh session with the report verbatim, the canvas + locked mockups, the issues.

## 3. Verifier → hub

```
Verification · Quote pages: FAIL (1 blocker, 2 should-fix, 3 accepted)
Canvas: "Verification · quotes" page (link)
Blocker V1: guest accept at 375 → primary button below a sticky footer, not tappable (step 2.3, screenshot)
Should-fix V2: tier label "3+ divers" vs locked "3+"; V3: 40px row height on staff detail
Functional log: 14/15 steps pass (log link)
```

## 4. Hub: forwards V1–V3 to the build session quoted; on the next PASS asks the designer
"OK to open MR for #582–#584?" (one MR each, or proposed split).
