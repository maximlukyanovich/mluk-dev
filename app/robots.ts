import type { MetadataRoute } from "next";

import { indexingAllowed } from "@/shared/lib/indexing";
import { siteUrl } from "@/shared/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!indexingAllowed()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
