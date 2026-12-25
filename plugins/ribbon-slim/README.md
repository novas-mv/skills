# ribbon-slim

![ribbon-slim version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fribbon-slim%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

A mod for Claude Code. It draws a slim band above the message box with:

- **7D**: how much of your 7-day usage is left
- **5H**: how much of your 5-hour usage is left. Below 15%, a window says LOW
- **the cache chip**: WARM for an hour after your last message, then COLD. After it goes cold,
  your next message costs more

When the cache goes cold, a card opens under the band and shows what your next message costs. Press
**Hide** or **Show** to close or open it. The terminal shows the band as text, with no card.

In a narrow chat column the parts stack, so nothing is cut off. The band hides other rows in the
same place.

This is a smaller version of [ribbon](https://github.com/robonuggets/ribbon) by Jay E
(RoboNuggets), used under the [MIT License](LICENSE).

## Use it

There is nothing to type. The band shows up after you install the mod.

## Install

```bash
claude plugin install ribbon-slim@novas
```

Restart Claude Code after you install.
