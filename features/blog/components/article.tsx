import type { MDXComponents } from "mdx/types";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";
import { siteUrl } from "@/shared/lib/site";
import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { PrevNext } from "@/shared/ui/prev-next";
import { ShareMenu } from "@/shared/ui/share-menu";

import { markdownPath } from "../lib/post-markdown";
import { getPosts, postLocales } from "../lib/posts";
import type { Post } from "../lib/types";
import { AuthorBox, type Author } from "./author-box";
import { PostBody } from "./post-body";
import { PostMeta } from "./post-meta";
import { PostTags } from "./post-tags";
import { TocBar } from "./toc-bar";
import { TocSide } from "./toc-side";

/** Fewer sections than this get no table of contents (kit Toc). */
const tocFrom = 3;

type ArticleProps = {
  post: Post;
  locale: Locale;
  dictionary: Dictionary;
  /** From the CV; the article links to it. */
  author: Omit<Author, "href">;
  /** The text's elements another section draws (`PostBody`). */
  slots?: MDXComponents;
};

/**
 * A post page, both chosen layouts in one markup and switched by CSS at
 * 1280px (`wide`): Article-W puts the table of contents and the tags in a
 * sticky 300px column beside the 740px text, 72px apart, with the title
 * above the text; Article-B keeps one 740px column with the contents as a
 * sticky bar and the tags after the text.
 */
export async function Article({
  post,
  locale,
  dictionary,
  author,
  slots,
}: ArticleProps) {
  const copy = dictionary.article;
  const writing = localePath(locale, "/writing");
  const withHref = { ...author, href: localePath(locale, "/cv") };

  // Newest first: the older post is the previous one. A page outside the
  // list (the reference post under `next dev`) has no neighbours.
  const posts = getPosts(locale);
  const index = posts.findIndex(({ slug }) => slug === post.slug);
  const previous: Post | undefined = index < 0 ? undefined : posts[index + 1];
  const next: Post | undefined = index > 0 ? posts[index - 1] : undefined;

  const neighbour = ({ slug, title }: Post) => ({
    href: localePath(locale, `/writing/${slug}`),
    title,
  });

  const translations = postLocales(post.slug)
    .filter((other) => other !== locale)
    .map((other) => ({
      locale: other,
      name: dictionary.locales[other].name,
      href: localePath(other, `/writing/${post.slug}`),
    }));
  const toc = post.headings.length >= tocFrom ? post.headings : undefined;

  return (
    <>
      <article className="mx-auto max-w-(--measure) wide:grid wide:max-w-none wide:grid-cols-[300px_minmax(0,var(--measure))] wide:justify-center wide:gap-x-18">
        <header className="pt-14 wide:col-start-2">
          {/* Share at the row's right (pages canvas 6 · Б): the row keeps
              the crumbs' height above a phone, where "← Writing" is as tall
              as the pill. */}
          <div className="flex min-h-9 items-center justify-between gap-4 sm:-my-2">
            <Breadcrumbs
              label={copy.breadcrumbs}
              trail={[
                { name: copy.home, href: localePath(locale, "/") },
                { name: dictionary.site.nav.writing, href: writing },
              ]}
              current={post.title}
            />
            <ShareMenu
              url={siteUrl + localePath(locale, `/writing/${post.slug}`)}
              title={post.title}
              copy={dictionary.share}
              newTab={dictionary.site.newTab}
              markdown={{
                href: markdownPath(locale, post.slug),
                file: `${post.slug}.md`,
              }}
            />
          </div>
          <h1 className="mt-4.5 max-w-[980px] font-display text-display-title text-balance">
            {post.title}
          </h1>
          <p className="mt-4.5 max-w-[720px] text-lead text-muted">
            {post.description}
          </p>
          <div className="mt-6.5">
            <PostMeta
              post={post}
              author={withHref}
              translations={translations}
              copy={copy}
            />
          </div>
        </header>

        <aside className="sticky top-[calc(--spacing(6)+var(--header-offset,0px))] mt-10 hidden flex-col gap-3 self-start transition-[top] duration-(--duration-base) ease-[ease] wide:col-start-1 wide:row-start-2 wide:flex">
          {toc && <TocSide headings={toc} title={copy.onThisPage} />}
          <PostTags tags={post.tags} locale={locale} label={copy.tags} />
        </aside>

        {toc && (
          <TocBar
            headings={toc}
            title={copy.onThisPage}
            className="mt-7 wide:hidden"
          />
        )}

        <div className="mt-9 wide:col-start-2 wide:row-start-2 wide:mt-10">
          {/* The text starts at once: the generated cover is the Open Graph
              picture only, and a picture before the first paragraph is a
              Figure in the MDX (owner, 2026-12-02). */}
          <div className="mk-prose mk-prose-numbered">
            <PostBody
              slug={post.slug}
              locale={locale}
              dictionary={dictionary}
              slots={slots}
            />
          </div>
          <PostTags
            tags={post.tags}
            locale={locale}
            label={copy.tags}
            className="mt-9 wide:hidden"
          />
          {/* In a prose box, as the kit shows it: links in peri. The box is
              the prose's first child, whose margin the kit resets, so the
              author box's 48px sits on the wrapper. */}
          <div className="mk-prose mt-12">
            <AuthorBox
              author={withHref}
              feed={localePath(locale, "/feed.xml")}
              copy={copy}
            />
          </div>
        </div>
      </article>
      <PrevNext
        label={copy.morePosts}
        previous={previous && neighbour(previous)}
        next={next && neighbour(next)}
        previousLabel={copy.previous}
        nextLabel={copy.next}
      />
    </>
  );
}
