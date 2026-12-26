# design-harness

![design-harness version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnovas-mv%2Fskills%2Fmain%2Fplugins%2Fdesign-harness%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=555)

Two Claude Code skills and a page check. Together they make a mockup with a product's own design
system, and later check that the build matches it.

## How a mockup is made

| | Step | What does it |
|---|---|---|
| 1 | Find the design system | Reads the product's styling profile (`design-styling*.md`). It names the design system, its tokens and its class rules. No profile: the harness stops and asks. |
| 2 | UX | [Intent](https://github.com/ghaida/intent), by Ghaida Zahran. Plans the states, the words and keyboard use. |
| 3 | Layout | [anti-ui-slop](https://uizze.com), by UIZZE. Or [impeccable](https://github.com/pbakaus/impeccable), by Paul Bakaus, if you ask for it. |
| 4 | Layout rules | The `os-ds-principles` skill measures the layout. |
| 5 | Real styles | The mockup uses the product's own CSS. No made-up classes, no raw colours. |
| 6 | Page check | Finds classes, colours and type sizes that are not in the design system. |
| 7 | Design Slop Cop | [Design Slop Cop](https://github.com/AdrianKrebs/design-slop-cop), by Adrian Krebs. Finds signs that a page looks AI-made. |

You see the mockup only after it passes both checks. The product's design system wins over every
tool.

## After you approve it

When you say "lock", the harness saves screenshots of the approved mockup. The build is checked
against them. Design Slop Cop also runs on each built page. If the product has a source check
such as hallmark, that runs on the code.

## The two skills

- [`design-harness`](skills/design-harness/SKILL.md) runs the steps above. Use it for any design
  decision that needs a mockup.
- [`os-ds-principles`](skills/os-ds-principles/SKILL.md) is a list of layout rules with numbers,
  from the book *Practical UI*. Examples: 48px main buttons, 4.5:1 contrast for small text, one
  main action per view. You can use it alone to review a screen.

## Use it

- "Use the design harness to mock up a better empty state for this page"
- "Check this form against the os-ds principles"

## What it needs

- The Intent plugin, and anti-ui-slop or impeccable.
- Design Slop Cop. The [main README](../../README.md) has the install command.
- The `browse` tool from [gstack](https://github.com/garrytan/gstack), for the page check.
- A styling profile in the product repo.

## What is in the folder

| Path | What it is |
|---|---|
| [`skills/`](skills) | The two skills |
| [`check/`](check) | The page check, with [its own guide](check/README.md) |
| [`docs/`](docs) | Two HTML pages that explain a design session. Download them and open them in a browser |

## Install

```bash
claude plugin install design-harness@novas
```

Restart Claude Code after you install.
