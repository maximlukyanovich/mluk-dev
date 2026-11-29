type Env = Record<string, string | undefined>;

/**
 * Whether search engines may index the site: only a build with
 * `ALLOW_INDEXING=true`, which Vercel's Production gets at launch (owner,
 * 2026-11-29). robots.txt and the headers in next.config.ts read it at build
 * time, so a change needs a redeploy. Vercel marks previews and per-deployment
 * URLs `noindex` on its own.
 */
export function indexingAllowed(env: Env = process.env): boolean {
  return env.ALLOW_INDEXING === "true";
}

/** The header every path gets while indexing is off (next.config.ts). */
export function robotsHeaders(allowed: boolean) {
  return allowed ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
}
