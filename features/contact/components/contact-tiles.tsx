import { cn } from "@/shared/lib/cn";

import type { Tile } from "../lib/types";
import { ContactTile } from "./contact-tile";

type ContactTilesProps = {
  tiles: readonly Tile[];
  /** The list's `aria-label`. */
  label: string;
  newTab: string;
  className?: string;
};

/**
 * The tiles in the kit's card grid — the contact page's and How I work's
 * (`contactTiles`, `offerTiles`): it draws the list it is given.
 */
export function ContactTiles({
  tiles,
  label,
  newTab,
  className,
}: ContactTilesProps) {
  return (
    <ul className={cn("mk-cards mk-tiles", className)} aria-label={label}>
      {tiles.map((tile) => (
        <li key={tile.key}>
          <ContactTile tile={tile} newTab={newTab} />
        </li>
      ))}
    </ul>
  );
}
