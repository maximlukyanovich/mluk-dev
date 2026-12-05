import Image from "next/image";
import Link from "next/link";

import { cardPicture } from "../lib/cover";
import type { PostLink } from "../lib/post-link";

type PostMiniProps = {
  link: PostLink;
  /** The dictionary's `article.readingTime`: "{n} min". */
  readingTime: string;
};

/**
 * A post on a line of its own under a sentence — the kit's Mini, a post's
 * (`.mk-mini-post`): its picture (`cardPicture`), the title, and the date
 * with the reading time, or the section it leads to. One link; its
 * accessible name is all its text — the title, then the date and reading
 * time, or the section.
 */
export async function PostMini({ link, readingTime }: PostMiniProps) {
  const { post, href, heading } = link;
  return (
    <Link className="mk-mini mk-mini-post" href={href}>
      <span className="mk-mini-media" aria-hidden="true">
        <Image src={await cardPicture(post)} alt="" width={56} height={36} />
      </span>
      <span className="min-w-0">
        <span className="mk-mini-title">{post.title}</span>
        <span className="mk-mini-meta">
          {heading ? (
            heading.text
          ) : (
            <>
              <time dateTime={post.date}>{post.date}</time> ·{" "}
              {readingTime.replace("{n}", String(post.readingTime))}
            </>
          )}
        </span>
      </span>
    </Link>
  );
}
