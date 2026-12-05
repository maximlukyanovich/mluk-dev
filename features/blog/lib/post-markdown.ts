import { readFileSync } from "node:fs";
import path from "node:path";

import type { StaticImageData } from "next/image";

import { localePath, type Locale } from "@/shared/i18n/locales";
import { siteUrl } from "@/shared/lib/site";

import { toMarkdown, type ExportContext } from "./markdown-export";
import { postLink } from "./post-link";
import { getPost, postsDir } from "./posts";

/** A post's Markdown copy, `/<lang>/writing/<slug>/index.md`. */
export function markdownPath(locale: Locale, slug: string): string {
  return localePath(locale, `/writing/${slug}/index.md`);
}

type Picture = { default: StaticImageData };

/**
 * The URL a picture beside a post is served at, imported as the page imports
 * it. Each template needs one file under `content/posts/` to match or the
 * build fails: `_elements` holds a `.webp` and a `.png`.
 */
async function pictureUrl(slug: string, file: string): Promise<string> {
  const name = path.posix.basename(file);
  const [, stem, extension] = name.match(/^(.+)\.(webp|png)$/) ?? [];
  if (!stem) {
    throw new Error(`${slug}/${name}: a post's picture is a .webp or a .png`);
  }
  const picture: Picture =
    extension === "webp"
      ? await import(`@/content/posts/${slug}/${stem}.webp`)
      : await import(`@/content/posts/${slug}/${stem}.png`);
  return picture.default.src;
}

/**
 * The post as plain Markdown (`toMarkdown`), or undefined when the locale
 * has no such post. `mention` comes from the route, as the page's slot.
 */
export async function postMarkdown(
  locale: Locale,
  slug: string,
  { author, mention }: Pick<ExportContext, "author" | "mention">,
): Promise<string | undefined> {
  const post = getPost(locale, slug);
  if (!post) return undefined;
  const file = path.join(postsDir, slug, `${locale}.mdx`);
  return toMarkdown(readFileSync(file, "utf8"), {
    origin: siteUrl,
    canonical: siteUrl + localePath(locale, `/writing/${slug}`),
    title: post.title,
    lead: post.description,
    author,
    date: post.date,
    image: (picture) => pictureUrl(slug, picture),
    mention,
    post: (target, section) => {
      const { post, href, heading } = postLink(locale, target, section);
      return { title: post.title, href, section: heading?.text };
    },
  });
}
