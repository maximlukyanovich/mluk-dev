# Recipe: a post cover (the stage and its centre)

A cover of 1737×906 CSS px (PNG 3474×1812): a dark gradient, a caption with an
arrow at the top, two blurred windows on the edges about the post's topic, and
one "hero" in the centre:

- **the agent's question window** — the template `../question-card/` (a whole
  example: `../question-card/example-c4.html`, post C4);
- **the Claude Code chat panel** — the template `../chat-panel/` (an example:
  `example-chat.html` here).

Both show the old look of the extension. A new cover takes its centre from
`../claude-code/`, the same window or panel in the new look: its recipe,
"On a stage".

The stage is shared (`stage.css`); the centre comes from its own template with
its own recipe. The template folders sit side by side: the stage takes
the fonts and the panel by relative paths.

## Steps

1. **The post's point → the caption.** One line of up to 7–8 words, in English
   for an EN post. A conclusion, not a retelling of what is in the centre.
2. **The centre.**
   - A question window: copy the `.card` markup from
     `../question-card/example-c4.html` (styled by `../question-card/card.css`),
     the text by the card's recipe.
   - A chat panel: first build the panel's HTML by `../chat-panel/recipe.md`
     and check it on its own
     (`node scripts/pictures/templates/chat-panel/render.mjs …`), then put it
     on the stage through an `<iframe>` in `.center.panel`:
     ```html
     <div class="center panel" style="transform:scale(S);left:Lpx">
       <iframe src="../chat-panel/<file>.html" style="height:Hpx"></iframe>
     </div>
     ```
     `H` is the panel's `body` height. `S` is the scale that keeps the panel's
     bottom no lower than ~860 px: `S = min(1, 670 / H)`, usually 0.9–1.
     `L = (1737 − 1052·S) / 2`, so the panel stands centred under the arrow.
3. **The background by the post's context** (two windows, `.bg.left` and
   `.bg.right`). A window shows _where_ the situation in the centre comes
   from, and does not repeat the centre. Ready elements in `stage.css`:
   - `.lights` (grey dots) / `.lights.mac` (coloured) — the window's title
     bar;
   - `.side` with `i` / `i.on` — an app's sidebar;
   - `.urlbar` — a browser's address bar;
   - `.bar` — a line of text (width and `top` set inline; a heading is lighter,
     `background:#454545`, 18 px tall);
   - `.skel` — a skeleton block (a picture, a card, a list row);
   - `.code` — monospace text of a terminal or a file; colours `.ok` ✓,
     `.warn` ○/?, `.err` ✗, `.key`, `.str`.

   By topic:

   | Post's topic          | Left                                             | Right                                   |
   | --------------------- | ------------------------------------------------ | --------------------------------------- |
   | Design, interface     | an app: `.side` + `.bar`/`.skel`                 | the mockup's states: ✓ drawn, ? not     |
   | Tests, review         | an editor with code (`.code` with `.key`/`.str`) | a terminal: tests with ✓ / ✗            |
   | Tasks, plan, sessions | a tracker task: a heading + `.bar`               | a terminal: git, worktree, slices ✓ / ○ |
   | Browser, live check   | `.urlbar` + the page's `.skel`                   | a console or a list of checks           |

   Rules: the background's text is short and generic, with no names of
   clients, projects, people or real paths; 3–6 lines; the windows are blurred
   and must not read better than the centre.

4. **Render:** `node scripts/pictures/templates/cover/render.mjs <file.html>`
   (needs Playwright's Chromium). The script warns when the centre does not
   fit.
5. **Look at it:** the caption on one line, the arrow touching the centre's
   top, the centre not cut, the background not competing with the centre, one
   language for the whole picture.

## Case pictures

`case.html` is the same stage without the caption and the arrow, for a panel
almost the full width; the recipe is the section "The case pictures of
mluk.dev" in `../chat-panel/recipe.md`, the build is `pnpm pictures`.

## Do not change

The canvas size, the gradient, the caption's font and place, the arrow's colour
and length (`#1e88e5`, 2×38 px + a 12 px dot), the background windows'
positions and tilt, the background's blur and opacity. The centres' markup
follows their recipes.
