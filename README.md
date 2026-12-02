# mluk.dev

A personal site in English and Russian, built with Next.js 16 (App Router,
Cache Components), React 19 and Tailwind 4, hosted on Vercel. The first wave:
a blog with RSS, About/CV, Projects and Contact, with content in git. Visiting
`/` redirects to `/en` or `/ru` by the remembered choice, then the
browser's language; a link-preview bot gets that page at `/` itself.

## Getting started

Requires Node 24 (`.nvmrc`) and pnpm 11 through Corepack.

```bash
corepack enable
pnpm install
pnpm dev          # http://localhost:3000
```

The port of `pnpm dev` and `pnpm start` is `PORT` in `.env.local` (see
`.env.example`); a `PORT` in the environment wins.

| Script                              | What it does                                                                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                         | ESLint                                                                                                                        |
| `pnpm format` / `pnpm format:check` | Prettier, with the Tailwind class-order plugin                                                                                |
| `pnpm typecheck`                    | `next typegen && tsc --noEmit`                                                                                                |
| `pnpm test`                         | Vitest over the app, then Node's test runner over `scripts/`                                                                  |
| `pnpm build`                        | Production build                                                                                                              |
| `pnpm validate`                     | All of the above — the gate before a pull request                                                                             |
| `pnpm cv:pdf [baseUrl]`             | Print the CV of a running site into `public/cv/*.pdf`                                                                         |
| `pnpm pictures [source.html…]`      | Build the case and post pictures into `content/projects/*/*.webp` and `content/posts/*/*.webp` (`scripts/pictures/README.md`) |

The CV PDFs are committed. After editing `content/cv/`, print them again —
`pnpm test` fails until you do:

```bash
pnpm exec playwright install chromium   # once per machine
pnpm build && pnpm start                # in one terminal
pnpm cv:pdf                             # in another
```

A dependency with a build script needs an `allowBuilds` entry in
`pnpm-workspace.yaml` — see [AGENTS.md](AGENTS.md) §2.

A merge to `main` deploys to production at https://mluk.dev, a pull request
gets a preview; see [docs/deployment.md](docs/deployment.md), whose Status
says what is connected.

## Agent tooling

Optional, for Claude Code: start it at the repository root and trust the
folder. That registers the plugin marketplaces `.claude/settings.json`
declares but downloads no plugin — run `/my-start`, which installs the missing
ones and then gives the overview. A session that is already open loads new or
updated plugins after `/reload-plugins`. Other agents read
[AGENTS.md](AGENTS.md).
