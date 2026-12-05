import type { Dictionary } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";
import { personId, siteUrl } from "@/shared/lib/site";

/**
 * The How I work page as a schema.org WebPage about the site's Person — by
 * the same `@id` as the home page, the CV and the contact page. No Service
 * or Offer: development work is ordered through the employer, and the page
 * names no terms of it (owner, 2026-12-05).
 */
export function howIWorkJsonLd(
  locale: Locale,
  copy: Pick<Dictionary["howIWork"], "title" | "description">,
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: siteUrl + localePath(locale, "/how-i-work"),
    inLanguage: locale,
    name: copy.title,
    description: copy.description,
    about: { "@id": personId },
  };
}
