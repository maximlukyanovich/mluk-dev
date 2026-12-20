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

| Example                    | What it shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `example-thread-ru.html`   | A short chat from the top: a message, a reply, a code block with a prompt                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `example-clear-en.html`    | A session after `/clear`: the mark of a cleared context, then the first message                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `example-pinned-en.html`   | A long message pinned at the top and cut by "…", the reply running under it                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `example-open-en.html`     | The same message opened: its end fades behind "Show less"; the chat is scrolled away from the end                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `example-hover-en.html`    | A message of four lines, pinned and opened under the cursor; steps of other tools, a picture from an MCP call, a wide table, a link out of the editor                                                                                                                                                                                                                                                                                                                                                                  |
| `example-work-en.html`     | The running turn: steps, a command and its output, an MCP call, a queued message                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `example-next-en.html`     | The end of a turn: a small table, a code block without a language, its copy button under the cursor, the next command suggested in the field                                                                                                                                                                                                                                                                                                                                                                           |
| `example-run-en.html`      | A command that is still running: its output scrolls, "Run in background"                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `example-question-en.html` | A question card over the input field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `example-plan-en.html`     | Answered questions in the chat, "Accept this plan?", plan mode                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `example-doc-en.html`      | The plan in its own tab, with comments                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `example-cards-en.html`    | A sheet of cards: several choices, options with a preview, a plan's comments, a request for permission, one for an MCP tool with its steps, one for a command, the last of several questions, a folded card                                                                                                                                                                                                                                                                                                            |
| `example-slash-en.html`    | Slash commands over the input field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `example-menus-en.html`    | A sheet of parts: menus, a command under the mouse with its tooltip, the MCP dialog, selected text of a reply, the agent map, an error, a notice, an attached image, a queued message, a diff, a lost connection, a command under the cursor, a diff in an output (of both kinds), a command in the background, commands running and stopped there, a monitor in the agent map, an edit side by side, an output too large, an MCP answer in Markdown, answered questions opened, files the agent wrote, attached files |
| `example-stage-en.html`    | A question card on a post's stage                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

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
- `<span class="delta">+24<i>−9</i></span>` in `.head`, before the icons — the
  button that opens the changed files, with the lines added and removed.
- `<span class="news">` around the history icon — its blue dot.
- `.view.more` with `<i class="todown">` before its end — a chat scrolled away
  from the end; `.todown.new` — with the dot of new messages.
- `<i class="bar" style="bottom:…;height:…">`, last in the panel — the
  scrollbar. It runs along the panel's whole height, past the input field too.

## When a state appears

The classes say how a state looks; this is when the extension shows it. A
picture that breaks one of these reads as a fake.

**Focus.** One place has it, and only that place is coloured:

- The input field in focus has the coral frame and the cursor. Out of focus it
  is grey; an empty one then adds "Alt+Y to focus" after "Ask Claude", or
  "Alt+Y to mention selection" when a file is open with a selection in it.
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
  line shows "Esc to stop". While a card waits for an answer Esc belongs to the
  card, so the stop stays, outlined, beside the send button. A message sent then
  waits under that line, dashed,
  until the agent takes it.
- When the connection is lost, the running line says "No answer from the
  server" in place of the verb and the time, and its dots turn yellow; the
  attempts are counted under it. The rest stays as in any turn: the field still
  queues messages, the button is still a stop.
- A question or a plan waits inside the turn: its step has the blue ring, the
  card stands above the field, and there is no running line. After the answer
  the step is green with "Answered" and shows the chosen options.
- After the turn the reply gets its icons and time, and the field the next
  command in italics, if the agent suggests one. Typing replaces it. The cursor
  and the "Tab" key beside it are there only in focus.

**A cleared context.** After `/clear` the chat starts again in the same panel:
"Context cleared · Earlier messages are in Session history" stands in the middle
on top, nothing of the old chat is above it, and the next message follows.

**A long message.** The extension folds it in two ways:

- In its place in the chat a message of up to four lines is whole. A longer one
  shows three lines: the last one fades, without "…", and "Show more" stands
  under it. Its empty lines are hidden, its other line breaks stay.
