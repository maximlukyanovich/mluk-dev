<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent instructions

The harness's choices — branch chain, gate, commit preset, sources — are keys in
[`.claude/project-profile.md`](.claude/project-profile.md); this file says what
the project is and how to work in it, and points there instead of repeating them.

## 1. Project

mluk.dev — a personal site. The first wave is the blog with RSS, About/CV
(with a PDF), Projects and Contact; the second wave adds comments (Giscus),
likes (Upstash Redis), share links, `/now`, `/uses`, notes, search and a
newsletter. One repository, no siblings. The site is bilingual (en, ru) and
deploys to Vercel from `main` — what is connected and what is still to do:
`docs/deployment.md`, Status. No phase restriction: production code may be
written now.

## 2. Commands

Run from the repository root. Node 24 (`.nvmrc`), pnpm 11 through Corepack
(`packageManager`).

<!-- prettier-ignore -->
| What       | Command                                                                                                                                                                                                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install    | `pnpm install`                                                                                                                                                                                                                                                               |
| Dev server | `pnpm dev` — http://localhost:3000, or the port `PORT` in `.env.local` sets (`.env.example`); `scripts/next.mjs` passes it to `next dev` and `next start`, a `PORT` in the environment wins                                                                                  |
| Lint       | `pnpm lint` (ESLint, `eslint-config-next`)                                                                                                                                                                                                                                   |
| Format     | `pnpm format` / `pnpm format:check` (Prettier)                                                                                                                                                                                                                               |
| Type-check | `pnpm typecheck` — `next typegen && tsc --noEmit`; a bare `tsc` on a clean clone fails on the generated `LayoutProps`                                                                                                                                                        |
| Tests      | `pnpm test` — Vitest over `{app,features,shared}/**/*.test.ts(x)` and `proxy.test.ts`, then `pnpm test:scripts` (`node --test` over `scripts/`)                                                                                                                              |
| Build      | `pnpm build`                                                                                                                                                                                                                                                                 |
| Full gate  | `pnpm validate` — format check, lint, type-check, tests, build                                                                                                                                                                                                               |
| CV PDF     | `pnpm cv:pdf [baseUrl]` — the CV's PDFs from a running site (`pnpm build && pnpm start`), by default on the same port; once: `pnpm exec playwright install chromium`                                                                                                         |
| Pictures   | `pnpm pictures [source.html…]` — the content pictures, committed: a case's from `scripts/pictures/cases/` into `content/projects/<library>/*.webp`, a post's from `scripts/pictures/posts/` into `content/posts/<slug>/*.webp`; templates and recipes in `scripts/pictures/` |
| Deploy     | none by hand — a merge to `main` is a Vercel production deployment, a pull request gets a preview; settings, domains and DNS in `docs/deployment.md`                                                                                                                         |

**Adding a dependency.** pnpm 11 refuses a dependency with a build script —
direct or transitive — that has no `allowBuilds` entry in
`pnpm-workspace.yaml`: `pnpm add` and every install of a package the tree has
not built fail with `ERR_PNPM_IGNORED_BUILDS`. Add the entry with its reason
in a comment. A warm tree proves nothing, and there is no CI: prove a new
dependency with `pnpm install --frozen-lockfile` in a fresh clone.

## 3. Architecture

App Router at the root (no `src/`), import alias `@/*` → the root.

