# Recipe: Claude Code in VS Code, the new look

The extension's interface as it looks since December 2026, dark theme, built
in HTML: the panel with a chat, the cards that wait for an answer, the menus,
a plan in its own tab. Every new picture uses it. `../chat-panel/` and
`../question-card/` show the old look and stay for the pictures already made
with them; one post or case does not mix the two looks.

The sizes and colours are measured from screenshots of the extension 2.1.348
and checked against them: the blocks match to 1–2 px. Only the content
changes: texts, times, which states are on.

## Start from an example

Copy the nearest one and change its text. The paths to `claude-code.css` and
`claude-code.js` change with the file's place.

| Example                    | What it shows                                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `example-thread-ru.html`   | A short chat from the top: a message, a reply, a code block with a prompt                                                                    |
| `example-clear-en.html`    | A session after `/clear`: the mark of a cleared context, then the first message                                                              |
| `example-pinned-en.html`   | A long message pinned at the top and cut by "…", the reply running under it                                                                  |
| `example-open-en.html`     | The same message opened: its end fades behind "Show less"; the chat is scrolled away from the end                                            |
| `example-work-en.html`     | The running turn: steps, a command and its output, an MCP call, a queued message                                                             |
| `example-next-en.html`     | The end of a turn: a small table, a code block without a language, its copy button under the cursor, the next command suggested in the field |
| `example-run-en.html`      | A command that is still running: its output scrolls, "Run in background"                                                                     |
| `example-question-en.html` | A question card over the input field                                                                                                         |
| `example-plan-en.html`     | Answered questions in the chat, "Accept this plan?", plan mode                                                                               |
| `example-doc-en.html`      | The plan in its own tab, with comments                                                                                                       |
| `example-cards-en.html`    | A sheet of cards: several choices, options with a preview, a plan's comments, a request for permission                                       |
| `example-slash-en.html`    | Slash commands over the input field                                                                                                          |
| `example-menus-en.html`    | A sheet of parts: menus, the MCP dialog, an error, a notice, an attached image, a queued message, a diff, a lost connection                  |
| `example-stage-en.html`    | A question card on a post's stage                                                                                                            |

The sheets only show the parts; a picture takes one of them.

## The scale

The CSS is written in the extension's own pixels, and `zoom` enlarges it: the
default `--z` of 1.43716 makes a 732 px panel 1052 px wide, the width the
stages expect. So every size inside `.cc` is in the extension's pixels, and
the picture's height, `<body style="height:…px">`, is in the enlarged ones.

## The panel

```html
<div class="cc panel">
  <div class="head"><b>Title</b> …icons</div>
  <div class="view">
    <div class="pin">…</div>
    <div class="thread">…</div>
  </div>
  <div class="dock">…a card, the input field</div>
</div>
<script src="claude-code.js"></script>
```

- `.thread` stands on its last line, like a chat scrolled to the end: what
  does not fit goes up, under the header or the pinned message.
- `.thread.start` — a short chat from the top. The script warns when it does
  not fit.
- `.view.more` with `<i class="todown">` before its end — a chat scrolled away
  from the end.
- `<i class="bar" style="bottom:…;height:…">`, last in the panel — the
  scrollbar. It runs along the panel's whole height, past the input field too.

## When a state appears

The classes say how a state looks; this is when the extension shows it. A
picture that breaks one of these reads as a fake.

**Focus.** One place has it, and only that place is coloured:

- The input field in focus has the coral frame and the cursor. Out of focus it
  is grey; an empty one then adds "Alt+Y to focus" after "Ask Claude".
- A card in focus has the coral frame instead, the field under it is grey. A
  question's options are numbered only while the focus is on them, not in the
  field of "Other".
- The blue frame inside a card or a menu is the keyboard's, the grey fill the
  mouse's. Both can be there at once, on different lines.
- In plan mode the input field is blue in and out of focus, brighter in focus.
  The card above it keeps its coral frame.

**The turn.**

- While the agent works, the last line of the chat is the running one: a
  made-up verb, the time, sometimes "thinking" with a count of tokens. The field
  says "Queue another message…", the button is a stop.
- Text typed during a turn turns the stop into the send button, and the running
  line shows "Esc to stop". A message sent then waits under that line, dashed,
  until the agent takes it.
