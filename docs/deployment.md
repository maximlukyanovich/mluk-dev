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
and `README.md` point here. Checked live on 2026-12-01, mail on 2026-12-02,
analytics on 2026-12-03, search-engine verification on 2026-12-05, indexing
on 2026-12-06.

- **Working:** the Vercel project; production from `main` at
  `https://mluk.dev` (a Let's Encrypt certificate, functions in `fra1`);
  `www.mluk.dev` → `mluk.dev`, 308; a preview and a Vercel check on every
  pull request; the zone on Cloudflare, DNS only; mail to `hello@mluk.dev`,
  received only, through Cloudflare Email Routing — any other address on the
  domain is refused (Mail, below); Web Analytics and Speed Insights, both
  collecting from the preview of PR #25 (Analytics, below); the domain
  verified in Google Search Console, Yandex Webmaster and Bing Webmaster
  Tools (Search engines, below); indexing, open since launch on 2026-12-06 —
  robots.txt allows every path and names the sitemap, production sends no
  `X-Robots-Tag`, previews stay `noindex` (Indexing, below); the sitemap
  accepted by Google Search Console and Bing Webmaster Tools, 46 URLs.
- **Not yet:** the sitemap in Yandex Webmaster — its Sitemap files tool was
  read-only on 2026-12-06, refusing new files; Yandex reads the sitemap from
  robots.txt meanwhile. Submit it there once the tool takes files again.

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
  | `ALLOW_INDEXING`               | `true`, 2026-12-06 | never   | Opens robots.txt and drops the `noindex` header (below)                                                                                  |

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

## Analytics

Vercel Web Analytics and Speed Insights, both cookieless, so no consent
banner (owner, 2026-12-03).

- **In the dashboard**: Web Analytics is turned on in the project's
  Analytics tab; a deployment made after that serves its script.
  Speed Insights has no switch on Hobby: its free tier collects once the
  package is deployed, though a deployment's card reads "Not Enabled". Its
  Enable — `vercel project speed-insights enable` too — is the upgrade to
  the paid Speed Insights Plus. The free tier shows the Real Experience
  Score by route; the per-metric panels are marked "Available in Plus".
- **In the code**: `shared/ui/site-analytics.tsx` in the root layout renders
  `<Analytics />` and `<SpeedInsights />` only when `VERCEL=1` — in a Vercel
  build, production and previews alike. `next dev` and a local `next start`
  get neither: the one would load debug scripts from a third-party origin, the
  other has no route to serve them from.
- **Where they load from**: the site's own origin, under a path Vercel sets
  per build — `/_vercel/insights/*` and `/_vercel/speed-insights/*` by the
  packages' default, a hashed `/<16 hex>/script.js` on production (two such
  scripts on `mluk.dev`, 2026-12-03). A check in DevTools looks for
  `script.js` and the `view` and `vitals` requests, not for `/_vercel/`. A
  headless Playwright browser loaded both scripts there but sent no page view,
  so whether data is sent is checked in a real browser.
- **CSP**: both scripts and their reports stay on the site's own origin, which
  `'self'` already allows; `shared/lib/security-headers.test.ts` fails if
  `script-src` or `connect-src` loses it.
- **Previews count too**: the dashboard shows Production by default and
  Preview by its environment filter; both draw on one allowance.
- **Hobby limits**: 50,000 Web Analytics events a month and 10,000 Speed
  Insights events over 30 days; a month of history, no custom events. Past
  its limit Web Analytics stops collecting after a three-day grace period,
  and nothing is billed. Pro is a separate decision (Hobby is
  non-commercial).

## Cloudflare DNS

The zone `mluk.dev` on the Free plan; the registrar points at Cloudflare's two
nameservers.

| Name                  | Type    | Value                                                       | Proxy    |
| --------------------- | ------- | ----------------------------------------------------------- | -------- |
| `@`                   | `A`     | the address Vercel shows                                    | DNS only |
| `www`                 | `CNAME` | the target Vercel shows                                     | DNS only |
| `@`                   | `MX` ×3 | `route1`–`route3.mx.cloudflare.net`                         | DNS only |
| `@`                   | `TXT`   | SPF: `v=spf1 include:_spf.mx.cloudflare.net ~all`           | DNS only |
| `cf2024-1._domainkey` | `TXT`   | DKIM, the key Email Routing shows                           | DNS only |
| `_dmarc`              | `TXT`   | `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s`            | DNS only |
| `@`                   | `TXT`   | `google-site-verification=…`, the code Search Console shows | DNS only |
| `@`                   | `TXT`   | `yandex-verification: …`, the code Yandex Webmaster shows   | DNS only |
| the code Bing shows   | `CNAME` | `verify.bing.com`                                           | DNS only |

