# Recipe: the agent's question window, for posts

> The old look of the extension, up to December 2026. It stays for the pictures
> already made with it; a new picture is built from `../claude-code/`.

The cover template of the post series (C15, C4): a dark background, blurred
windows on the edges about the post's topic, and in the centre the Claude Code
question dialog in VS Code, with a short caption and an arrow above it. The
card's markup is measured to the pixel from a real screenshot of the dialog
(1–3 px off); only its text may change.

## What it makes

- A PNG of 3474×1812 (a 1737×906 CSS px canvas, deviceScaleFactor 2), dark
  theme.
- The sample: `example-c4.html` (render:
  `node scripts/pictures/templates/question-card/render.mjs scripts/pictures/templates/question-card/example-c4.html`).

## Steps

1. **The card's text comes from the post — never invented.** The question is
   the one the agent would really ask in the post's situation. 3 options +
   "Other"; the first is the recommended one, marked "(Recommended)"; each
   option has one line of consequence. The text is in the post's locale,
   one picture per locale; the dialog's own words — "Other", "Submit
   answers", "Esc to cancel", "(Recommended)" — stay in English, as the
   interface shows them.
2. **The tab** — 1–3 words about the question's topic ("Redirect", "Chat
   loading"). The underline `.ul` is as wide as the tab's text + 4 px (47 px
   for "Redirect", 76 px for "Chat loading").
3. **The caption above the card** — one line of up to 7 words, the post's
   point, not a retelling of the question ("Tests may miss this. The agent
   should ask.", "Not in the mockup. The agent asks.").
4. **The background windows follow the post's context:** on the left usually a
   blurred app window (a browser, a chat, a screen), on the right a terminal or
   a file tied to the question (tests with ticks, a list of the mockup's states
   with "?"). No readable names of projects or clients. The windows are blurred
   (`filter: blur(1.6px)`, opacity .75) and turned in perspective, so they do
   not compete with the card.
5. **Render:** `node scripts/pictures/templates/question-card/render.mjs <file.html>`
   (needs Playwright's Chromium). The script warns when a line runs past the
   card's edge: then shorten the text rather than shrink the font.
6. **Look at the result** before handing it over: alignment, cut lines, stray
   text in the background.

## Layout rules (do not change)

- The card is 680×327 px in the original's coordinates, enlarged by
  `transform: scale(1.6)` from the top left corner; on the canvas —
  `left:324px; top:188px`.
- The options' step: 46 px between options with a description, 38 px for
  "Other" without one. The `top` positions for 3+1 options: radio
  97 / 143 / 189 / 227, title 89 / 135 / 181 / 227, description
  107 / 153 / 199. For 2 options + "Other", remove the third row and lift
  "Other" by 46 px; move the button and "Esc to cancel" the same way and
  reduce the card's height.
- Colours: the page `#252526` (on a cover — the radial gradient
  `#262a33 → #101217`, a cool tone after the site's dark `--bg`), the card `#3c3c3c`, its border `#474747`, radius
  6 px; the accent `#0e639c` (the selected radio, the tab's underline, the
  button), the button's border `#2773a6`, the button's radius 2 px; the main
  text `#cccccc`, the secondary `#a1a1a1`; an empty radio's border `#a0a0a0`.
- Font: the original uses Segoe UI; the series uses Open Sans (weights
  300/400/600/700, in `fonts/`, OFL) for every picture (owner, 2026-12-01). Its
  sizes are matched by line widths: the question 13 px 600, an option's title
  12.2 px 600, a description 11.4 px 400, the tab 12.2 px 400, "Esc to
  cancel" 11 px, the button 12.2 px 700.
- In the button, the "1" is in the same bold face, at `opacity: .6`.
- The caption above the card: Open Sans 300, 27 px, `#d8d8d8`, centred,
  `top: 88px`; from it down, a blue line of 2×38 px and a 12 px dot
  (`#1e88e5`) to the card's top edge.

## The card's markup

The stylesheet is `card.css` beside this file.

<!-- prettier-ignore -->
```html
<div class="card" style="left:324px;top:188px;transform:scale(1.6);transform-origin:0 0">
  <span class="tab">TAB</span><span class="ul" style="width:76px"></span>
  <svg class="ic" style="left:612px;top:15px" width="12" height="12" viewBox="0 0 12 12"><path d="M1.5 4l4.5 4.5L10.5 4" fill="none" stroke="#c5c5c5" stroke-width="1.2"/></svg>
  <svg class="ic" style="left:651px;top:14px" width="12" height="12" viewBox="0 0 12 12"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" fill="none" stroke="#c5c5c5" stroke-width="1.2"/></svg>
  <span class="q">QUESTION?</span>
  <span class="rad on" style="top:97px"></span><span class="t" style="top:89px">OPTION 1 (Recommended)</span><span class="d" style="top:107px">CONSEQUENCE 1</span>
  <span class="rad" style="top:143px"></span><span class="t" style="top:135px">OPTION 2</span><span class="d" style="top:153px">CONSEQUENCE 2</span>
  <span class="rad" style="top:189px"></span><span class="t" style="top:181px">OPTION 3</span><span class="d" style="top:199px">CONSEQUENCE 3</span>
  <span class="rad" style="top:227px"></span><span class="t" style="top:227px">Other</span>
  <span class="btn"><span><b style="position:static;font-weight:700;opacity:.6">1</b>&nbsp;&nbsp;Submit answers</span></span>
  <span class="esc">Esc to cancel</span>
</div>
```

The full example with the background, the caption and the arrow is
`example-c4.html`; its render is `render.mjs`. The files sit beside each other
in this folder (the fonts in `fonts/`, OFL).

## Tabs of a round of several questions

A round of up to four questions shows one tab per question; the current one is
the last. Measured from a real dialog
(`docs/local/screenshots/questionnaire-anything-else.*.png`, outside git): the
tabs stand 15 px apart, an inactive one in `#a1a1a1`, the current one in
`#ccc`, its underline 2 px wider than its text on each side, at `top: 34px`.
They replace `.tab` and `.ul`, and the underline needs no measured width:

<!-- prettier-ignore -->
```html
<span class="tabs"><span>Loading</span><span>Errors</span><span class="on">Anything else</span></span>
```

A single question may use the same markup: `<span class="tabs"><span
class="on" style="color:#a1a1a1">Chat loading</span></span>` — its tab stays
grey, as the dialog draws it.

## A post's picture

A picture inside a post is not a cover: it has no caption and no arrow — the
caption comes from the post's `Figure` — and it is built by `pnpm pictures`
like a case's. Its source is `scripts/pictures/posts/<slug>/<name>.<locale>.html`,
a whole stage:

- `<body style="width:1244px;height:Hpx">` with `../../templates/cover/stage.css`,
  `../../templates/cover/post.css` (the windows of the case stage) and
  `card.css`;
- the card at `left:78px;top:56px`, `transform:scale(1.6)`; with fewer than
  three options set the card's `height` and the button's and "Esc"'s `top`
  46 px less for each missing one;
- `H` = 56 + the card's height × 1.6 + 72 (651 for 3 options + "Other", 578
  for 2).

Russian text: `card.css` takes the Cyrillic Open Sans from
`../chat-panel/fonts/`.
