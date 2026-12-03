# Recipe: a chart, for posts

A chart drawn from numbers — a timeline, a stacked bar chart, a board of items
by state — as a static SVG inside HTML, on the cover's background
(`../cover/stage.css`) with no windows: the chart is the picture. First used
for the post `how-this-site-was-made` (`timeline`, `roadmap`,
`roadmap-evolution`).

## What it makes

A whole stage, 1440 CSS px wide, built by `pnpm pictures` like every post
picture (`../question-card/recipe.md`, "A post's picture"): no caption and no
title on the picture, the `Figure` gives them. Its source is
`scripts/pictures/posts/<slug>/<name>.<locale>.html`:

<!-- prettier-ignore -->
```html
<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../../templates/cover/stage.css"><link rel="stylesheet" href="../../templates/chart/chart.css"></head>
<body style="width:1440px;height:Hpx">
<svg class="chart" width="1440" height="H" viewBox="0 0 1440 H"><defs>…</defs>
…marks and text…
</svg>
</body></html>
```

## Steps

1. **The data comes from a script, not by hand.** A chart's numbers are
   computed, and so is its SVG: a generator reads the data and writes the
   HTML for each locale. The generated HTML is committed as the picture's
   source; the generator lives where the data does — for a post about local
   history, outside git with it.
2. **Pick the form by the data's job** — change over days is a column a day
   (a timeline, stacked bars); items by state are rows with a state mark.
   One axis; no dual scales.
3. **Colour by meaning, one meaning a colour** (the variables in
   `chart.css`): `--done` green, `--open` blue (planned, a commit, a pull
   request), `--wip` amber (in progress or waiting), `--deferred` grey; a
   neutral measure (tokens a day) is `.bar` grey. Text is never in a series
   colour: labels `--muted`, values `--ink`.
4. **Approximate data says so on the picture.** Marks of a restored or
   estimated value are hatched and faded (`.restored` over the fill, `.approx`
   on it, the `#hatch` pattern in `<defs>`), a `.band` behind their columns
   carries the note, and the legend has the hatched sample.
5. **Name what is drawn.** A legend row at the bottom for two marks or more
   (`dot`, `box`, `tick`, a diamond); the last column's parts named beside it;
   a value on top of a bar, never one on every segment.
6. **Look at both locales** before committing: Russian runs longer, so no label
   may touch a card's edge or another label.

## Layout rules

- Width 1440 CSS px; margins of at least 20 px; a plot's day columns of equal
  width with a `.grid` line between them and the day under or over each one.
- Text: labels 17 px, values 17 px 600 (`.v`), headings 19 px 600 (`.h`),
  small notes and legends 15 px (`.s`), identifiers in JetBrains Mono 15 px
  (`.m`). Open Sans 400/600 and JetBrains Mono from `../chat-panel/fonts/`.
- Marks: a bar 40–50 px wide, its corners 3–4 px; a 2 px gap between stacked
  parts (`.gap`, the background's colour); lines 2 px; points 4.5–6 px with a
  2 px ring of the background.
- A card that groups rows (`.card`): radius 12 px, a 52 px header with the
  count of done items on the right, rows of 34 px with the state mark at 30 px
  from the card's edge and the label at 52 px; a group that comes later is a
  dashed card (`.card.later`). The row of the item the post is about is
  outlined by `.here`.
- The look (owner, 2026-12-04): the stage is a cool radial gradient after
  the site's dark `--bg` (`../cover/stage.css`, `#262a33 → #101217`); a card
  or a box is translucent and a touch warm (`.card`: a beige tint, `rgba(255,238,214)`,
  at about 6.5 %, its border at 13 %), so it stands off the cool ground without a solid
  grey of its own. A scheme of steps (boxes and arrows) uses the same `.card`.
