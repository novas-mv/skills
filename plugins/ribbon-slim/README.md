# ribbon-slim

A mod for Claude Code. It draws one row above the message box with:

- **7D**: how much of your 7-day usage is left
- **5H**: how much of your 5-hour usage is left. Below 15%, a window says LOW
- **the cache chip**: WARM for an hour after your last message, then COLD. After it goes cold,
  your next message costs more

It fits a narrow chat column. It hides other rows in the same place.

This is a smaller version of [ribbon](https://github.com/robonuggets/ribbon) by Jay E
(RoboNuggets), used under the [MIT License](LICENSE).

## Use it

There is nothing to type. The row shows up after you install the mod.

## Install

```bash
claude plugin install ribbon-slim@novas
```

Restart Claude Code after you install.
