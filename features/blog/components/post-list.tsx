import Link from "next/link";
import type { CSSProperties } from "react";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";
import { cn } from "@/shared/lib/cn";
import { FadeImage } from "@/shared/ui/fade-image";
import { ogSize } from "@/shared/ui/og-cover";

import type { CardPicture } from "../lib/cover";
import type { Post } from "../lib/types";

/** A row of the list: the post and the picture it shows (`cardPicture`). */
export type PostRow = { post: Post; picture: CardPicture };

type PostListProps = {
  rows: readonly PostRow[];
  locale: Locale;
  copy: Dictionary["article"];
  /** The home page's top post: a larger picture and its excerpt (kit PostList). */
  lead?: boolean;
  className?: string;
};

/**
 * The kit's PostList (canvas, Home-Blog-LF and Home-Blog-HB): one glass
 * panel, a row per post — its picture, the title with its date at the
 * right (owner, 2026-12-03, in place of the kit's date under the picture;
 * web.css), its tags (spans: the row is the link) and the read time. A row
 * that has the room is one line, the date at its end; a narrower one puts
 * the tags under the title; on a phone the date and read time stand in one
 * line under the title, the tags under the picture (canvas, question 5). With
 * `lead` the top row is larger and shows the excerpt. The picture is
 * decorative: the row is one link named by its title. The rows rise in the
 * kit's stagger (`.mk-reveal`), so a list that comes with a new page or tag
 * rises again.
 */
export function PostList({
  rows,
  locale,
  copy,
  lead = false,
  className,
}: PostListProps) {
  if (!rows.length) return null;
  return (
    <ol className={cn("mk-postlist mk-glass mk-reveal is-a", className)}>
      {rows.map(({ post, picture }, index) => {
        const isLead = lead && index === 0;
        return (
          // The stagger index is per row: no utility can carry it.
          <li key={post.slug} style={{ "--i": index } as CSSProperties}>
            <Link
              className={isLead ? "mk-post mk-post-lead" : "mk-post"}
              href={localePath(locale, `/writing/${post.slug}`)}
            >
              <span className="mk-post-pic">
                <span className="mk-post-thumb">
                  <FadeImage
                    src={picture}
                    alt=""
                    width={ogSize.width}
                    height={ogSize.height}
                    sizes={
                      isLead
                        ? "(max-width: 640px) 100vw, 240px"
                        : "(max-width: 640px) 96px, 120px"
                    }
                    loading="lazy"
                  />
                </span>
              </span>
              <span className="mk-post-body">
                <span className="mk-post-head">
                  <span className="mk-post-title">{post.title}</span>
                  <time className="mk-post-date" dateTime={post.date}>
                    {post.date}
                  </time>
                </span>
                {isLead && post.excerpt && (
                  <span className="mk-post-excerpt">{post.excerpt}</span>
                )}
                <span className="mk-post-meta">
                  {post.tags.length > 0 && (
                    <span className="mk-tags">
                      {post.tags.map((tag) => (
                        <span key={tag} className="mk-tag">
                          <span className="mk-hash">#</span>
                          {tag}
                        </span>
                      ))}
                    </span>
                  )}
                  <span className="mk-post-read">
                    {copy.readingTime.replace("{n}", String(post.readingTime))}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
