import Link from "next/link";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";
import { FeedGlyph, GlyphLabel } from "@/shared/ui/link-icon";

import { cardPicture } from "../lib/cover";
import { getPosts } from "../lib/posts";
import { PostList } from "./post-list";

/** Rows the home page shows (canvas, Main and M-Home). */
const recentCount = 4;

type RecentPostsProps = {
  locale: Locale;
  dictionary: Dictionary;
};

/**
 * Writing on the home page (canvas, Main and M-Home; rows by Home-Blog-LF):
 * the section title with the feed and "All posts →", then the newest posts,
 * each with its picture, the top one larger with its excerpt. A locale with
 * no posts has no section.
 */
export async function RecentPosts({ locale, dictionary }: RecentPostsProps) {
  const posts = getPosts(locale).slice(0, recentCount);
  if (!posts.length) return null;
  const words = dictionary.writing;
  const pictures = await Promise.all(posts.map((post) => cardPicture(post)));

  return (
    <section className="pt-9 sm:pt-14" aria-labelledby="writing-h">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-display-section" id="writing-h">
          {words.title}
        </h2>
        <span className="flex flex-wrap gap-x-5 gap-y-2">
          <a
            className="mk-link"
            href={localePath(locale, "/feed.xml")}
            type="application/rss+xml"
          >
            <GlyphLabel glyph={<FeedGlyph />}>
              {dictionary.site.footer.rss}
            </GlyphLabel>
          </a>
          <Link className="mk-link" href={localePath(locale, "/writing")}>
            {words.allPosts} <span aria-hidden="true">→</span>
          </Link>
        </span>
      </div>
      <PostList
        rows={posts.map((post, index) => ({ post, picture: pictures[index] }))}
        locale={locale}
        copy={dictionary.article}
        lead
      />
    </section>
  );
}
