import type { ChannelId } from "@/shared/lib/site";

/** One tile of `content/contact/<locale>.json`: what a channel is for. */
export type ChannelSource = {
  /** The tile's meta line: "Personal contacts". */
  purpose: string;
  /** The tile's last line: "Open", "Write". */
  action: string;
  /**
   * The channel the owner prefers: its purpose shows as the kit's lime
   * badge (owner, 2026-12-02). One at most, the same in every locale.
   */
  preferred?: boolean;
};

/** The contact page's content in one locale. */
export type ContactContent = {
  /** The owner's IANA time zone — the status row's offset and local time. */
  timeZone: string;
  /** How soon a reply comes: "within {replies}". */
  replies: string;
  /**
   * The tiles by channel id. Their order is `channelOrder`
   * (`shared/lib/site.ts`), not the file's.
   */
  channels: Record<string, ChannelSource>;
};

/** A channel tile ready to render: the content joined with its address. */
export type VisibleChannel = {
  id: ChannelId;
  /** Its 1-based position among the tiles shown — the tile's "01". */
  number: number;
  name: string;
  handle: string;
  href: string;
  purpose: string;
  action: string;
  preferred: boolean;
};
