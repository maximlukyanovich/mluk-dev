import type { StaticImageData } from "next/image";

import { dictionaryFor } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";

import type { Post } from "./types";

/** A post's cover, also its Open Graph image (app/…/[slug]/cover.png). */
export function coverPath(locale: Locale, slug: string): string {
  return localePath(locale, `/writing/${slug}/cover.png`);
}

/** The cover's meta line, as the kit's OgCover: `2026-11-18 · 8 min · EN`. */
export function coverMeta(post: Post): string {
  const words = dictionaryFor(post.locale);
  return [
    post.date,
    words.article.readingTime.replace("{n}", String(post.readingTime)),
    words.locales[post.locale].short,
  ].join(" · ");
}

/** What `next/image` takes: a generated cover's path, or an imported file. */
export type CardPicture = string | StaticImageData;

type LoadPicture = (slug: string, name: string) => Promise<StaticImageData>;

/**
 * A `.webp` beside a post, imported as a static asset. The template gives
 * Turbopack every `.webp` under `content/posts/`; it fails the build when
 * none matches, so `_elements/cover.webp` stays (docs/writing-posts.md).
 */
const loadPicture: LoadPicture = async (slug, name) =>
  (
    (await import(`@/content/posts/${slug}/${name}.webp`)) as {
      default: StaticImageData;
    }
  ).default;

/**
 * The picture a post shows outside its article — the latest-post card, its
 * row in a post list and the post badge: its frontmatter `cover`, or the
 * generated cover.
 */
export async function cardPicture(
  post: Post,
  load: LoadPicture = loadPicture,
): Promise<CardPicture> {
  return post.cover
    ? load(post.slug, post.cover.slice(0, -".webp".length))
    : coverPath(post.locale, post.slug);
}
