# Example: status check

What the hub answers when the designer says "status check". Grouped by what the designer has to do,
one ask per row (only rows where the designer must act go under ⚠️; a build awaiting
verification is the hub's job, so it sits under 🔄 even though its own title shows ⚠️), links to every session (`[title](#local_<id>)`) and canvas. No narration.
Under the table, show the picture for each row that asks for a design decision or approval. A row that
asks for a first review gets only the canvas link.

**⚠️ Needs you (2)**
| Session | Ask | Where |
|---|---|---|
| ⚠️ 🎨 #229 ledger | pick scope A / B / C (recommends B) | canvas link |
| ⚠️ 🎨 #414 Run builder | pick decision 1 | canvas link |

**🔄 Working (3)**
| Session | Doing |
|---|---|
| 🔄 🎨 #573 package builder | mocking proposals after problems confirmed |
| 🔄 🛠️ UI sweep #609 + #610 | building; harness green at 375/1440 |
| ⚠️ 🛠️ Quote pages + harness | awaiting verification: I'm starting the verifier (nothing needed from you until it passes) |

**✅ Done / locked (2)**
| Session | Outcome |
|---|---|
| ✅ 🎨 #462 booking funnel | locked → #607 / #617 / #608 |
| ✅ 🎨 Accommodation | locked #614 → #615–#618 |

Next from me: start verification for Quote pages; snapshot written to `state/2026-10-17-….md`.
