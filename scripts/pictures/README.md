# Content pictures

Pictures of the Claude Code interface for case pages and posts are not
screenshots: they are laid out in HTML from templates and rendered by
Playwright's Chromium (`pnpm exec playwright install chromium` once per
machine).

| Path                                   | What it is                                                                                                                                                              |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `templates/chat-panel/`                | The Claude Code chat panel: a thread or a pinned prompt, the agent's reply, a code block with a prompt, the input field. Recipe: `recipe.md`                            |
| `templates/question-card/`             | The agent's question window: three options and "Other", the first recommended                                                                                           |
| `templates/cover/`                     | A post cover's stage: gradient, blurred windows, a caption with an arrow, a card or a panel in the centre. `case.html` is the same stage without the caption, for cases |
| `cases/<library>/<name>.<locale>.html` | The case pictures' sources, one panel each; `<library>` is a project under `content/projects/`                                                                          |
| `build.mjs`                            | `pnpm pictures [case.html…]`: builds every case (or the given ones) into `content/projects/<library>/<name>.webp`, 1600 px at quality 80                                |
| `lib/cases.mjs`                        | Which cases exist and where each one is built to                                                                                                                        |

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
- A case picture has no caption and no arrow: the caption comes from `Figure`.
- A reference made from a client's work is never published, as it is or
  cropped: it is only rebuilt from a template with a fictional task and the
  same meaning. A reference from one's own projects may serve as the base of
  the text once its paths and names are checked.
- A new template element (a table, a heading, ✗/✓ lines, tabs, a multiple
  choice) is added only when a picture needs it, measured from a reference to
  the pixel and described in the template's recipe.