- Values come from the Vercel domain page, Email Routing and the search
  consoles, not from memory: Vercel gives projects their own targets, and
  Email Routing writes and locks its own MX, SPF and DKIM records.
- **DNS only** (grey cloud): Vercel is a CDN already, and Cloudflare's proxy
  in front of it breaks Vercel's certificates; mail cannot go through the
  proxy at all. The dashboard's banner asking to proxy the records does not
  apply.
- No CAA record: without one any CA may issue, Let's Encrypt among them,
  which Vercel's certificates come from.

## Mail

`hello@mluk.dev` — the address the site and the CV's PDF publish
(`ownerEmail` in `shared/lib/site.ts`) — receives mail only.

- **Cloudflare Email Routing** (Email → Email Routing → `mluk.dev`) forwards
  it to the owner's personal mailbox, a verified destination address. The
  personal address is never published, here included.
- **One rule, catch-all disabled**: mail to any other address on the domain
  is refused, so a guessed or harvested address gets nowhere.
- **Nothing is sent from the domain**: replies go from the personal mailbox.
  That is why DMARC is `p=reject` from the start — no legitimate mail can
  fail it, and mail forged as `@mluk.dev` is rejected. No `rua`: the reports
  would only list forgeries. Sending from the domain later needs a sender
  with DKIM on `mluk.dev` first (Cloudflare Email Sending sends only to
  verified addresses on the Free plan), with DMARC at `p=none` until its
  mail passes.
- **Changing the address** — after spam, say: a new routing rule first,
  then `ownerEmail` and `pnpm cv:pdf` in one commit, then the old rule
  removed once the deployment is live.
- **Check:** Email Routing → Activity log shows each message forwarded or
  refused; `dig MX mluk.dev @1.1.1.1` and `dig TXT _dmarc.mluk.dev @1.1.1.1`.

## Search engines

The owner's rights to the site are verified by DNS records alone (Cloudflare
DNS, above); the site's code holds no verification tag or file.

| Console               | Property                          | Record                                      |
| --------------------- | --------------------------------- | ------------------------------------------- |
| Google Search Console | Domain property `mluk.dev`        | `TXT` on `@`                                |
| Yandex Webmaster      | `https://mluk.dev`                | `TXT` on `@`                                |
| Bing Webmaster Tools  | `https://mluk.dev`, added by hand | `CNAME` `<code>.mluk.dev → verify.bing.com` |

- **The records stay** after verification: each console checks them again
  and drops the rights when one is gone. Google's and Yandex's codes are
  TXT records of their own, beside SPF, never inside it.
- **Among DNS records, Bing takes only a `CNAME`**, no TXT; Cloudflare
  proxies a new CNAME by default, and a proxied one answers with
  Cloudflare's addresses instead of `verify.bing.com`, so it is set to DNS
  only. Not imported from Search Console: that keeps the rights on Bing's
  access to the Google account.
- **Google's provider choice is "any"**, not Cloudflare: the latter writes
  the same TXT record through access to the Cloudflare account.
- `www` is not a property of its own: Google's domain property covers it,
  and in Yandex and Bing it only redirects to the apex.
- **The sitemap** `https://mluk.dev/sitemap.xml` is submitted in Google Search
  Console and Bing Webmaster Tools from launch (below), in Yandex Webmaster
  once its Sitemap files tool takes new files again (Status, above);
  robots.txt names it too, which is how Yandex finds it meanwhile.
- **Check:** `dig TXT mluk.dev @1.1.1.1` lists the two codes beside SPF;
  `dig CNAME <code>.mluk.dev @1.1.1.1` answers `verify.bing.com`.

## Indexing before launch

Without `ALLOW_INDEXING=true` — every build but Production since launch on
2026-12-06 — search engines are kept out: robots.txt disallows every path and
names no sitemap, and every response carries `X-Robots-Tag: noindex, nofollow`
(`shared/lib/indexing.ts`). Both are read at build time.

**Launch** (done on 2026-12-06; the same steps close the site again with the
variable removed): Vercel → Settings → Environment Variables → `ALLOW_INDEXING` =
`true` for Production, then Deployments → the current production → Redeploy.
Check:

```bash
curl -s https://mluk.dev/robots.txt          # Allow: / and the sitemap
curl -sI https://mluk.dev/en | grep -i robots # nothing
```

The check is not skipped: at launch the first redeploy still served the closed
robots.txt and the header ten minutes on; a second one opened the site.

Then submit `https://mluk.dev/sitemap.xml` in each console: Search Console →
Sitemaps, Yandex Webmaster → Indexing → Sitemap files, Bing Webmaster Tools →
Sitemaps.

Previews never get the variable, so they stay `noindex`.
