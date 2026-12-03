import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Vercel Web Analytics and Speed Insights, cookieless (owner, 2026-12-03).
 * Rendered only in a Vercel build — production and previews. There both load
 * their scripts from the site's own origin, under a path Vercel sets per
 * build (`/_vercel/*` by default, a hashed one on production), and report
 * there, so the CSP's `'self'` covers them; elsewhere `next dev` would load
 * debug scripts from a third-party origin the CSP refuses, and a local
 * `next start` has no route to serve them from.
 */
export function SiteAnalytics() {
  if (process.env.VERCEL !== "1") return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
