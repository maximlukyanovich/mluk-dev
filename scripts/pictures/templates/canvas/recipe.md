# Recipe: a Claude Design canvas, rebuilt

A canvas of Claude Design — frames, their titles, section titles and stickers —
laid out again in HTML, for a post about the design work. Not a screenshot: the
frames are the owner's PNG exports of the artboards, and every text comes from
the canvas's own `project/canvas.json` (read with the artifact tools), so the
stickers stay sharp and readable in the full-size view and no artifact URL is
on the picture.

## Markup (canvas.css)

- `.board` — the canvas in its own units, scaled to the stage by
  `transform:scale(stage width / board width)`; positions are the canvas's
  `x`/`y` minus the board's origin.
- `.title1` — a section title (`kind: "title1"`), 70 units.
- `.frame.cut` — a frame: the export as `<img>`, cut at the crop height by
  `overflow:hidden`; `.ftitle` — its title, a sibling 36 units above it (inside
  the frame it would be cut too).
- `.note.<fill>` — a sticker: `green`, `orange`, `purple`, `blue`, `yellow`, the
  canvas's fills; Open Sans 16 units, dark text, square corners.
- `.shot` and `.label` — a real screenshot set on the stage as it is (a cut of
  the canvas with its comment, the live site) and a grey label above it.
- `.pin` and `.pop` — a comment of the canvas: the pin with the authors'
  avatars (`.av.ml`, `.av.cl`) on the spot it is anchored to, and the open
  thread beside it, typeset from the thread (`read_comments`), each comment
  verbatim; `.at` colours the mention.

## Rules

- The texts are the canvas's: titles and stickers verbatim, never written anew.
  The canvas is Russian; the same picture serves both locales, and the English
  caption says so.
- Frames may be cut at the first screen and rows restacked closer than on the
  canvas; nothing is moved within a row.
- An export with a pure white strip on its right edge (the frame's page narrower
  than the frame) has the strip cut and the rest stretched back, under 1.5 %.
- A frame's crop is scaled to the render's own scale (`data-out-width` over
  the stage's width) before it is committed
  (`posts/<slug>/parts/`, which the build does not walk).
- A busy canvas names `data-out-width` on `<body>` (up to its 4x render): the
  full-size view shows the original file, so its width is the detail a reader
  gets.
