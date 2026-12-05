import type { MDXComponents, MDXContent } from "mdx/types";
import type { ComponentProps } from "react";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import type { Locale } from "@/shared/i18n/locales";
import { ExternalLink } from "@/shared/ui/external-link";

import { postLink } from "../lib/post-link";
import { codeFigure } from "./code-block";
import { PostBadge } from "./post-badge";
import { mediaComponents } from "./post-media";
import { PostMini } from "./post-mini";

/** `<Post>` and `<PostCard>`: a post of the locale, at its top or a section. */
type PostRef = { slug: string; section?: string };

/**
 * What a post's elements render as. Handed to the MDX content as a prop, so
 * the root mdx-components.tsx stays empty and never imports a feature; a
 * route hands the same set to another section's MDX. `slots` are the
 * elements another section draws — `<Project slug>`, a project named in a
 * sentence — which the route fills, as How I work's are. A post named in
 * the text is the blog's own: `<Post slug section?>` in a sentence, its
 * badge; `<PostCard slug section?>` on a line of its own, its Mini.
 */
export function mdxComponents(
  locale: Locale,
  dictionary: Dictionary,
  slots: MDXComponents = {},
): MDXComponents {
  return {
    ...slots,
    ...mediaComponents(dictionary.media, dictionary.site.newTab),
    Post: ({ slug, section }: PostRef) => {
      const { post, href } = postLink(locale, slug, section);
      return <PostBadge post={post} href={href} />;
    },
    PostCard: ({ slug, section }: PostRef) => (
      <PostMini
        link={postLink(locale, slug, section)}
        readingTime={dictionary.article.readingTime}
      />
    ),
    figure: codeFigure(locale, dictionary.code),
    // A table of contents moves focus to the section it jumps to.
    h2: (props: ComponentProps<"h2">) => <h2 {...props} tabIndex={-1} />,
    // A link to another site opens a new tab and says so; a path on this
    // site, an anchor and `mailto:` stay plain.
    a: ({ href, ...props }: ComponentProps<"a">) =>
      href && /^https?:\/\//.test(href) ? (
        <ExternalLink {...props} href={href} newTab={dictionary.site.newTab} />
      ) : (
        <a {...props} href={href} />
      ),
  };
}

type PostBodyProps = {
  slug: string;
  locale: Locale;
  dictionary: Dictionary;
  /** Elements of another section, filled by the route (`mdxComponents`). */
  slots?: MDXComponents;
};

/** The post's MDX, compiled at build time by @next/mdx (features/blog/mdx). */
export async function PostBody({
  slug,
  locale,
  dictionary,
  slots,
}: PostBodyProps) {
  const { default: Content }: { default: MDXContent } = await import(
    `@/content/posts/${slug}/${locale}.mdx`
  );
  return <Content components={mdxComponents(locale, dictionary, slots)} />;
}
