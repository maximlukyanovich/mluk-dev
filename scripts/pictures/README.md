# Content pictures

Pictures of the Claude Code interface for case pages and posts, and diagrams
around them, are not screenshots: they are laid out in HTML from templates and
rendered by Playwright's Chromium (`pnpm exec playwright install chromium`
once per machine).

| Path                                   | What it is                                                                                                                                                                                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `templates/claude-code/`               | Claude Code in VS Code, the new look (December 2026): the panel, a pinned or opened message, the agent's steps, question and plan cards, menus, the plan's tab. For every new picture. Recipe: `recipe.md`                                                                                             |
| `templates/chat-panel/`                | The old look of the chat panel, kept for the pictures already made with it: a thread or a pinned prompt, the agent's reply, a code block with a prompt, the input field. Recipe: `recipe.md`                                                                                                           |
| `templates/question-card/`             | The old look of the question window, kept the same way: three options and "Other", the first recommended                                                                                                                                                                                               |
| `templates/cover/`                     | A post cover's stage: gradient, blurred windows, a caption with an arrow, a card or a panel in the centre. `case.html` is the same stage without the caption, for cases                                                                                                                                |
| `templates/flow/`                      | A flow of screens: the mockup's steps and the one the agent added between them, for a post. Recipe: `recipe.md`                                                                                                                                                                                        |
| `templates/chart/`                     | A chart for a post: a static SVG of a timeline, stacked bars or items by state, generated from data. Recipe: `recipe.md`                                                                                                                                                                               |
| `templates/canvas/`                    | A Claude Design canvas rebuilt from its frames' PNG exports and its `canvas.json`: frames, titles, stickers, or a real screenshot on the stage. Recipe: `recipe.md`                                                                                                                                    |
| `cases/<library>/<name>.<locale>.html` | The case pictures' sources, one panel each; `<library>` is a project under `content/projects/`                                                                                                                                                                                                         |
| `posts/<slug>/<name>.<locale>.html`    | A post's pictures' sources, a whole stage each (`question-card/recipe.md`, "A post's picture"); `<slug>` is a post under `content/posts/`                                                                                                                                                              |
| `build.mjs`                            | `pnpm pictures [source.html…]`: builds every picture (or the given ones) into `content/projects/<library>/<name>.webp` or `content/posts/<slug>/<name>.webp`, 1600 px at quality 80, or the width a post's stage names in `data-out-width` (up to its 4x render, rendered finer than 2x when it needs) |
| `lib/cases.mjs`                        | Which pictures exist and where each one is built to                                                                                                                                                                                                                                                    |
| `covers/<slug>/cover.html`             | A project's cover, 16:10: `node scripts/pictures/covers/render.mjs <slug>` renders it into `public/projects/<slug>/cover.jpg`, and a `thumb.html` beside it into `thumb.png`, the Badge's round thumbnail                                                                                              |

A template's own `render.mjs` renders one HTML file into a PNG beside it, for
a check or a post cover; those PNGs are not committed. The markup and the
stylesheets are measured to the pixel, so Prettier leaves them alone
(`.prettierignore`).

## Rules (owner, 2026-12-01)

- The text in a picture is real agent output: it may be shortened and cleaned,
  never invented. The Russian text is the base, the English one its
  translation.
- The plan's path is `~/.claude/plans/…`. The fonts are Open Sans and
  JetBrains Mono for the whole series.
- A case's or a post's picture has no caption and no arrow: the caption comes
  from `Figure`. The caption and the arrow are a post cover's.
- A reference made from a client's work is never published, as it is or
  cropped: it is only rebuilt from a template with a fictional task and the
  same meaning. A reference from one's own projects may serve as the base of
  the text once its paths and names are checked.
- A new template element (a table, a heading, ✗/✓ lines, tabs, a multiple
  choice) is added only when a picture needs it, measured from a reference to
  the pixel and described in the template's recipe.