- Once the chat is scrolled past it, the message is pinned at the top: two
  lines and the arrow in the corner, whose tooltip is "Show more". A line break
  of the message becomes a space there, and "…" ends the text only when it
  fills more than these two lines. A message of one or two lines is pinned
  whole, without the arrow.

Opened, the message has its line breaks again. What stands under it depends on
its length:

- Four lines or fewer: nothing, the frame is as tall as the text. Pinned, it
  stays open only under the cursor, so the time and the "rewind" arrow are
  always there with it.
- More than four: "Show less", and the message stays open until it is clicked.
  In its place in the chat the text is whole above it; pinned and taller than
  its window, the text fades behind it.

The round button is there only while the end of the chat is out of view. The
coral dot on it means new messages: since the end went out of view the agent has
written new text, or gone on with its last one. Steps alone give no dot, and it
does not say that an answer is needed. At the end of the chat the button goes,
and the dot with it.

**What goes along with a message.** The file open in the editor is named in the
bottom row of the input field, after the model; its cross leaves it out. Pasted
images stand above the text, a single one is "Image", several are "Image 1",
"Image 2". In the sent message both stand above the text, without the cross.

**The count of changed lines** stands in the header once there are changed
files. A side with no lines is left out, thousands are short ("+1.4k"), and
without changes there is no button.

**The blue dot on the history icon** says that another session waits for an
answer. A session that has only finished gives an orange dot without the ring;
the template does not draw it.

**Folded content.** The extension counts what it hides when it can: "37 more
lines", "7 more fields": an answer of many fields shows the first four. Text cut within a long line has no count: "Show more".
The hidden part is in the middle of an output, with a line after the words,
or at its end. A long command folds the same way. An output opens in portions:
after the first click "305 more lines" and "Show less" stand side by side.

With two folds in one output the line after the first runs to the edge; only
the last one keeps room for "Open in editor".

**An MCP answer** is shown as formatted text when it is Markdown. It folds after
about six lines: a line of code in the cut fades, plain text ends with "…"
without a fade. A short answer stands whole, without a count. "9 more lines"
opens it, with "Show less" at its end. "Open in editor" is there under the
cursor, as in any folded place, and the copy icon only while the cursor is over
the code itself. "Request" at the right opens what was sent; a call without
arguments has none.

**An output too large for the chat** begins with "Output too large (31.4KB). Full
output saved to: …" in the interface's font, then come the first lines and "Show
more" without a count: `.fold.said` as the first line.

**An edit** is shown as a diff in one column in a panel up to 900 px wide, and
as the file before and after side by side in a wider one: a hatch fills a side
where the other has more lines, and "4 unchanged lines" stands across both
where a run of lines is left out. It folds after six rows, "9 more lines";
opened, it ends with "Show less". A step can be folded to its row: the count of
its output's lines, or "No output", and the arrow stand at the right.

**A command that went on in the background** ends its output with "Moved to the
background · timed out after 120s" when its time ran out, and "Show output" at
the right, there without the cursor too. While it runs its dot is an orange
ring and its row ends with "Running" in a grey pill; a stopped one has a grey
ring and "Stopped", a failed one the red dot and "Failed".

**A diff in an output** shows the `diff --git` line, folds the rest of the
header ("6 more lines"), then one line of context and the first changed lines,
so the change is visible without a click. The rest is counted at the end. When
the command does something besides showing the diff, the text alone is coloured.
When it only shows it (`git diff`, `git show`, also with `| head`), the changed
lines get a background across the box, and only the sign is coloured.

**A step under the cursor.** "Open in editor" stands at the right of every
folded place of the block while the cursor is anywhere over it. The copy icon is
there only while the cursor is over the command, not over its output. With the
cursor elsewhere neither is drawn.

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
- The last question has "Submit answers" and "Enter to submit" in place of "Next
  question" and "Enter to continue"; a single one — "Submit answer". The count
  goes once every question has an answer.
- The arrow in the corner folds a card to one line over the input field: a blue
  dot, then the tabs and "Waiting for your answer…" of a question, or only the
  title of a plan or of a request for permission. A card that comes while
  the field holds a text is folded from the start.
- Answered questions show only what was chosen. "Show all options" adds the rest
  in grey, "Show less" hides them again.