- When the connection is lost, the running line says "No answer from the
  server" in place of the verb and the time, and its dots turn yellow; the
  attempts are counted under it. The rest stays as in any turn: the field still
  queues messages, the button is still a stop.
- A question or a plan waits inside the turn: its step has the blue ring, the
  card stands above the field, and there is no running line. After the answer
  the step is green with "Answered" and shows the chosen options.
- After the turn the reply gets its icons and time, and the field the next
  command in italics, if the agent suggests one. Typing replaces it.

**A cleared context.** After `/clear` the chat starts again in the same panel:
"Context cleared · Earlier messages are in Session history" stands in the middle
on top, nothing of the old chat is above it, and the next message follows.

**A long message.** The extension folds it in two ways:

- In its place in the chat a message of up to four lines is whole. A longer one
  shows three lines: the last one fades, without "…", and "Show more" stands
  under it.
- Once the chat is scrolled past it, the message is pinned at the top: two
  lines, "…" and the arrow in the corner, whose tooltip is "Show more". A short
  message is pinned whole.

Opened, both look the same: the fade at the bottom and "Show less". The round
button is there only while the end of the chat is out of view.

**Folded content.** The extension counts what it hides when it can: "37 more
lines", "7 more fields". Text cut within a long line has no count: "Show more".
The hidden part is in the middle of an output, with a line after the words,
or at its end. A long command folds the same way.

**A command's step.**

- The name after "Bash" is the agent's description; without one "Bash" stands
  alone.
- The folder stands before the first `$` only; each further command on a line
  of its own starts with a bare `$`. A command that begins with `cd` shows no
  folder at all.
- The dot is dashed while the command is being written ("18 lines so far"),
  coral while it runs, then green, or red with the exit code at the right
  edge.

**Cards and menus.**

- A tab gets its tick when the question has an answer, and the button counts
  them. The button is grey until the open question has one. "Enter to
  continue" is written before "Esc to cancel" only when the button works and
  the focus is on the options.
- A plan without comments asks "Accept this plan?". With one it asks "Send 1
  comment?", has no accept buttons until the comment is removed, and ends with
  "Esc to send comments".
- A request for permission asks about one action and shows its arguments. The
  yellow strip stands above them when the extension gives a reason to look
  closer.
- A card that comes while the user is in the input field does not take the
  focus: the field keeps the coral frame, the card is grey and has no numbers.
- An answer to a plan typed in words takes the blue from the main button: the
  field gets the frame and "Enter to send", and the line with "Esc" goes.
- The menu over the field filters as the command is typed, the match in bold.
  A description that does not fit is cut with "…"; the line under the keyboard
  may open to the whole of it.
- A command the extension knows turns blue in the field once it is complete.

## What fades and what is cut

This is the interface's normal state; do not tidy it.

| Where                                     | How it looks                                                                                                            | Markup                                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The reply under the pinned message        | The background is solid to 4 px below the message, then the text comes out of a 14 px gradient                          | `.pin` does it; pick the `body` height so that a line is half visible in the gradient                             |
| A long pinned message, closed             | Two lines, the second ends with "…", an arrow in the corner. No fade                                                    | `.pin > .msg > p` + `.more2`; `.more2.hover` under the cursor, with `<span class="tip">Show more</span>` after it |
| A long message in its place in the chat   | Three lines, the last one fades over 16 px, no "…"; "Show more" under it                                                | `.msg.long > p` + `.more`                                                                                         |
| The same message, opened                  | A fixed height with a scrollbar; the last line fades over 31 px into the message's own colour, with "Show less" over it | `.msg.open` with `--open` (its height) + `.less` + `.bar`                                                         |
| The end of the chat, when it is not shown | The last 24 px above the input field fade, the round button lies over the text                                          | `.view.more` + `.todown`                                                                                          |
| A long line of a code block               | It does not wrap: the last 24 px at the right edge fade, a scrollbar below                                              | Nothing by hand: `claude-code.js` adds both when the line is wider than the block                                 |
| A long command in a step                  | It wraps, each continued line starts with a small arrow                                                                 | `<i class="i wrap">`, the lines broken by hand, each in a `<p>`                                                   |
| A long tool output                        | A line "37 more lines" in the middle or "Show more" at the end. No fade                                                 | `.fold.mid`, `.fold`                                                                                              |
| The output of a running command           | It stands on its last line; the top line fades over 10 px under the border, a scrollbar on the right                    | `.tail` on the output's `<div>` (`--tail` is its height) + `.bar`                                                 |
| A menu longer than its window             | The last line fades over 22 px                                                                                          | `.menu.cut` + `.bar`                                                                                              |

