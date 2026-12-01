# Deployment

The site runs on Vercel, one project on the Hobby plan; the domain's DNS is on
Cloudflare, the registration stays with the registrar (Hostinger).

| Event                   | Result                                                                   |
| ----------------------- | ------------------------------------------------------------------------ |
| Push or merge to `main` | A production deployment, served at `https://mluk.dev`                    |
| A pull request          | A preview deployment of its branch, linked from the PR; `noindex` always |
| Need to undo            | Vercel → Deployments → the last good one → Instant Rollback              |

## Status

The one place that says what is connected; `AGENTS.md`, the project profile
and `README.md` point here. Checked live on 2026-12-01.

- **Working:** the Vercel project; production from `main` at
  `https://mluk.dev` (a Let's Encrypt certificate, functions in `fra1`);
  `www.mluk.dev` → `mluk.dev`, 308; a preview and a Vercel check on every
  pull request; the zone on Cloudflare, DNS only.
- **Not yet:** indexing — `ALLOW_INDEXING` waits for launch (below), so every
  response is `noindex`. Analytics and search-engine verification are
  queued, not started.

## Vercel project

Imported from GitHub (`maximlukyanovich/mluk-dev`); the GitHub App sees this
repository only.

- **Framework** Next.js, build and install commands by default (`pnpm install`,
  `next build`); Node from `engines` in `package.json` (24.x).
- **Production branch** `main` (Settings → Git).
- **Region** `fra1`, from `vercel.json`; the default is `iad1`.
- **Environment variables** — none is committed:

  | Variable                       | Production         | Preview | Why                                                                                                                                      |
  | ------------------------------ | ------------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
  | `ENABLE_EXPERIMENTAL_COREPACK` | `1`                | `1`     | Vercel installs with the pnpm of `packageManager` (11) only through Corepack; by the lockfile's version alone it would pick pnpm 9 or 10 |
  | `ALLOW_INDEXING`               | `true` from launch | never   | Opens robots.txt and drops the `noindex` header (below)                                                                                  |

- **Vercel Toolbar** off for Preview and Production: its script comes from
  `vercel.live`, which the CSP (`shared/lib/security-headers.ts`) does not
  allow.
- **Deployment Protection** — Vercel Authentication with Standard
  Protection, as by default: every URL but the production domains — each
  preview and the production deployment's generated URLs too — opens for
  the owner signed in to Vercel.

## Domains

In Vercel → Settings → Domains:

- `mluk.dev` — production;
- `www.mluk.dev` — redirect to `mluk.dev`, 308;
- `mluk-dev.vercel.app` — removed from the production domains; per-deployment
  URLs stay, and Vercel marks them `noindex`.

## Cloudflare DNS

The zone `mluk.dev` on the Free plan; the registrar points at Cloudflare's two
nameservers.

| Name  | Type    | Value                    | Proxy    |
| ----- | ------- | ------------------------ | -------- |
| `@`   | `A`     | the address Vercel shows | DNS only |
| `www` | `CNAME` | the target Vercel shows  | DNS only |

- Values come from the Vercel domain page, not from memory: Vercel gives
  projects their own targets.
- **DNS only** (grey cloud): Vercel is a CDN already, and Cloudflare's proxy
  in front of it breaks Vercel's certificates.
- No CAA record: without one any CA may issue, Let's Encrypt among them,
  which Vercel's certificates come from.
- No mail records yet. Mail on the domain (Cloudflare Email Routing) adds
  MX, SPF, DKIM and DMARC as DNS only.

## Indexing before launch

Until launch, search engines are kept out: without `ALLOW_INDEXING=true`
robots.txt disallows every path and names no sitemap, and every response
carries `X-Robots-Tag: noindex, nofollow` (`shared/lib/indexing.ts`). Both are
read at build time.

**Launch:** Vercel → Settings → Environment Variables → `ALLOW_INDEXING` =
`true` for Production, then Deployments → the current production → Redeploy.
Check:

```bash
curl -s https://mluk.dev/robots.txt          # Allow: / and the sitemap
curl -sI https://mluk.dev/en | grep -i robots # nothing
```

Previews never get the variable, so they stay `noindex`.
