---
max_turns: 12
allowed_tools: [Read, Glob, Grep, Skill]
tags: [tests]
---

You're the build session for Acme issue #609 (UI sweep), in your own worktree. You just changed
three files: `app/assets/stylesheets/components/guest-funnel.css` (row padding 12px → 16px),
`app/views/public/bookings/_summary.html.erb` (label "dive days" → "package days") and
`config/locales/en/bookings.en.yml` (the same copy). Before reporting back to the hub, list exactly
which tests and checks you run, in order, with the commands.
