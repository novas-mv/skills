# Changelog

## 0.6.0 (30 December 2026)

- **security-audit** (removed): it is Cloudflare's skill, so get it from
  [their repo](https://github.com/cloudflare/security-audit-skill). If you installed it from here, run
  `claude plugin uninstall security-audit@novas`.
- **release 0.1.2**: the page links to Cloudflare's repo for a full security audit.

## 0.5.1 (30 December 2026)

- **release 0.1.1**: the page now explains each step, and what `/simplify`, `/code-review` and
  `/security-review` do.

## 0.5.0 (30 December 2026)

- **security-audit 0.2.0**: updated to upstream commit `ff8913c` (17 December 2026). A full audit is now
  a unit review by default. The six phases, with the `quick`, `standard` and `deep` profiles, run only
  when you ask for them. New: a one-agent review of a single change, a threat model draft and a
  dependency check.

## 0.4.0 (30 December 2026)

- **release 0.1.0** (new): tests, reviews, commits, pushes and opens a PR or MR. It stops there.
- **security-audit 0.1.0** (new): Cloudflare's security-audit skill, unmodified, at upstream commit
  `c1c8a8c`.

## 0.3.0 (27 December 2026)

- **design-pm 0.6.0** (stable): about half the length, with each rule in one place. A first review sends
  only the canvas link. A decision or an approval sends a picture of what is being decided and the link.
  A lock given in the hub now starts the build.
- **design-pm-beta 0.7.0-beta.1** (new, beta): the lean version. Each session reads one core file and one
  short file for its role.

## 0.2.0 (26 December 2026)

- **design-pm 0.5.0**: mockups use anti-ui-slop for layout by default. impeccable is used if you ask
  for it. Design Slop Cop checks every mockup and every built page.
- **design-harness 0.2.0**: the same two tools, added to the steps for a mockup. The layout rules now
  measure the layout from either skill.
- Every plugin has a page that explains it.
- Every plugin shows its version.

## 0.1.0 (14 December 2026)

First public release:

- design-pm 0.4.0
- design-harness 0.1.0
- session-board 0.1.0
- decision-queue 0.1.2
- jev 0.1.0
- model-router 0.1.0
- mods-pane 0.1.0
- micro-motion 0.1.0
- animated-site-modules 0.1.0
- ribbon-slim 0.1.0
