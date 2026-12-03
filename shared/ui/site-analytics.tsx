import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Vercel Web Analytics and Speed Insights, cookieless (owner, 2026-12-03).
 * Rendered only in a Vercel build — production and previews. There both load
 * their scripts from `/_vercel/*` on the site's own origin and report there,
 * so the CSP's `'self'` covers them; elsewhere `next dev` would load debug
 * scripts from a third-party origin the CSP refuses, and a local `next start`
 * has no `/_vercel/*` routes at all.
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
