import { localePath, type Locale } from "@/shared/i18n/locales";
import { credit, credits, type Credits } from "@/shared/lib/credits";
import {
  channelOrder,
  channels,
  type Channel,
  type ChannelId,
} from "@/shared/lib/site";

import { getContact } from "./content";
import type { ChannelSource, Tile, VisibleChannel, WorkSource } from "./types";

/** Throws on an id with no channel, so the build fails instead of hiding it. */
function assertChannel(id: string): asserts id is ChannelId {
  if (!Object.hasOwn(channels, id)) {
    throw new Error(
      `Unknown contact channel "${id}"; expected one of ${channelOrder.join(", ")}`,
    );
  }
}

/**
 * Joins the content's tiles with the channels' addresses, in `channelOrder`
 * whatever order the file has (owner, 2026-11-29). A channel without an
 * address is left out (owner, 2026-11-23), and the tiles are numbered among
 * those shown. An id with no channel throws, so the build fails instead of
 * showing an empty tile.
 */
export function joinChannels(
  source: Readonly<Record<string, ChannelSource>>,
  known: Readonly<Record<ChannelId, Channel>>,
): VisibleChannel[] {
  Object.keys(source).forEach(assertChannel);
  const shown: VisibleChannel[] = [];
  for (const id of channelOrder) {
    if (!Object.hasOwn(source, id)) continue;
    const { name, handle, href } = known[id];
    if (href === null) continue;
    const { purpose, action, preferred = false } = source[id];
    shown.push({
      id,
      number: shown.length + 1,
      name,
      handle,
      href,
      purpose,
      action,
      preferred,
    });
  }
  return shown;
}

/**
 * The tiles another page shows: those of `ids` — a set, their order is
 * `visible`'s, which is `channelOrder` — that the contact page shows; a
 * channel without an address stays hidden. Numbered again among them. An id
 * with no channel throws, so the build fails.
 */
export function pickChannels(
  visible: readonly VisibleChannel[],
  ids: readonly string[],
): VisibleChannel[] {
  ids.forEach(assertChannel);
  return visible
    .filter((channel) => ids.includes(channel.id))
    .map((channel, index) => ({ ...channel, number: index + 1 }));
}

/** The channel tiles of `locale` that have an address. */
export function visibleChannels(locale: Locale): VisibleChannel[] {
  return joinChannels(getContact(locale).channels, channels);
}

type Unnumbered = Omit<Tile, "number">;

/**
 * The work tiles: each company's name and logo from `content/credits.json`.
 * An unknown company, or one without a logo, throws — the tile shows the
 * logo in its sign's place (owner, 2026-12-05).
 */
export function workTiles(
  work: readonly WorkSource[],
  locale: Locale,
  directory: Credits = credits,
): Unnumbered[] {
  return work.map(({ company, href, text, purpose, action, preferred }) => {
    const { name, image } = credit("companies", company, locale, directory);
    if (image === null) {
      throw new Error(`The work tile of "${company}" needs its logo`);
    }
    return {
      key: `work-${company}`,
      sign: { kind: "logo", src: image },
      name,
      handle: text,
      href,
      purpose,
      action,
      preferred: preferred ?? false,
    };
  });
}

function channelTile(channel: VisibleChannel): Unnumbered {
  const { id, name, handle, href, purpose, action, preferred } = channel;
  return {
    key: id,
    sign: { kind: "channel", id },
    name,
    handle,
    href,
    purpose,
    action,
    preferred,
  };
}

const numbered = (tiles: Unnumbered[]): Tile[] =>
  tiles.map((tile, index) => ({ ...tile, number: index + 1 }));

/**
 * The contact page's tiles: the work tiles first, then every channel with an
 * address (owner, 2026-12-05), numbered among them.
 */
export function contactTiles(locale: Locale): Tile[] {
  return numbered([
    ...workTiles(getContact(locale).work, locale),
    ...visibleChannels(locale).map(channelTile),
  ]);
}

/**
 * How I work's tiles: the work tiles, the channels of `ids` the contact page
 * shows, and a tile that leads to the contact page with the reply time.
 */
export function offerTiles(locale: Locale, ids: readonly string[]): Tile[] {
  const { work, all, replies } = getContact(locale);
  return numbered([
    ...workTiles(work, locale),
    ...pickChannels(visibleChannels(locale), ids).map(channelTile),
    {
      key: "all",
      sign: { kind: "contacts" },
      name: all.title,
      handle: all.handle.replace("{replies}", replies),
      href: localePath(locale, "/contact"),
      purpose: all.purpose,
      action: all.action,
      preferred: false,
    },
  ]);
}
