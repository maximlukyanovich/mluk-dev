import { localePath, type Locale } from "@/shared/i18n/locales";
import {
  channels,
  personId,
  profileLinks,
  siteUrl,
  type Channel,
  type ChannelId,
} from "@/shared/lib/site";

// Widened: a channel's `href` is the literal `null` while it has no address.
const known: Readonly<Record<ChannelId, Channel>> = channels;

/** The owner's address for JSON-LD: none while the email has no link. */
const ownerAddress = known.email.href?.replace(/^mailto:/, "") ?? null;

/**
 * The contact page as a schema.org ContactPage about the site's Person — by
 * the same `@id` as the home page and the CV, with the profiles elsewhere,
 * and the email once there is a real address. The name and job title stay
 * with the full Person on the home page and the CV.
 */
export function contactPageJsonLd(
  locale: Locale,
  email: string | null = ownerAddress,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: siteUrl + localePath(locale, "/contact"),
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      "@id": personId,
      sameAs: profileLinks,
      ...(email && { email }),
    },
  };
}