The opened message opens to 40 % of the window's height. On hover it also
shows the time under the frame (`.stamp`) and the "rewind" arrow on its left
(`.undo`). A short message is pinned whole, without an arrow: `.msg.one`.

## The user's message

- `.msg` — in the thread, on the right; `.chips > .chip > .pic` — attached
  images above the text.
- `.cleared` — the mark of a cleared context, first in `.thread.start`.
- `.msg.queued` — sent while the agent works: a dashed frame, `.state` with
  "Queued", or the bin, pencil and arrow icons on hover. It stands last, under
  the running line.

## The agent's reply

`.say.md` holds `<p>`, `<h2>`, `<h3>`, lists of two levels, `<b>`, `<a>` (blue,
no underline), `<code>` (grey, no colour of its own), `<blockquote>`, `<hr>`
and `<table>` with a `<th>` row first. A table here is as wide as its content
and reaches the edge of the column only with long texts; its header has no
background of its own, only a line under it. In a plan's tab (`.doc`) the table
has a visible frame and a raised header. Then:

- `.code` — a code block: `.lang` with the language, the copy icon (`check`
  in place of `copy` right after a click), `<pre>`. A block without a language
  has no `.lang`; its `<pre>` comes first, then the icon in
  `<span class="hit">`, which covers a long first line. `.hit.hover` with
  `<span class="tip">Copy code</span>` after it — the button under the
  cursor, `.hit.focus` — focused from the keyboard, `check` in it — right
  after a click. `.code.wrap` wraps the
  lines;
- `.code.diff` — `<ins>`, `<del>` and `<span>` lines;
- `.acts` — the copy and bookmark icons and the time under a finished reply;
- `.idle` — the notice of a long pause.

## The agent's steps

A `.step` is a dot on a vertical line; the dot's state is a class: `ok` done,
`bad` failed, `run` running, `draft` being written, `ask` waiting for the user,
none — a thought or a note. Inside:

- `.row` — the tool's name in grey, then `<b>` or `<a>`; `<a class="u">` with
  the dotted underline opens the plan; `.path` — the folder; `.end` — the text
  at the right edge, `.end.add` — "+95" in green, an `<a>` in it —
  "Run in background" of a running command; `<span class="fail">Exit code 1</span>` in
  it — a failed command, with `.step.bad`;
- `.box` — a command and its output in two `<div>`, the first with `.in`;
  `<em>` is the prompt sign, `.err` a red line, `.kv` a name and a value of an
  MCP call;
- `.answers` — answered questions: `.qq` the question, `.aa` the answer;
- `.busy` after the steps — the running line with the time and "Esc to stop";
  `.busy.plan` in plan mode, `.busy.lost` with a `<small>` for the second line
  when the connection is lost.

## The cards

A `.card` stands in `.dock` above the input field. `.focus` gives it the coral
frame and numbers the options; `<i class="clawd">` puts the mascot on its top
edge.

- **A question:** `.tabs` (`on` open, `done` answered; `<span class="only">`
  for a single question), `.q`, `.opts` with `.opt` (`on` chosen, `cur` under
  the keyboard, `hover` under the mouse), `.opts.multi` for several choices,
  `.go.main` or `.go.off` as the button, `.hint`. An option's `<small>` is its
  consequence. The last option is "Other". Chosen, it
  opens a field, `<span class="own">` inside the `.opt`; `.own.cur` — the cursor
  is in it, and the options lose their numbers. "Other" with an empty field is
  not an answer: alone it leaves the tab without `done` and the button
  `.go.off`, without "1 of 3 answered".
- **Options with a preview:** the options and `.preview` side by side in
  `.split`.
- **A request for permission:** `.ttl` with the action as a question, `.why`
  with the warning and its reason, `.args` with the names and values of what is
  asked, then "Yes", "No" and `.go.write`.
