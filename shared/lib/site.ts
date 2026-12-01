/** The production origin: `metadataBase`, the sitemap and robots.txt. */
export const siteUrl = "https://mluk.dev";

/**
 * The site owner's JSON-LD `@id`: the Person on the home page and the author
 * of every post are one entity, in both locales.
 */
export const personId = `${siteUrl}/#person`;

/**
 * The owner's public address — the CV's PDF header and the contact channels.
 * A domain alias that Cloudflare Email Routing forwards to the personal
 * mailbox, which is not published (`docs/deployment.md`, Mail). The PDF
 * header prints it as plain text, no link. A change of the address is a new
 * routing rule first, then this value, then `pnpm cv:pdf` in the same
 * commit — `cv-pdf.test` hashes only `content/cv/`, so a stale PDF stays
 * green.
 */
export const ownerEmail = "hello@mluk.dev";

/** A `mailto:` link to `address`, or `null` while it is a `[placeholder]`. */
export function mailHref(address: string): string | null {
  return /^\[.*\]$/.test(address) ? null : `mailto:${address}`;
}

/**
 * The channels' one order — every list of them follows it: the contact
 * tiles, the home page's strip, How I work's offer, the profile links, the
 * PDF header and `sameAs`. A consumer picks which channels, never their
 * order. Work before personal: email, LinkedIn, GitHub, then the
 * messengers, then Instagram (owner, 2026-12-02).
 */
export const channelOrder = [
  "email",
  "linkedin",
  "github",
  "telegram",
  "whatsapp",
  "instagram",
] as const;

export type ChannelId = (typeof channelOrder)[number];

/** `ids` in `channelOrder`, each once, whatever order they came in. */
export function inChannelOrder<T extends ChannelId>(ids: readonly T[]): T[] {
  return channelOrder.filter((id): id is T =>
    (ids as readonly ChannelId[]).includes(id),
  );
}

/** A way to reach the owner; `href` is `null` until it has an address. */
export type Channel = {
  name: string;
  handle: string;
  href: string | null;
};

/**
 * The owner's channels — one source for the contact page, the home page's
 * contact strip, the Person's `sameAs` and the PDF header. A channel without
 * an address is hidden (owner, 2026-11-23); the email takes its address
 * from `ownerEmail`.
 */
export const channels = {
  email: { name: "Email", handle: ownerEmail, href: mailHref(ownerEmail) },
  telegram: {
    name: "Telegram",
    handle: "@MaximLukyanovich",
    href: "https://t.me/MaximLukyanovich",
  },
  whatsapp: { name: "WhatsApp", handle: "[+000 000 00 00]", href: null },
  linkedin: {
    name: "LinkedIn",
    handle: "in/mlukyanovich",
    href: "https://www.linkedin.com/in/mlukyanovich",
  },
  github: {
    name: "GitHub",
    handle: "@maximlukyanovich",
    href: "https://github.com/maximlukyanovich",
  },
  instagram: {
    name: "Instagram",
    handle: "@m.lukyanovich.94",
    href: "https://www.instagram.com/m.lukyanovich.94/",
  },
} as const satisfies Record<ChannelId, Channel>;

/**
 * The owner's profiles elsewhere — the Person's `sameAs`, in `channelOrder`;
 * a profile without an address is left out.
 */
export const profileLinks: readonly string[] = inChannelOrder([
  "telegram",
  "linkedin",
  "github",
  "instagram",
])
  .map((id) => channels[id].href)
  .filter((href) => href !== null);
