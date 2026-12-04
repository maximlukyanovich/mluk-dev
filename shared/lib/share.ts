/** The networks a page is shared to from its Share menu, in its order. */
export const shareNetworks = ["telegram", "linkedin", "x"] as const;

export type ShareNetwork = (typeof shareNetworks)[number];

/** A network's share dialog for `url`, its text prefilled where it takes one. */
export type ShareTarget = { network: ShareNetwork; name: string; href: string };

/**
 * Each network's share dialog for a page (kit Share): Telegram's share link
 * (core.telegram.org/widgets/share), LinkedIn's share-offsite — it reads the
 * title from the page's Open Graph tags and takes no text — and X's web
 * intent (docs.x.com, Web Intent). `url` is the page's canonical address.
 */
export function shareTargets(url: string, title: string): ShareTarget[] {
  const query = (params: Record<string, string>) =>
    new URLSearchParams(params).toString();
  return [
    {
      network: "telegram",
      name: "Telegram",
      href: `https://t.me/share/url?${query({ url, text: title })}`,
    },
    {
      network: "linkedin",
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?${query({ url })}`,
    },
    {
      network: "x",
      name: "X",
      href: `https://x.com/intent/tweet?${query({ text: title, url })}`,
    },
  ];
}
