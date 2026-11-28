import Image from "next/image";

import { cn } from "@/shared/lib/cn";

import { ExternalLink } from "./external-link";

type FeatProps = {
  name: string;
  /** Their page on another site; null shows the name as text. */
  href: string | null;
  /** A square image under `public/`, shown as a 20px circle; null, none. */
  image: string | null;
  /** Words before the name ("feat." on a project card); none for a company. */
  prefix?: string;
  /** `site.newTab`, for the link's screen-reader note. */
  newTab: string;
  /** Flush with the text above, outside a card (`.mk-feat-flush`). */
  flush?: boolean;
  className?: string;
};

/**
 * The kit's Feat: a co-author on a project card, a company under a role in
 * the CV — a name with an optional round picture, a link when there is a
 * page. The picture's `alt` is empty: the name beside it says who.
 */
export function Feat({
  name,
  href,
  image,
  prefix,
  newTab,
  flush = false,
  className,
}: FeatProps) {
  const who = (
    <>
      {image && (
        <Image
          className="mk-avatar"
          src={image}
          alt=""
          width={20}
          height={20}
        />
      )}
      {name}
    </>
  );
  return (
    <span className={cn("mk-feat", flush && "mk-feat-flush", className)}>
      {prefix && <>{prefix} </>}
      {href ? (
        <ExternalLink href={href} newTab={newTab}>
          {who}
        </ExternalLink>
      ) : (
        <span className="mk-feat-name">{who}</span>
      )}
    </span>
  );
}