- **A plan:** `.ttl`, `.sub`, the `.go` buttons, `.go.write` for an answer in
  words. With comments on the plan: `.cmt` with the number in `.n`, the quote
  in `<q>`. `.go.num` with `data-n` shows the button's number in a focused
  card.

## The input field

`.input`, `.input.focus` (coral), `.input.plan` (blue: plan mode, also turns
the button blue).

- The text: `.ph` for the placeholder — "Ask Claude" or, during a turn,
  "Queue another message…" — `.ph.next` for the next command the agent suggests,
  in italics, with `.send.off`, and in a focused field with `<kbd>Tab</kbd>`
  after it; and `.caret` for the cursor; `.token` for a
  recognised command; `.files` above the text for attached images.
- The bottom row: "+", "/", `.ring` for the context used (`--used:60%`),
  "Remote Control", the model with its effort, `.cache` with the time left,
  `.mode` (Auto, Plan), the button: `.send`, `.send.off` with an empty field,
  `.send.stop` during a turn.
- `.notice` — a strip with a button above the text.

## Other parts

- **The plan's tab:** `.doc` inside `.cc.panel`, without the header and the
  input field. `<mark>` — commented text, `<mark class="sel">` — selected text,
  `.addc` — the "Add comment" button next to it, `.pop` — the comment's form.
- **Menus:** `.menu` with `h6`, `.item` (`cur` under the cursor, `cur tall`
  with the whole description), `.src` the command's source, `.sw` a switch,
  `.st` a server's state (`off`, `wait`).
- **A dialog:** `.cc.dialog`; over a panel — inside `.scrim`.
- **An error:** `.alert`, first in the thread.
- **Icons:** `<i class="i NAME">`, the names are in `claude-code.css`. `s` is
  the small arrow, `right` and `up2` turn it.

## Content rules

The rules of `../../README.md` hold, and besides:

- Task keys, paths, names and branches are fictional (`APP-214`); a plan is
  `~/.claude/plans/…`, never `/home/<user>/…`.
- The interface is English in both locales; the messages, the reply and the
  questions are in the picture's language.
- States agree with each other: during a turn the field says "Queue another
  message…" and the button is a stop; with an empty field after it the button
  is `.send.off`; plan mode colours the field and shows "Plan".
- Times are plausible, in the form "1:22 AM"; the reply comes after the
  message.

## On a stage

- **A case picture:** one panel, `<body style="height:…px">`, in
  `scripts/pictures/cases/<library>/`; `pnpm pictures` puts it on the stage.
  The rest is "The case pictures of mluk.dev" in `../chat-panel/recipe.md`,
  with this stylesheet and script in place of `chat.css`.
- **A post's picture:** a whole stage, as `example-stage-en.html`, in
  `scripts/pictures/posts/<slug>/`: `stage.css`, `post.css`, then
  `claude-code.css`. A card is `.cc.card` with `--z:1.6;width:680px` inside a
  positioned `<div>` — `zoom` would scale the card's own `left` and `top`.
  Leave 50 px above the card for the mascot.
- **A cover:** the panel through an `<iframe>`, the card in a positioned
  `<div>`, by `../cover/recipe.md`.

## Render

`node scripts/pictures/templates/claude-code/render.mjs <file.html> [out.png]`
from the repository root → a PNG 2104 px wide. It renders a panel or a sheet,
1052 px wide; a post's stage is built by `pnpm pictures`. Then look at the
picture: where the text is cut, what is half visible under the pinned message,
the scrollbars.

## Fonts

Open Sans for Segoe UI and JetBrains Mono for Consolas, as in the whole series
(owner, 2026-12-01), sized so that the lines are as long as the original's.
The regular weights come from `../chat-panel/fonts/`, the bold JetBrains Mono
from `fonts/` (OFL). Ligatures are off: VS Code shows `=>` as two characters.

## Not measured from a screenshot

No screenshot showed these; they follow the extension's own styles and texts.
Check them against a real one when a picture needs them:

- removed lines in a diff;
- "Submit answer" and "Enter to submit" on the last question;
- a long message of the user folded in its place in the chat, `.msg.long`: the
  screenshots show it pinned, and whole with three lines.

Left out: the start screen with the recent sessions, the one-off banner about
the new look, VS Code's own tabs and side bar.
