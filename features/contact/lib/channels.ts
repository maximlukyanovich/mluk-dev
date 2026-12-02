import type { Locale } from "@/shared/i18n/locales";
import {
  channelOrder,
  channels,
  type Channel,
  type ChannelId,
} from "@/shared/lib/site";

import { getContact } from "./content";
import type { ChannelSource, VisibleChannel } from "./types";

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
