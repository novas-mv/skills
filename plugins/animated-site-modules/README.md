# animated-site-modules

![animated-site-modules version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fanimated-site-modules%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A Claude Code skill with 30 animated effects for websites. It helps Claude pick the right effect
for a page, and build it in your project's own style.

[See all 30 move](https://raw.githack.com/robonuggets/cinematic-site-components/master/index.html).
If you see a "One more step" notice, click "Open the page".

## Pick by goal

| The page needs to | Effects to try |
|---|---|
| Open with a strong headline | text-mask, curtain-reveal, typewriter |
| Walk through features in order | sticky-stack, sticky-cards, horizontal-scroll |
| Show before and after | cursor-reveal, split-scroll |
| Show a gallery | accordion-slider, coverflow, drag-pan, image-trail |
| Show numbers | odometer |
| Make the main button stand out | particle-button, cursor-reactive |

The full list is in the [catalog](skills/animated-site-modules/references/catalog.md).

## How it works

Each effect has a short recipe: when to use it, when not to, what to change, and what breaks on
phones or for people who need less motion. Claude builds the effect again with your colours, type
and content. It uses one main effect per page, two at most.

## Use it

- "Which effect should I use to show our features?"
- "Make this hero move, but keep it calm"

For buttons and menus inside an app, use [micro-motion](../micro-motion).

## Credit

The effects come from
[cinematic-site-components](https://github.com/robonuggets/cinematic-site-components) by Jay from
RoboLabs, under the MIT License. Each recipe links to its source file.

## Install

```bash
claude plugin install animated-site-modules@novas
```

Restart Claude Code after you install.