<!-- prettier-ignore -->
| Path                                                                     | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | May import                                                                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `app/[lang]/`                                                            | The root layout (locale, fonts, theme), routes, metadata — thin: read the locale, call a feature, render it. `(site)` has the header and footer; `(print)` — the CV's A4 sheet — has none; a post's `writing/[slug]/index.md` serves it as plain Markdown (`features/blog`'s `postMarkdown`), which the share menu copies and downloads                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `features/*` through their `index.ts`, `shared/`                                             |
| `app/sitemap.ts`, `app/robots.ts`                                        | Metadata routes outside the locale; the sitemap takes each section's pages from its feature                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `shared/`; the sitemap also `features/*` through their `index.ts`                            |
| `proxy.ts`                                                               | Locale routing: applies `shared/i18n/decide-locale.ts`, nothing else                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `shared/`                                                                                    |
| `features/<module>/` — `cv`, `blog`, `projects`, `contact`, `how-i-work` | A section's components, data loading and logic; its public API is `index.ts` only. A page that shows another section's parts (How I work: projects, a post, the contact tiles) takes them as slots the route fills. `blog/mdx/*.mjs` — the MDX plugin list and the project's own plugins, plain JS that Node loads for `next.config.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `shared/`, `content/` — never another feature                                                |
| `shared/`                                                                | `ui/` (kit components, `site/` header and footer, `styles/`, `filter-menu` — the kit's Filter with links or buttons, `feat` — the kit's Feat: a project's co-author, a job's company, `external-link` — a link that opens a new tab, `fade-image` — a picture that fades in once loaded, its frame pulsing meanwhile, `breadcrumbs`, `prev-next` and `share-menu` — a post's and a case's (the kit's Share: the system share sheet or the link, a menu with the networks and, on a post, its Markdown), `use-copy` — a copy to the clipboard with its 2 s result, reset when the page is hidden, `brand-glyph` — the kit's network glyphs, `link-icon` — the sign before a link's text by what it leads to: a channel, the RSS feed, a live site, code on GitHub, `site-analytics` — Vercel's Web Analytics and Speed Insights, in a Vercel build only), `lib/` (`cn`, `json-shape`, `manifest` — a locale's web app manifest, `security-headers`, `share` — the networks' share links, `sitemap`, `site.ts`: the origin, the Person's `@id`, the owner's channels and their one order (`channelOrder`) — one source for the contact page, the home page, `sameAs` and the PDF, and `credits.ts`: a record of `content/credits.json` by id, which a project's co-author and a job's company share), `i18n/` (locales, dictionaries, `decideLocale`, `switchHref`, `alternates`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | itself only, and `lib/credits.ts` reads `content/credits.json` — never `features/` or `app/` |
| `content/`                                                               | Site content in git, one file per locale except `credits.json` — the people and companies the content names by id: a name per locale, a link, a picture under `public/credits/`; an unknown id fails the build. `cv/<locale>.json` (profile, headline, summary, about, experience — a job's company by its id in `credits.json`, skills, education, certificates, languages, `updated` — one source for the home page, `/cv`, its print sheet and the PDF), `projects/<locale>.json` (the projects in chronological order — current ones first, then by end date; the card's number is its position on the page, where the starred come first; `feat` and `company` are ids of `credits.json`; `types` — one or more of `product`, `site`, `oss`, the first the main one, which a card without a cover draws; the filter finds a project under each (owner, 2026-12-10); `published: false` hides a project everywhere, the same value in every locale; `summary` — the card's shorter text, `description` when absent; `cover` a path under `public/projects/`, `thumb` — the Badge's round thumbnail, the cover when absent), `projects/<slug>/<locale>.mdx` — a project's case page, which only a project with the file has; `projects/_template/` is not a case and keeps the build whole when no case exists, `contact/<locale>.json` (the time zone, the status row, `work` — the tiles before the channels: the company development work is ordered through, by its id in `credits.json`, with its logo (owner, 2026-12-05) — the channel tiles' labels by channel id, `all` — How I work's tile to the contact page, and the one `preferred` among them all — the order and the addresses are in `shared/lib/site.ts`), `how-i-work/<locale>.json` (the phases with their steps, lanes and drawings, the flow's lanes by column, the offer; projects, a post and channels by id — the page leaves out a post the locale lacks and a channel without an address), `posts/<slug>/<locale>.mdx` with its pictures beside it; `posts/_template/` is not a post and keeps the build whole when no post exists | —                                                                                            |
| `mdx-components.tsx`                                                     | Required by `@next/mdx`; a pass-through — a post's and a case's components come from `features/blog` as a prop                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | —                                                                                            |
| `assets/fonts/`                                                          | Static TTFs for `next/og` (Satori takes no woff2) with their OFL licences                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | —                                                                                            |
| `assets/favicon/`                                                        | The tab and app icons' SVG sources, glyphs outlined (the kit's Wordmark); the files in `app/` (`favicon.ico`, `icon.png`, `apple-icon.png`) and `public/icons/` are rendered from them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | —                                                                                            |
| `public/`                                                                | Static assets, served before the `afterFiles` rewrite: `cv/` — the CV PDFs and `source.json`, written by `pnpm cv:pdf` and committed, and `photo.jpg`, the profile photo (`profile.photo`); `projects/<slug>/` — a project's cover and thumbnail; `credits/` — the pictures of `content/credits.json`; `icons/` — the manifest's app icons; images go through `next/image`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | —                                                                                            |
| `scripts/`                                                               | Repository tooling (the agent-plugin report, the CV PDF, `next.mjs` — `next` on the clone's port, `pictures/` — the content pictures: HTML templates — the Claude Code interface, charts, a Claude Design canvas — with their recipes, the sources of the case and post pictures and their build, `covers/` — the sources of project covers and thumbnails)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Node built-ins; `playwright` for the CV PDF and the content pictures                         |

Stack: Tailwind 4 with the design kit's CSS and shadcn/ui conventions,
`next-themes` (light/dark, `data-theme`); i18n by `app/[lang]`, dictionaries
and `next/root-params`, no library; content in JSON and MDX (`@next/mdx`), no
database; Vercel hosting with Cloudflare DNS, Vercel Web Analytics and Speed
Insights (cookieless).

## 4. Conventions

- **Languages** — the profile's `## Languages`. Every string a visitor reads
  comes from the en and ru dictionaries; none is written into JSX or metadata.
  Both dictionaries change in the same commit.
- **Branches** — `feature/* → main`, `main` takes pull requests only; Vercel's
  preview deployment of the pull request is the staging check, open to the
  owner signed in to Vercel (`docs/deployment.md`).
- **Commits** — preset `gitmoji-conventional`, by the `mluk-repo:commit-conventions`
  skill; git safety by `mluk-repo:git-safety`; PRs by `mluk-repo:pr-conventions`.
- **Formatting and lint** — `[lint]` Prettier and ESLint decide; their output
  is not argued with in prose. A wide Markdown table — §2, §3, the profile's
  targeted checks — carries `<!-- prettier-ignore -->`: Prettier realigns a
  whole table for one cell, and the diff hid the change (owner, 2026-12-05).
- **Styling** — Tailwind utilities and shadcn/ui tokens; no CSS modules, no
  inline style objects for what a utility expresses. A part the chosen
  artboard draws and the kit lacks goes into the kit first when it will be
  used again (a badge, a mini card, a step); one page's own layout is
  utilities on tokens after the artboard (owner, 2026-11-27).
- **External links** — a link to another site opens a new tab through
  `shared/ui/external-link.tsx`: `ExternalLink` (`noopener noreferrer`, the
  lucide icon and the dictionary's `site.newTab` for a screen reader), or
  `NewTabMark` where the sign is not at the link's end. No `↗` on such a
  link; a `mailto:` link is a plain `<a>` (owner, 2026-11-23).
- **Icons** — from `lucide-react` when it has the needed one, otherwise the
  kit's SVG (owner, 2026-11-21).

## 5. Sources of truth

The profile's `## Sources of truth` gives the order and the design source. On a
conflict between two sources, show it to the owner — never pick one silently.

## 6. Working agreements

- **Next.js 16 traps.** Middleware is `proxy.ts` next to `app/`, exporting
  `proxy`. With Cache Components `await params` is runtime data: the locale
  comes from `next/root-params` (`await lang()`), not from `params`, and every
  root parameter has at least one value in `generateStaticParams`, or the
  build fails. Route handlers under `[lang]` (`opengraph-image`, `feed.xml`,
  `manifest.webmanifest`) are the exception: `lang()` throws there, so they
  read `params` and export their own `generateStaticParams`. A 404 under a
  locale is `notFound()` caught by `app/[lang]/(site)/not-found.tsx`; its HTML
  is an error shell the client fills from the RSC payload (Next 16.4). The
  proxy skips a path whose last segment has a dot, so one under a non-locale
  first segment (`/feed.xml`, `/wp-admin/install.php`) would reach the root
  layout with that segment as a locale, and its `notFound()` gets Next's
  unlocalized page — `app/global-not-found` does not catch it. An `afterFiles`
  rewrite in `next.config.ts` serves such a path from the default locale
  instead. Read the guide in `node_modules/next/dist/docs/` before using an
  API, as the block above says.
- **Content routes** (`/writing/**`, `/projects/[slug]`). Those that read `params` export
  `instant = false` and read them outside Suspense: the post is whole in the
  prerendered HTML. Suspense around `params` put the text in a `<div hidden>`
  until the script ran, in production too. Which pages a locale has is one
  rule, `features/blog/lib/routes.ts`, read by the sitemap, the language
  switch's fallbacks and every `generateStaticParams`; which cases, one flag —
  the loader's `hasCase` (`features/projects/lib/content.ts`) builds the card's
  link, the params, the sitemap and the neighbours. A generator receives
  only the root layout's `lang` — a sibling page is no parent segment — so it
  returns every segment below it, and a locale with none of its pages gets a
  `__none__` placeholder its page turns into `notFound()`: an empty list fails
  the build. An unknown slug, tag or page gets the localized 404 page with
  `noindex` — under HTTP 404 on Vercel, under HTTP 200 from a local
  `next start`: the shell is sent before the check.
- **The hidden previous page.** After a client navigation Next keeps the
  previous page in the DOM inside `<Activity mode="hidden">`, so an `id` can
  appear twice; the visible page comes first. Its React state and DOM live
  on, its effects are removed: transient UI — a drop, a modal `<dialog>`, a
  playing iframe, a "Copied" check — resets in a `useLayoutEffect` cleanup
  (`node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md`).
  A state update there waits for an idle render of the hidden tree, so what
  must stop at once — a playing iframe — is stopped through the DOM in that
  cleanup, before the update. A
  component in the layout, which stays mounted, resets on a change of path,
  and a panel's links close it. Keeping such state (an expanded code block)
  is a decision, not the default. Checked live: open it, leave by a link or
  Back, return — closed; after Back with a modal open, the new page scrolls
  and takes clicks.
- **Sticky under the header.** The header's dock (`shared/ui/site/header-dock.tsx`,
  the kit's `.mk-header-dock`) hides on a scroll down and sets
  `--header-offset` on `<html>` — its height and 8px while shown, `0px`
  while hidden, unset without scripts. A new sticky element adds it to its
  own top and moves with it, as the Toc bar, the side Toc, a case's
  facts and a How I work phase's title do:
  `top: calc(<its top> + var(--header-offset, 0px))` with a `top`
  transition over `--duration-base`; a scroller inside one takes it off
  its `max-height` too (`toc-bar.tsx`). Only keyboard focus pins the
  header (`:focus-visible`): a click does not.
- **The CV PDF.** A change to `content/cv/` is followed by `pnpm cv:pdf` in
  the same commit: `scripts/lib/cv-pdf.test.mjs` compares the sha256 of each
  `content/cv/<locale>.json`, with the companies it names in
  `content/credits.json`, against `public/cv/source.json`, so a stale or
  missing PDF turns `pnpm test` red. The test sees only the data — after a
  change to the print sheet (`features/cv`'s `CvPrint`, the `cv` keys of the
  dictionaries, what it prints from `shared/lib/site.ts` — `ownerEmail`,
  `channels` (LinkedIn, GitHub), `siteUrl` — the kit's fonts or tokens) print again by
  hand. The script writes nothing unless every locale fits one A4 page and the sheet's
  `data-cv-source` matches the data in the tree — a `next start` of an older
  build is refused, so the hashes in `source.json` are what the PDFs show.
  Whether a change fits is told by `pnpm cv:pdf`, not by a browser: Chrome
  wraps the sheet's lines otherwise than the Chromium it prints with.
- **Fonts.** `shared/ui/fonts.ts` loads Unbounded at 600 alone — the kit's
  one display weight — as a static file, about 50 KB less on every page
  than its variable axis: a new display weight in the kit is added there,
  or the browser fakes it. Cyrillic stays preloaded in both locales;
  without it a Russian page drew its first screen in the fallback font
  on a slow network (owner, 2026-12-05).
- **Security headers and CSP.** Every path gets them from
  `shared/lib/security-headers.ts` through `next.config.ts`. The CSP has no
  nonce — a nonce renders every page per request — so inline scripts are
  allowed and other origins are not: a new third-party origin (Giscus,
  Upstash) is added there, a new video player's in `frameOrigins`
  (its test in `features/blog/lib/embed.test.ts` fails otherwise). Vercel's
  Web Analytics and Speed Insights need none: rendered only in a Vercel build
  (`shared/ui/site-analytics.tsx`), they load and report on the site's own
  origin, under a path Vercel sets per build (`docs/deployment.md`,
  Analytics).
- **Indexing before launch.** A build without `ALLOW_INDEXING=true` —
  every build but Vercel's Production after launch — serves a robots.txt that
  disallows every path and `X-Robots-Tag: noindex, nofollow` on every response;
  one rule, `shared/lib/indexing.ts`, read by `app/robots.ts` and
  `next.config.ts` at build time, so a change of the variable needs a redeploy
  (owner, 2026-11-29; `docs/deployment.md`).
- **Route handlers that prerender.** A handler that `await`s a file read is
  dynamic under Cache Components; synchronous I/O (`readFileSync`) is
  prerendered. An Open Graph image under a dynamic segment is a route handler
  of its own (`[slug]/cover.png` — a post's, and a case's, which its page
  links when the project has no cover), not `opengraph-image`: the file
  convention hashes that URL, and the page cannot link to it. A post's
  `[slug]/index.md` builds its text in a `"use cache"` function, so the
  pictures' dynamic `import()` lands in the prerender too.
- **MDX under Turbopack.** Plugins are strings in
  `features/blog/mdx/options.mjs` — `next.config.ts` and the tests read the
  same list. `@next/mdx` resolves a string from the directory of the `.mdx`
  being compiled, so the project's own plugins are named by an absolute path
  from `import.meta.url`. The dev server does not reload `options.mjs`:
  restart it, or touch `next.config.ts`. The post `import()` needs one `.mdx`
  under `content/posts/` to match, or the build fails — hence `_template`;
  the cover's `import()` (`features/blog/lib/cover.ts`) one `.webp` — hence
  `_elements/cover.webp`.
- **Library docs before memory** — Context7 for Next.js, React, Tailwind,
  shadcn/ui, MDX.
- **A UI change is checked live** — Playwright against the dev server, both
  locales and both themes, before it is called done.
- **Tests by risk** — `mluk-repo`'s `reference/proof.md`: routing by locale,
  the RSS feed and anything that branches get a test in the same commit; the
  rest gets a recorded live check.
- **Efficiency remarks.** A remark from the owner about the agent's speed,
  cost or quality of work goes as a row into `docs/local/efficiency-remarks.md`
  in the same session — date, task, the quote, context, a link, no judgement;
  `/mluk-bootstrap:audit` reads it.
- **Prompts offered to continue the work** go in a code block of their own,
  ready to copy; there may be several. A block names a step that can run now: a
  step that waits on an earlier one shows the earlier step's block first. The
  line above it says where it runs, the words for a fresh session in bold. A
  block for a worktree runs in a session opened in the main repository, never
  `cd <tree> && claude`: the prompt enters the tree by its absolute path with
  `EnterWorktree`, leaves with `ExitWorktree`, `keep`, before writing to the
  main tree, and enters again.

## 7. Agent tooling

- **Plugins** — declared in [`.claude/settings.json`](.claude/settings.json):
  `mluk-bootstrap`, `mluk-repo`, `mluk-fe`, `mluk-design`, `mluk-deploy`,
  `mluk-ru` from `mluk-agent-tools` (following `main`), `context7` and
  `playwright` from `claude-plugins-official`. `/my-start` installs the missing
  ones in a fresh clone.
- **Commands** — the library's; the project's own and its overrides are in
  [`.claude/COMMANDS.md`](.claude/COMMANDS.md).
- **Next.js blocks** — `next dev` keeps two managed blocks in this file:
  `nextjs-agent-rules` at the top and, with `experimental.agentFeedback` on
  in `next.config.ts`, `nextjs-agent-feedback` at the end, its issue reports
  sent only from a form the owner reviews. Either one removed comes back;
  both are committed with the work (owner, 2026-11-29).
- **Hooks** — `mluk-fe`'s (locale parity, localised metadata titles); none of
  the project's own.
- **Layers left out, deliberately:**
  - _Project hooks and skills_ — no recurring mistake yet. Add one when the
    same mechanism is met a second time (the `mluk-repo:kickoff` skill, step 8).
  - _Git hooks, commitlint_ — the commit format is an agreement;
    `/mluk-repo:commit` runs the targeted checks. Add them when a commit gets
    past the agreement.
  - _CI_ — the gate runs locally; Vercel's check on a pull request is its
    build alone. Add a workflow when a second contributor arrives or a red
    `main` reaches Vercel.
  - _Gate fingerprinting and the heavy-run lock_ — each part of the gate reads
    nearly the whole tree, and Vitest runs the app's suite in under a second.
    Revisit when the suite takes longer than the build.
  - _MCP example and secrets in `.env.example`_ — no server or secret yet;
    they come with Upstash and Giscus. `.env.example` holds only `PORT` and
    `ALLOW_INDEXING`.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
