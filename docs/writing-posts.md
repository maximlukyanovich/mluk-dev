# Writing a post

A post is a folder under `content/posts/` with one MDX file per locale. Start
one by copying `content/posts/_template/` to `content/posts/<slug>/`. The
reference `content/posts/_elements/` uses every element below; copy from its
source. Like the template, it is not published: the build compiles it, and a
test checks its frontmatter. `pnpm dev` alone serves it as a page,
`/en/writing/_elements` and `/ru/writing/_elements`, outside the list, the
tags, the feed and the sitemap (owner, 2026-12-05).

## Files

```text
content/posts/<slug>/
  en.mdx        the English version
  ru.mdx        the Russian version (optional: a post may exist in one locale)
  shot.png      pictures the post imports, next to it
```

- The folder name is the slug in the URL (`/en/writing/<slug>`): lowercase
  Latin letters, digits and hyphens. `page` and `tag` are reserved.
- A folder whose name starts with `_` is not a post. `_template` stays in the
  repository even when no post exists: the build needs one `.mdx` under
  `content/posts/` to compile the blog's import of a post — and
  `_elements/cover.webp` one `.webp` for the import of a post's cover.
- A post without a translation is fine: the language switch on it leads to the
  other locale's blog, and the post shows no «Русский ↗» / «English ↗» pill.
- Both locales of a post change in the same commit, like the dictionaries.

## Frontmatter

```yaml
---
title: "i18n in Next.js 16 without a library"
description: "One sentence: the lead under the title, the card text, RSS, Open Graph."
date: 2026-11-18
updated: 2026-11-19 # optional, not earlier than date
tags: [nextjs, i18n] # lowercase Latin slugs
cover: ./intro.en.webp # optional, a .webp beside the post
---
```

A missing or unknown field (`draft:` is not one), a date that is not
`YYYY-MM-DD` or does not exist, or a tag with a capital letter fails the
build with the file's path. Give a translation the same tags: nothing checks
it, and a tag one locale lacks sends the language switch to the list. The excerpt, reading time and
table of contents are computed from the text.

The article starts with text: a picture before the first paragraph is a
`<Figure>` at the top of the MDX, like any other. `cover` names the picture
the post shows outside its article — the latest-post card on Writing and
the post's row in the lists of the home page and Writing, cropped to
1200:630, and the thumbnail of its badge — a `.webp` in the post's folder,
its own in each locale; a missing file fails the build. Without it they
all show the generated cover, which stays the Open Graph picture either
way.

## Text

Markdown with GFM: `**bold**`, `_italic_`, `` `code` ``, links, lists,
`> quotes`, tables and footnotes (`text[^id]` and `[^id]: the note` at the
end). `## Headings` are the post's sections: three or more give it a table of
contents, and they are numbered `01`, `02` … by the page, not in the text.

## Code blocks

````md
```tsx title="app/page.tsx" {4} /locale/
…
```
````

- The language after the backticks gives the badge and the highlighting.
- `title="…"` — the file name in the block's bar.
- `{4}` or `{2-5,8}` — highlighted lines; `/word/` — highlighted words.
- `// [!code ++]` and `// [!code --]` at the end of a line mark it added or
  removed; the copy button copies the new version only.
- A block over 20 lines opens collapsed; `nocollapse` after the language keeps
  it open.

## Components

```mdx
import shot from "./shot.png";

<Figure src={shot} alt="What the picture shows" caption="Optional caption" />

<Note>A rule the reader must not miss — once or twice a post.</Note>

<YouTube id="aqz-KE-bpKQ" title="Video title" caption="Optional caption" />
<Vimeo id="1084537" title="Video title" />

Rules live in <Project slug="agent-tools" />, my library of plugins.
It grew out of <Project slug="clinical-trials-platform">that platform</Project>.

It is built on this one:

<ProjectCard slug="mluk-dev" />

The library at work is in <Post slug="how-this-site-was-made" />; its price,
in <Post slug="how-this-site-was-made" section="what-it-cost" />.

How the work went, with its numbers, is in the post:

<PostCard slug="how-this-site-was-made" />
```

- **`Figure`** — a picture with an optional caption; a click opens it full
  size. `alt` describes the picture for screen readers. A file over 1 MB fails
  the tests. Diagrams are pictures too.