- A plan without comments asks "Accept this plan?". With one it asks "Send 1
  comment?", has no accept buttons until the comment is removed, and ends with
  "Esc to send comments".
- A request for permission asks about one action and shows its arguments. The
  yellow strip stands above them when the extension gives a reason to look
  closer. A command is asked as "Allow this bash command?": the command in the
  editor's font, every line of it marked, its description under it, then the
  strip. Its step shows the description and "Command" at the right. An action the extension knows is asked in words ("Enter this
  worktree?"), a tool of an MCP server by its two names: "Allow MCP tool
  `read_all_comments` from `design-notes`?".
- While a request waits, only its own step has the blue ring. The steps called
  together with it run on and turn green below it.
- A card that comes while the user is in the input field does not take the
  focus: the field keeps the coral frame, the card is grey and has no numbers.
- An answer to a plan typed in words takes the blue from the main button: the
  field gets the frame and "Enter to send", and the line with "Esc" goes.
- The menu over the field filters as the command is typed, the match in bold.
  A description that does not fit is cut with "…". Chosen with the arrow keys,
  its line gets the blue frame and opens to the whole of it. Under the mouse the
  line is only grey, and the whole text is in a tooltip on the right of the menu.
- "1 task" in the input field, or `/tasks`, opens the agent map over the dimmed panel: the main
  agent with its model and context, then the background tasks with their time. A
  click on a task shows its command and output, with "Stop" while it runs. A
  monitor has neither: its card is the name, which wraps there, the state line
  and "Stop". In the list a long name is cut with "…".
- Text selected in a reply gets two buttons, "Quote" and "Side question", once the
  mouse button is released. They stand over the selection, or under it when it is
  tall; a click elsewhere, Esc or typing removes them. The text of the user's own
  message has none.
- A command the extension knows turns blue in the field once it is complete.

## What fades and what is cut

This is the interface's normal state; do not tidy it.

| Where                                     | How it looks                                                                                                            | Markup                                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The reply under the pinned message        | The background is solid to 4 px below the message, then the text comes out of a 14 px gradient                          | `.pin` does it; pick the `body` height so that a line is half visible in the gradient                             |
| A long pinned message, closed             | Two lines, the second ends with "…", an arrow in the corner. No fade                                                    | `.pin > .msg > p` + `.more2`; `.more2.hover` under the cursor, with `<span class="tip">Show more</span>` after it |
| A long message in its place in the chat   | Three lines, the last one fades over 16 px, no "…"; "Show more" under it                                                | `.msg.long > p` + `.more`; opened — `.msg.long.open`                                                              |
| The same message, opened                  | A fixed height with a scrollbar; the last line fades over 31 px into the message's own colour, with "Show less" over it | `.msg.open` with `--open` (its height) + `.less` + `.bar`                                                         |
| The end of the chat, when it is not shown | The last 24 px above the input field fade, the round button lies over the text                                          | `.view.more` + `.todown`                                                                                          |
| A long line of a code block               | It does not wrap: the last 24 px at the right edge fade, a scrollbar below                                              | Nothing by hand: `claude-code.js` adds both when the line is wider than the block                                 |
| A long command in a step                  | It wraps, each continued line starts with a small arrow                                                                 | `<i class="i wrap">`, the lines broken by hand, each in a `<p>`                                                   |
| A long tool output                        | A line "37 more lines" in the middle or "Show more" at the end. No fade                                                 | `.fold.mid`, `.fold`                                                                                              |
| The output of a running command           | It stands on its last line; the top line fades over 10 px under the border, a scrollbar on the right                    | `.tail` on the output's `<div>` (`--tail` is its height) + `.bar`                                                 |
| A menu longer than its window             | The last line fades over 22 px                                                                                          | `.menu.cut` + `.bar`                                                                                              |

A message of more than four lines opens to 40 % of the window's height. One of
four lines or fewer is `.msg.open` without `.less`, `.bar` and `--open`. On
hover it also shows the time under the frame (`.stamp`) and the "rewind" arrow
on its left (`.undo`). A short message is pinned whole, without an arrow: `.msg.one`.

## The user's message

- `.msg` — in the thread, on the right; `.chips > .chip > .pic` — attached
  images above the text, with `<i class="i file">` in place of `.pic` — a file.
- `.cleared` — the mark of a cleared context, first in `.thread.start`.
- `.msg.queued` — sent while the agent works: a dashed frame, `.state` with
  "Queued", or the bin, pencil and arrow icons on hover. It stands last, under
  the running line.

## The agent's reply

`.say.md` holds `<p>`, `<h2>`, `<h3>`, lists of two levels, `<b>`, `<a>` (blue,
no underline), `<code>` (grey, no colour of its own), `<blockquote>`, `<hr>`
and `<table>` with a `<th>` row first. A table here is as wide as its content
and reaches the edge of the column only with long texts, whose cells then wrap;
its header has no background of its own, only a line under it. `<a class="ext">`
is a link that leaves the editor, with its sign; a link to a file has none. In a
plan's tab (`.doc`) the table has a visible frame and a raised header. Then:

- `.code` — a code block: `.lang` with the language, the copy icon (`check`
  in place of `copy` right after a click), `<pre>`. A block without a language
  has no `.lang`; its `<pre>` comes first, then the icon in
  `<span class="hit">`, which covers a long first line. `.hit.hover` with
  `<span class="tip">Copy code</span>` after it — the button under the
  cursor, `.hit.focus` — focused from the keyboard, `check` in it — right
  after a click. `.code.wrap` wraps the
  lines;
- inside a `<pre>` the code is coloured by `<span>`: `k` `await`, `return`; `d`
  `async`, `const`, `=>`, `type`; `v` a name, `f` a function, `t` a type, `s` a
  string, `num` a number, `c` a comment — in `.written` too;
- `.code.diff` — `<ins>`, `<del>` and `<span>` lines;
- `.box>.sides` — an edit in a panel wider than 900 px, before and after side by
  side: pairs of `<div>`, the right one with `.r`, `.del` or `.add` on a changed
  pair; a `<p>` for each line with its number in `<i>` (the sign follows the
  class), `--in` as in `.written`; `<p class="hatch" style="--rows:2">` last in
  a cell where the other side has more lines; `<div class="gap"><span>4 unchanged
lines</span></div>` across both. Such a sheet sets `--z` so that the panel's
  pixels fit its width (`--z:1.05` for 1000 px); the row's count of lines is
  `<span class="add">+9</span><span class="rem">−4</span>`;
- `.acts` — the copy and bookmark icons and the time under a finished reply;
- `<mark>` in a `.md` — selected text, `<span class="ask">` in it with a `<span>`
  for each button;
- `.idle` — the notice of a long pause.

## The agent's steps

A `.step` is a dot on a vertical line; the dot's state is a class: `ok` done,
`bad` failed, `run` running, `bg` running in the background (`bg stopped` once stopped),
`draft` being written, `ask` waiting for the user,
none — a thought or a note. A thought the extension shows as its summary ends
with `<span class="note">· summary</span>`. Inside:

- `.row` — the tool's name in grey, then `<b>` or `<a>`; `<a class="u">` with
  the dotted underline opens the plan; `.path` — the folder; `.end` — the text
  at the right edge, `.end.add` — "+95" in green, an `<a>` in it —
  "Run in background" of a running command, with `.row.tall` when the
  description wraps; `<span class="ended">` in it — the pill of a command in
  the background, "Running" or "Stopped"; `<span class="fail">Exit code 1</span>` in
  it — a failed command, with `.step.bad`; "Failed" in place of the code when
  the command was refused before it ran, "Tests failed" when tests did;
- `.row.sub` — the second line of a file the agent wrote: the folder, when it does
  not fit beside the name, wrapping, with the count of lines at its right;
- `.box>.written` — the code of that file, numbered and coloured: a `<p>` for each
  line, its number in `<i>`. A long line wraps two characters further in than it
  starts; a line that starts with spaces sets `--in` to that count plus two
  (`style="--in:3"`). After six lines, `.fold` with the count;
- `.box` — a command and its output in two `<div>`, the first with `.in`;
  `<em>` is the prompt sign, `.err` a red line or, as a `<span>`, the red
  end of one, `.kv` a name and a value of an
  MCP call. A tool of the extension itself ("Enter worktree") has `.kv` first,
  then its answer in a lighter `<div class="out">`. An MCP answer with a picture
  is `.pics`: a `.chip` with the file's name and its size in `<small>`, then the
  text in the interface's font. Beside a count,
  `<span class="less2">Show less…</span>`. Under the cursor: `<i class="i copy">` first in
  `.in`, `<span class="open">Open in editor</span>` last in a `.fold.mid`. In a
  command of several lines each command starts with its own `<em>$</em>`, the
  first with the folder's name; the body of a heredoc is two spaces in. A long
  line of an output either ends with "…" (a plain `<p>`) or wraps,
  `<p class="long">`. A diff in the output: `<p class="about">` for
  its header in grey, `.del` and `.add` for the lines, coloured text without a
  background, the sign and the context's space typed by hand. From a command
  that only shows the diff — `.del.on` and `.add.on` with the sign in `<i>` and
  two spaces after it; a context line starts with three. An MCP answer in Markdown is `.rich`:
  `<h4>`, `<p>`, `<ul>` and `<pre>` with coloured code; folded, they stand in
  `.cut` with a `.fold` after it; `<i class="i copy">` first in the `<pre>`, a
  continued line of code starts with its own indent and `<i class="i wrap">`; opened, `<span class="all">Show less…</span>`
  is last. What became of the command
  is the last line, `<div class="fold said">` with `<span class="open">Show
output</span>`;
- `.answers` — answered questions: `.qq` the question, `.aa` the answer,
  `.aa.multi` one of several choices, `.aa.no` an option that was not chosen;
  `.all` — "Show all options" or "Show less", `.all.focus` right after a click;
- `.busy` after the steps — the running line with the time and "Esc to stop",
  in a long turn also "· thinking · 2.2k tokens" after the time;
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
- **A folded card:** `.card.folded` with `.tabs`, then `.wait` with the words
  and the arrow up; a plan and a request for permission — `<span class="ttl">`, then
  `.wait` with the arrow alone. The arrow under the cursor is in
  `<span class="hover">`.
- **Options with a preview:** the options and `.preview` side by side in
  `.split`.
- **A request for permission:** `.ttl` with the action as a question, the names
  of an MCP tool and its server in `<code>`; for a command `.bash` (its lines
  broken by hand, the first after `<em>$</em>`, each next after `<em>↳</em>`)
  and `<p class="desc">`, before `.why`; `.why`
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
  "Remote Control", `.tasks` with the number of commands running in the
  background, the model with its effort, `.cache` with the time left (the clock alone once it is over), a
  `.chip` with `<i class="i file">` for the open file,
  `.mode` (Auto, Plan), the button: `.send`, `.send.off` with an empty field,
  `.send.stop` during a turn, `.send.stop.aside` before `.send` with a text in
  the field under a card.
- `.notice` — a strip with a button above the text.

## Other parts

- **The plan's tab:** `.doc` inside `.cc.panel`, without the header and the
  input field. `<mark>` — commented text, `<mark class="sel">` — selected text,
  `.addc` — the "Add comment" button next to it, `.pop` — the comment's form. The plan
  itself is `<h1>`, `<h2>`, `<h3>` for a slice, lists, tables and `<code>`. In a
  wide tab the column stays 700 px and stands in the middle.
- **Menus:** `.menu` with `h6`, `.item` (`cur` under the keyboard, `cur tall`
  with the whole description, `hover` under the mouse, with `.tip.wide` beside
  the menu), `.src` the command's source, `.sw` a switch,
  `.st` a server's state (`off`, `wait`).
- **A dialog:** `.cc.dialog`; over a panel — inside `.scrim`.
- **The agent map:** `.cc.dialog.map`. The list is of `.run`: the name in
  `<b class="live">` with the three dots, `<time>`, the arrow, the kind in
  `<small>`; `.cnt` — the count under an `<hr>`. A task is `.now` with its state,
  `<pre class="cmd">`, `.sec` and the output, `<pre class="none">` while there is
  none; a monitor's card has `<span class="live wrap">` in its title and `.now`
  right before the button.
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

- the added lines in the output of a command that only shows a diff (`.add.on`):
  the removed ones are measured;
- when the dot on the history icon is blue and when orange;

Left out: the start screen with the recent sessions, the one-off banner about
the new look, VS Code's own tabs and side bar.
