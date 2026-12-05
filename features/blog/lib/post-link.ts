import { localePath, type Locale } from "@/shared/i18n/locales";

import { getPost } from "./posts";
import type { Heading, Post } from "./types";

/** Where `<Post slug section>` and `<PostCard slug section>` lead. */
export type PostLink = {
  post: Post;
  /** The post's path in the locale, with `#section` when one is named. */
  href: string;
  /** The section named, one of the post's h2s. */
  heading?: Heading;
};

/**
 * A post named in another post or a case, in the locale of the page that
 * names it. An unknown post, one the locale lacks, or a section that is
 * none of the post's h2s throws: the build fails instead of a link that
 * leads nowhere.
 */
export function postLink(
  locale: Locale,
  slug: string,
  section?: string,
): PostLink {
  const post = getPost(locale, slug);
  if (!post) {
    throw new Error(`<Post slug="${slug}">: no such post in ${locale}`);
  }
  const path = localePath(locale, `/writing/${post.slug}`);
  if (section === undefined) return { post, href: path };

  const heading = post.headings.find(({ id }) => id === section);
  if (!heading) {
    const ids = post.headings.map(({ id }) => id).join(", ");
    throw new Error(
      `<Post slug="${slug}" section="${section}">: no such section in ${locale}; its sections: ${ids}`,
    );
  }
  return { post, href: `${path}#${heading.id}`, heading };
}
