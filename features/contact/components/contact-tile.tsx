import Image from "next/image";
import Link from "next/link";

import { ExternalLink, NewTabMark } from "@/shared/ui/external-link";
import { ChannelGlyph, ContactsGlyph } from "@/shared/ui/link-icon";

import type { Tile, TileSign } from "../lib/types";

const number = (n: number) => String(n).padStart(2, "0");

/** The sign before the name: a channel's glyph, a company's logo (kit, `.mk-tile-logo`), the contacts sign. */
function Sign({ sign }: { sign: TileSign }) {
  switch (sign.kind) {
    case "channel":
      return <ChannelGlyph id={sign.id} />;
    case "logo":
      return (
        <Image
          className="mk-tile-logo"
          src={sign.src}
          alt=""
          width={24}
          height={24}
        />
      );
    case "contacts":
      return <ContactsGlyph />;
  }
}

/**
 * A tile as the kit's Card (canvas, Contact-C and M-Contact): the number
 * and purpose, the sign and name, the handle and the action — the
 * preferred tile's purpose in a lime badge. The name sits in a span of its
 * own: the kit keeps the phone tile's action on its baseline. The whole tile
 * is one link: another site opens a new tab, `mailto:` and a page of this
 * site do not. A company's tile carries its logo and a sentence in the
 * handle's line (owner, 2026-12-05). The kit's Contact: `.mk-tile`,
 * `.mk-tile-badge`, `.mk-tile-logo`; on a phone the action sits beside the
 * name.
 */
export function ContactTile({ tile, newTab }: { tile: Tile; newTab: string }) {
  const mail = tile.href.startsWith("mailto:");
  const onSite = tile.href.startsWith("/");
  const body = (
    <>
      <span className="mk-card-meta">
        <span className="mk-card-no">{number(tile.number)}</span>
        <span className={tile.preferred ? "mk-tile-badge" : undefined}>
          {tile.purpose}
        </span>
      </span>
      <span className="mk-card-title">
        <Sign sign={tile.sign} />
        <span>{tile.name}</span>
      </span>
      <span className="mk-tile-handle">{tile.handle}</span>
      <span className="mk-tile-action">
        {tile.action}
        {!mail && !onSite && <NewTabMark label={newTab} />}
      </span>
    </>
  );
  const className = "mk-card mk-glass mk-tile h-full";

  if (mail) {
    return (
      <a className={className} href={tile.href}>
        {body}
      </a>
    );
  }
  if (onSite) {
    return (
      <Link className={className} href={tile.href}>
        {body}
      </Link>
    );
  }
  return (
    <ExternalLink className={className} href={tile.href}>
      {body}
    </ExternalLink>
  );
}
