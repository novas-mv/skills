# micro-motion

![micro-motion version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fmicro-motion%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code skill for small motion in a product: a button press, a menu that opens, a message
that slides in. It gives Claude one set of timings, so every part of an app moves the same way.

## The ten recipes

1. Button press
2. Toggle switch
3. Dropdown, menu and popover
4. Modal
5. Sheet
6. Toast
7. List add, remove and reorder
8. Tab indicator
9. Accordion
10. Copy and success feedback

Each recipe has CSS, Motion and GSAP versions, and a line for the Calm style. The rules below apply
to all of them.

## The main rules

- Feedback takes 100 to 150 ms. Most changes take 150 to 250 ms.
- Things leave faster than they arrive.
- A second click turns the motion around from where it is. It does not jump.
- Nothing moves when the page first loads.
- If a person turned motion off on their device, nothing slides or grows. Short fades stay.

There are two styles: **Default**, and **Calm** for quiet or luxury products. If your project has
its own motion profile, that wins.

## Use it

- "Make this menu feel smoother"
- "Why does this modal feel slow?"
- "Add a copied state to this button"

To see the recipes move, download [`demo/index.html`](skills/micro-motion/demo/index.html) and open
it in a browser. It has a slow-motion switch.

For big scroll effects on a website, use [animated-site-modules](../animated-site-modules).

## What is in the folder

| Path | What it is |
|---|---|
| [`SKILL.md`](skills/micro-motion/SKILL.md) | How the skill works |
| [`principles.md`](skills/micro-motion/references/principles.md) | When to use motion, and what moves |
| [`tokens.md`](skills/micro-motion/references/tokens.md) | The timings, curves and springs |
| [`runtime.md`](skills/micro-motion/references/runtime.md) | How to choose CSS, Motion or GSAP |
| [`recipes.md`](skills/micro-motion/references/recipes.md) | The ten recipes |
| [`checklist.md`](skills/micro-motion/references/checklist.md) | What to check, and common faults |

## Install

```bash
claude plugin install micro-motion@novas
```

Restart Claude Code after you install.
