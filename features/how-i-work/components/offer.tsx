import type { ReactNode } from "react";

import type { ChannelId } from "@/shared/lib/site";

import { twoDigits } from "../lib/number";
import type { HowIWorkContent } from "../lib/types";

/** The kinds of site: How-K2's cards, 240px at the least. */
const kindsGrid = "grid-cols-[repeat(auto-fit,minmax(240px,1fr))]";

/*
 * The tiles keep three columns while there are fewer of them: a track is
 * never narrower than a third of the row (two 24px gaps), and `auto-fill`
 * keeps the empty ones, so a short row does not stretch across the panel.
 */
const tilesGrid =
  "grid-cols-[repeat(auto-fill,minmax(max(240px,calc((100%-48px)/3)),1fr))]";

type OfferProps = {
  offer: HowIWorkContent["offer"];
  /**
   * The tiles — the work tiles, the channels of `ids` and "All contacts" —
   * in the grid class it is given.
   */
  tiles: (ids: readonly ChannelId[], className: string) => ReactNode;
};

/**
 * "A similar project" at the end of the page (How-K2): the kinds of site as
 * cards that are not links, then the tiles — the company the work goes
 * through first, the email and the contact page (owner, 2026-12-05).
 */
export function Offer({ offer, tiles }: OfferProps) {
  return (
    <section
      aria-labelledby="offer-title"
      className="mk-glass mt-6 flex flex-col gap-6 rounded-panel p-7"
    >
      <div>
        <h2 id="offer-title" className="font-display text-display-section">
          {offer.title}
        </h2>
        <p className="mt-3.5 max-w-[680px] text-muted">{offer.text}</p>
      </div>
      <ul className={`mk-cards ${kindsGrid}`}>
        {offer.kinds.map((kind, index) => (
          <li
            key={kind.title}
            className="mk-card gap-2 border border-line bg-bg p-4.5"
          >
            <span className="mk-card-meta p-0">
              <span className="mk-card-no">{twoDigits(index + 1)}</span>
            </span>
            <h3 className="mt-1.5 font-display text-display-card">
              {kind.title}
            </h3>
            <p className="m-0 text-meta text-muted">{kind.text}</p>
          </li>
        ))}
      </ul>
      {tiles(offer.channels, tilesGrid)}
    </section>
  );
}
