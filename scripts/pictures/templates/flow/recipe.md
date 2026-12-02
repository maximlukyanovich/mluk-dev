# Recipe: a flow of screens, for posts

Three screens of a mockup's flow side by side, the one the mockup does not
have drawn with a dashed amber border between the two it has, arrows between
them and a short note under the added one. It shows a step the agent built on
its own (post `silent-agent-mistakes`, `flow-step`).

## What it makes

A whole stage, 1440 CSS px wide, on the cover's background (`../cover/stage.css`)
with no windows: the diagram is the picture. `pnpm pictures` builds it like
every post picture (`../question-card/recipe.md`, "A post's picture"): no
caption on the picture, the `Figure` gives it.

## Steps

1. **The screens come from the post's story** — the step before, the step the
   agent added, the step after; placeholders of the fields, not filled values.
   The text is in the post's locale; a case from a client's project keeps the
   meaning with an invented product.
2. **Labels above the screens**: the mockup's ("Mockup · step 1") in grey, the
   added one's ("Not in the mockup") in amber, upper case by the stylesheet.
3. **The hint that led to the added step** stays on the screen before it, in
   amber (`.hint`); **the note** under the added step says who made it.
4. **Look at the result** before committing: no line cut, the note under the
   middle screen.

## Layout rules (do not change)

- `<body style="width:1440px;height:760px">`; columns of 360 px at 80, 540
  and 1000 px (`.col` in order), screens 560 px high, 14 px under their label
  at `top: 44px`; arrows (`.arrow`) at `left: 452px` and `912px`, `top: 360px`.
- Colours: screen `#3c3c3c` with `#474747`, a field's border `#565656`, its
  placeholder `#9a9a9a`, the button `#0e639c`; amber `#d4a73a`, the added
  screen `#322e25` with a 2 px dashed amber border, its fields `#6e5f35` and
  button `#6b5a2b`; the arrow and its head `#1e88e5`; the done check
  `#5aa05a`.
- Open Sans 400/600 from `../chat-panel/fonts/`: titles 26 px 600, fields,
  hints and the done text 17 px, labels 16 px 600 tracked, the button 18 px
  600, the note 18 px.

## The markup

<!-- prettier-ignore -->
```html
<div class="col"><div class="lbl">Mockup · step 1</div><div class="screen"><h3>TITLE</h3><div class="field">FIELD</div><p class="hint">HINT</p><div class="btn">BUTTON</div></div></div>
<div class="col missing"><div class="lbl">Not in the mockup</div><div class="screen"><h3>TITLE</h3><div class="field">FIELD</div><div class="btn">BUTTON</div></div></div>
<div class="col"><div class="lbl">Mockup · step 2</div><div class="screen"><h3>TITLE</h3><div class="done"><svg>…check…</svg>LINE<br>LINE</div><div class="btn">BUTTON</div></div></div>
<div class="arrow" style="left:452px"></div><div class="arrow" style="left:912px"></div>
<p class="note">NOTE</p>
```

The whole example: `scripts/pictures/posts/silent-agent-mistakes/flow-step.en.html`.
