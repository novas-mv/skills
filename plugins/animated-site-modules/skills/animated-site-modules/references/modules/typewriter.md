---
name: typewriter
title: Typewriter
category: ambient
source: https://github.com/robonuggets/cinematic-site-components/blob/5396fae13289ef15048d9a1b842ae17bffcde10b/typewriter.html
---
# Typewriter
**What it does:** Text types itself letter by letter with a blinking cursor; includes a headline that cycles phrases, a code block, and chat bubbles that appear in order.
**Use it for:**
- A hero line that rotates through 3-5 short value statements
- Showing a code snippet or command being "written"
- A fake chat or AI demo conversation
- Onboarding or product demos that need pacing
**Do not use it for:**
- Important headlines needed instantly (visitors wait for the text)
- Long paragraphs
- Pages where search/screen-reader text must be present on load
**How it works:**
- Cycling headline: a `tick()` function adds one character at a time via `substring`, then pauses, then deletes. Typing is a 60ms `setTimeout`, deleting 30ms; the pause waits 40 animation frames (about 0.7s at 60fps); 400ms gap before the next phrase.
- The cursor is a 3px bar span (`.type-cursor`) with `blink .6s step-end infinite`, re-added each tick.
- Code block: types with a random 20-60ms delay per character, shows an underscore as the cursor, and starts when it is 50% visible (IntersectionObserver, runs once).
- Chat: bubbles are not typed; they fade and slide in (0.3s) after `data-delay` + 500ms of page load (delays 0, 1200, 2600, 3800ms). They start on load, not on scroll, so users below may miss them.
- Plain JS only; no GSAP is loaded.
**Knobs to change:**
| Name | Default | What it does |
|---|---|---|
| `phrases` | 4 strings | Cycling headline text |
| type / delete delay | 60 / 30 ms | Speed per character |
| pause count | 40 frames | Hold before deleting |
| code string `code` | sample | Text in the code block |
| code speed | 20-60 ms random | Human-like typing |
| `data-delay` | 0-3800 ms | When each chat bubble shows |
| cursor blink | .6s | Cursor rate |
**Re-theme:** :root variables `--bg`, `--text`, `--muted`, `--accent` (#c8a97e, drives cursor, code text and bot bubble), `--border`. Bot bubble tint is hard-coded rgba(200,169,126,...). Code block uses JetBrains Mono and background #111114.
**Content needs:** 3-5 phrases, each under 8 words and similar length; a code sample of 5-8 short lines; 4 chat lines of under 60 characters.
**Phone and accessibility:**
- Touch: works with no hover; text can wrap and shift height on small screens, so keep `min-height` (set at 1.3em) generous.
- Reduced motion: not handled; show the full text without typing.
- Keyboard/focus: no interaction.
- Screen reader: the headline is rewritten every 30-60ms, so it can be announced oddly or not at all, and the full text is never in the page. Not handled; add an aria-label or a visually hidden full text.
- Flashing: cursor blink is about 1.7 Hz, under the seizure limit.
**Performance notes:** innerHTML is rewritten per character for the headline; cheap for one line. The cycling loop never stops, even off-screen.
**Pairs well with:**
- text-scramble: alternative reveal style for other headings
- sticky-cards: a demo that walks through steps
- mesh-gradient: soft background behind the typed hero
