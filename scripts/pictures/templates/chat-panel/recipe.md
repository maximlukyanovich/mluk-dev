# Recipe: the Claude Code panel (an agent's reply with a ready prompt)

> The old look of the extension, up to December 2026. It stays for the pictures
> already made with it; a new picture is built from `../claude-code/`.

A screenshot of the Claude Code chat in VS Code, dark theme, built in HTML. The
markup is measured to the pixel from real screenshots (1052 px wide, 125 %
zoom). Only the content changes: the texts and the times; the input field stays
as it is.

## Two kinds of header

- **A thread** (`example-thread-en.html`, `example-thread-ru.html`): the time,
  the user's message in a frame (a command in the monospace font: class
  `user cmd` + `mono`), the thread's vertical line, the reply's time, the
  agent's reply with a grey dot on the left (`reply dot`).
- **A pinned prompt** (`example-sticky-en.html`): a long user prompt is pinned
  at the top (`.sticky`), its second line dimmed, the third barely visible and
  cut by the frame's edge; the agent's reply is scrolled and runs under the
  frame — its top line is partly visible and fades towards the frame (the
  gradient strip `.sticky:after`, 22 px), with no hard cut. This is the normal
  state; do not fix it. Set the reply's top (`top` of `.reply`) so that its
  first line goes 8–12 px under the frame.

## What the agent's reply may hold

- Paragraphs `<p>` (4 px between them); space before a new block —
  `<div class="gap">`.
- Lists `<ul><li>` of two levels: the first with a dot, the second with a
  circle. A list that starts at the second level (continued after a scroll)
  has its outer item as `<li class="nodot">`.
- `<b>` — bold, `<a>` — an underlined link, `<a class="b">` — a bold file link
  without an underline, `<span class="ic">` — inline code (yellow on grey).
- The code block `.code`: a `<pre>` with the prompt, the copy icon in the top
  right corner (`.copy`, shown on hover — always keep it), the horizontal
  scrollbar `.bar` with its thumb `.thumb`; the thumb's width matches the share
  of the visible line: ≈ 925 × the width of `pre` / the `scrollWidth` of the
  longest line. When every line fits, there is no `.bar`. A long line does not
  wrap: it runs under the icon and is cut by the edge.
- Under the block — the copy and bookmark icons (`.acts`).

## The input field (do not change)

Focus — a coral frame `#f48771` with a soft glow; the placeholder "ctrl esc to
focus or unfocus Claude"; at the bottom "+", "/", a clock with the time left
("59m", "60m" — may change), the blue "Remote Control" pill, the grey
"Opus 5.5 High" one, on the right "Auto" with a lightning bolt and the coral
send button.

## Content rules

- The time (`.ts`) is plausible for the task, in the form "1:22 AM"; the reply
  comes after the prompt.
- Paths, branches and task keys carry no client or project names. The plan's
  path is `~/.claude/plans/…`, never `/home/<user>/…`.
- The agent's text comes from real output (a screenshot of a real session in
  one's own project): it may be shortened and cleaned, never written anew.
- The Russian and the English versions are separate files; languages are not
  mixed in one picture.
- The picture's height is `style="height:…"` on `body`; the reply must not run
  under the input field (`render.mjs` warns).

## Render

`node scripts/pictures/templates/chat-panel/render.mjs <file.html> [out.png]`
from the repository root → a PNG 2104 px wide (deviceScaleFactor 2). Needs
Node 24 (`nvm use`) and Playwright's Chromium
(`pnpm exec playwright install chromium` once). After the render, look at the
picture: line breaks, cuts, the thumb.

## Fonts

The original uses Segoe UI and Consolas. Here and everywhere — Open Sans
17.6 px (matched by line widths) and JetBrains Mono 15.4 px, both with
Cyrillic, in `fonts/` (OFL). Do not substitute Segoe UI or Consolas: the whole
series is built with the same fonts (owner, 2026-12-01).

## Colours (chat.css, :root)

Background `#252526`, frames and messages `#3c3c3c` / `#595959`, text
`#cccccc`, dimmed `#a0a0a0`, time `#848484`, code block `#1a1a1b`, its strip
`#1e1e1e`, thumb `#414141`, link `#3794ff`, inline code `#d7ba7d` on
`#3b3b3c`, focus `#f48771`, Remote Control `#4a63af`, the model pill
`#4a4a4a`, the send button `#865a51`.

## The case pictures of mluk.dev

No caption and no arrow: on a case page the caption comes from `Figure`, and
on the full cover stage the panel's text in the 740 px column would shrink
below 8 px.

- The source is `scripts/pictures/cases/<library>/<name>.<locale>.html`
  (styled by `../../templates/chat-panel/chat.css`). The names follow the
  pictures in `content/projects/<library>/`: `next-prompt.en`,
  `fresh-session.ru`…
- Two locales — two files with the same markup; the text of each is its own
  agent output.
- The `body` height leaves ≈ 44 px from the `.acts` icons to the input field's
  frame.
- The background is the stage `../cover/case.html`: the cover's gradient and
  blurred windows without the caption and the arrow; a 1244 CSS px canvas,
  the panel with 96 px margins, the windows peeking from the edges (an editor
  on the left, a terminal on the right with lines ending in ✓ / ○).
- Build: `pnpm pictures [case.html…]` — every case, or the given ones: the
  panel on the stage, WebP 1600 px at quality 80, straight into
  `content/projects/<library>/`.
- After the build, look at the WebP and at the case page in both locales.
