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

/**
 * A tile before the channels: where development work is ordered — through
 * the company the owner works for (owner, 2026-12-05).
 */
export type WorkSource = {
  /** The company's id in `content/credits.json`: its name and logo. */
  company: string;
  href: string;
  /** The sentence in the handle's line. */
  text: string;
  purpose: string;
  action: string;
  preferred?: boolean;
};

/** The contact page's content in one locale. */
export type ContactContent = {
  /** The owner's IANA time zone — the status row's offset and local time. */
  timeZone: string;
  /** How soon a reply comes: "within {replies}". */
  replies: string;
  /** The tiles before the channels, in the file's order. */
  work: WorkSource[];
  /**
   * The tiles by channel id. Their order is `channelOrder`
   * (`shared/lib/site.ts`), not the file's.
   */
  channels: Record<string, ChannelSource>;
  /**
   * How I work's last tile, a link to the contact page. `handle` holds
   * `{replies}` once; in Russian that value is in the genitive ("2 дней"),
   * as "в течение {replies}" needs.
   */
  all: { purpose: string; title: string; handle: string; action: string };
};

/**
 * The sign before a tile's name: a channel's glyph, a company's logo, or the
 * contacts sign of the tile that leads to the contact page.
 */
export type TileSign =
  | { kind: "channel"; id: ChannelId }
  | { kind: "logo"; src: string }
  | { kind: "contacts" };

/**
 * A tile ready to render, whatever it leads to: a channel, a company or the
 * contact page. `href` decides the link — `mailto:`, a page of this site
 * (`/…`) or another site.
 */
export type Tile = {
  /** Unique among the tiles of one list. */
  key: string;
  /** Its 1-based position among the tiles shown — the tile's "01". */
  number: number;
  sign: TileSign;
  name: string;
  handle: string;
  href: string;
  purpose: string;
  action: string;
  preferred: boolean;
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