- **`Note`** — a callout with a lime outline.
- **`YouTube`, `Vimeo`** — the id from the video's address, not the URL. The
  facade shows the service's preview picture, looked up when the site is
  built and served through the site's own image optimiser, so the page loads
  nothing from the service until the reader presses play. A `poster={image}`
  of your own, imported beside the post, replaces it. The caption always
  ends with a link to the video on its service.
- **`Project`** — a project of `content/projects/` named inside a sentence,
  by its slug: the kit's Badge with the round cover — without a cover, the
  plain Badge, no thumbnail — linking to its case, or to Projects when it has
  none. With words inside (`<Project slug="…">that platform</Project>`) it is
  a plain link of those words to the same page, no badge: for a name that
  takes a case ending, or a phrase; the excerpt reads the words. Before
  choosing the words form over a badge — a long name would break the line —
  the agent asks the owner whether `ProjectCard` under the paragraph would
  serve better (owner, 2026-12-02). Name a
  published project only: a hidden one would leave a hole in the sentence
  (its words alone stay, unlinked), and the tests fail on it.
- **`ProjectCard`** — the same project as the kit's Mini, as How I work's
  project ribbon draws it — cover, name, types and status — on a line of its
  own under a sentence that ends with a colon (owner, 2026-12-05). Name a
  published project only, as with `Project`: a hidden one draws nothing.
- **`Post`** — another post of the site named inside a sentence, by its
  slug: the kit's Badge with the post's picture, its title as the text.
  `section` — the id of one of the post's `##` headings, as the page's
  table of contents links it (`what-it-cost`, `сколько-это-стоило`) — leads
  to that section; the badge still shows the post's title.
- **`PostCard`** — the same post as the kit's Mini, on a line of its own
  under a sentence that ends with a colon: the picture, the title, and the
  date with the reading time, or the section's heading when `section` is
  given. Use it in place of a plain link to a post (owner, 2026-12-05).
  For either, a post the page's locale lacks, or a section the post does
  not have, fails the build with the sections it has.
- **A project's name as plain text** — a proper name (Expera, My Tale,
  agent-tools) written without `Project`, such as a case's own name or a
  name repeated in its own case, is bold: `**Expera**`. Not in a `title`,
  an `alt` or code, and not a descriptive name ("AI shopping assistant")
  (owner, 2026-12-03).

**A post as Markdown.** The share menu's "Copy as Markdown" and "Download
.md" take the post from `/<lang>/writing/<slug>/index.md`, built from the MDX
by `features/blog/lib/markdown-export.ts`: each component above has a plain
Markdown form there — `Figure` a picture with its caption, `Project` and
`Post` a link, `ProjectCard` and `PostCard` a link on a line of its own,
a video a link to its page, `Note` a quote. A new component gets its form in
that file in the same change: an element or an expression without one fails
the build instead of vanishing from the copy.

## A project case

A case is the page `/projects/<slug>` of a project in
`content/projects/<locale>.json`. It exists when the folder
`content/projects/<slug>/` holds the locale's `<locale>.mdx`: the card then
links to it, and the sitemap and the neighbouring cases pick it up. Start one
by copying `content/projects/_template/`. A case has no frontmatter: its name,
lead, facts and cover come from the project's JSON, and a project with
`published: false` has no case page whatever its folder holds.

The sections, in this order (ru in brackets):

| Section                       | Required | What it holds                                                       |
| ----------------------------- | -------- | ------------------------------------------------------------------- |
| `## Task` (`Задача`)          | yes      | The product, for whom, under which limits                           |
| `## My part` (`Моя часть`)    | yes      | What the author did; the role and the team are in the facts already |
| `## Solution` (`Решение`)     | yes      | A `### subsection` for each notable decision                        |
| `## Challenges` (`Сложности`) | no       | What was hard and how it was solved                                 |
| `## Result` (`Результат`)     | yes      | The product's state, numbers where there are any                    |

- Any section may hold `###` subsections and the post's elements: `Figure`,
  `Note`, `YouTube`, `Vimeo`, `Project`, `ProjectCard`, `Post`, `PostCard`,
  code blocks. Pictures lie beside the case, as a
  post's do.
- A case has no table of contents: the facts panel takes the place beside the
  text.
- A case is written in the first person singular; "we" only where a team
  really took part.
- A commercial project is under NDA: no client's or product's name, domain or
  person, and no detail that identifies the product — the same rule as its
  card.
- A project without a cover gets an Open Graph picture of its own,
  `/<lang>/projects/<slug>/cover.png`, drawn from its name.
