import { ExternalLink, NewTabMark } from "@/shared/ui/external-link";
import { ChannelGlyph } from "@/shared/ui/link-icon";

import type { VisibleChannel } from "../lib/types";

const number = (n: number) => String(n).padStart(2, "0");

/**
 * A channel as the kit's Card (canvas, Contact-C and M-Contact): the number
 * and purpose, the channel's sign and name, its handle and the action — the
 * preferred channel's purpose in a lime badge. The name sits in a span of
 * its own: the kit keeps the phone tile's action on its baseline. The whole tile is one link; a
 * web address opens a new tab, `mailto:` does not. The kit's Contact:
 * `.mk-tile`, `.mk-tile-badge`; on a phone the action sits beside the name.
 */
export function ChannelTile({
  channel,
  newTab,
}: {
  channel: VisibleChannel;
  newTab: string;
}) {
  const mail = channel.href.startsWith("mailto:");
  const body = (
    <>
      <span className="mk-card-meta">
        <span className="mk-card-no">{number(channel.number)}</span>
        <span className={channel.preferred ? "mk-tile-badge" : undefined}>
          {channel.purpose}
        </span>
      </span>
      <span className="mk-card-title">
        <ChannelGlyph id={channel.id} />
        <span>{channel.name}</span>
      </span>
      <span className="mk-tile-handle">{channel.handle}</span>
      <span className="mk-tile-action">
        {channel.action}
        {!mail && <NewTabMark label={newTab} />}
      </span>
    </>
  );
  const className = "mk-card mk-glass mk-tile h-full";

  return mail ? (
    <a className={className} href={channel.href}>
      {body}
    </a>
  ) : (
    <ExternalLink className={className} href={channel.href}>
      {body}
    </ExternalLink>
  );
}
