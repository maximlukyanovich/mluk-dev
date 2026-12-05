import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { CORE_SCHEMA, load } from "js-yaml";

import projectsEn from "@/content/projects/en.json";
import projectsRu from "@/content/projects/ru.json";
import { hasLocale, locales, type Locale } from "@/shared/i18n/locales";

import { excerpt, type ProjectName } from "./excerpt";
import { parseFrontmatter, tagPattern } from "./frontmatter";
import { headings } from "./headings";
import { parseBody } from "./markdown";
import { readingTime } from "./reading-time";
import type { Post, TagCount } from "./types";

/** `content/posts/<slug>/<locale>.mdx`, images beside them. */
export const postsDir = path.join(process.cwd(), "content", "posts");

/**
 * The starting point for a new post, copied to `content/posts/<slug>/`. It
 * is not a post, and it keeps the blog's `import()` of a post file
 * resolvable when no post exists: Turbopack fails the build on an import
 * template with no file to match.
 */
export const templateDir = path.join(postsDir, "_template");

const projectsContent: Record<
  Locale,
  { projects: readonly { slug: string; name: string }[] }
> = { en: projectsEn, ru: projectsRu };

/**
 * A project's name for the excerpt's `<Project slug>`, read from the content:
 * the blog may not import `features/projects`. Whether the slug is published
 * in the locale is the projects' content test.
 */
const projectName =
  (locale: Locale): ProjectName =>
  (slug) =>
    projectsContent[locale].projects.find((project) => project.slug === slug)
      ?.name;

/**
 * The reference post of every element, `content/posts/_elements/`. Not a
 * post: `next dev` alone serves it at `/<lang>/writing/_elements`, outside
 * the list, the tags, the feed and the sitemap; a build has no such page.
 */
export const referenceSlug = "_elements";

/** Slugs that would shadow a route under `/writing/` (`page/2`, `tag/x`). */
export const reservedSlugs: readonly string[] = ["page", "tag"];

/** One post file as read from disk. */
export type PostSource = {
  slug: string;
  locale: Locale;
  file: string;
  source: string;
};

/**
 * Every post file under `dir`. A folder is a slug and must look like a tag
 * (`tagPattern`) and not be reserved; an `.mdx` in it is named after a
 * locale. Anything else in a folder (images) is left alone, and so is a
 * folder whose name starts with `_` (`_template`) or `.` (an editor's own,
 * `.obsidian`).
 */
export function readPostSources(dir: string): PostSource[] {
  if (!existsSync(dir)) return [];
  const sources: PostSource[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || /^[_.]/.test(entry.name)) continue;
    const slug = entry.name;
    const folder = path.join(dir, slug);
    if (!tagPattern.test(slug)) {
      throw new Error(
        `${folder}: a post folder is named with lowercase Latin letters, digits and hyphens`,
      );
    }
    if (reservedSlugs.includes(slug)) {
      throw new Error(
        `${folder}: \`${slug}\` is reserved for a /writing/ route`,
      );
    }
    sources.push(...readPostFolder(folder, slug));
  }
  return sources;
}

/** The post files of one folder, an `.mdx` per locale; images left alone. */
function readPostFolder(folder: string, slug: string): PostSource[] {
  const sources: PostSource[] = [];
  for (const name of readdirSync(folder)) {
    if (!name.endsWith(".mdx")) continue;
    const file = path.join(folder, name);
    const locale = name.slice(0, -".mdx".length);
    if (!hasLocale(locale)) {
      throw new Error(
        `${file}: a post file is named after a locale (${locales.join(", ")})`,
      );
    }
    sources.push({ slug, locale, file, source: readFileSync(file, "utf8") });
  }
  return sources;
}

/**
 * YAML without its timestamp type: js-yaml's default schema turns an unquoted
 * `2026-02-30` into a Date of 2 March, and the impossible day is lost before
 * `parseFrontmatter` sees it. Every scalar stays a string, a number or a
 * boolean.
 */
const yaml = (text: string): object =>
  (load(text, { schema: CORE_SCHEMA }) as object | null | undefined) ?? {};

/** Newest first; the same day falls back to the slug, so the order is stable. */
function byDate(a: Post, b: Post): number {
  return b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);
}

/** Parses post files; a bad one throws with its path, and so does a duplicate. */
export function buildPosts(sources: readonly PostSource[]): Post[] {
  const seen = new Map<string, string>();
  const posts = sources.map(({ slug, locale, file, source }) => {
    const key = `${locale}/${slug}`;
    const first = seen.get(key);
    if (first) throw new Error(`${file}: duplicates ${first}`);
    seen.set(key, file);

    const { data, content } = matter(source, { engines: { yaml } });
    const meta = parseFrontmatter(data, file);
    if (
      meta.cover !== undefined &&
      !existsSync(path.join(path.dirname(file), meta.cover))
    ) {
      throw new Error(
        `${file}: frontmatter \`cover\` ${meta.cover} is not in the post's folder`,
      );
    }
    let tree;
    try {
      tree = parseBody(content);
    } catch (error) {
      throw new Error(
        `${file}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return {
      ...meta,
      slug,
      locale,
      excerpt: excerpt(tree, undefined, projectName(locale)),
      readingTime: readingTime(tree),
      headings: headings(tree),
    };
  });
  return posts.sort(byDate);
}

let cache: Post[] | undefined;

/**
 * Every post in every locale. Read once per build; `next dev` reads again on
 * each call so a new or edited post shows without a restart.
 */
function allPosts(): Post[] {
  if (!cache || process.env.NODE_ENV === "development") {
    cache = buildPosts(readPostSources(postsDir));
  }
  return cache;
}

/** A locale's posts, newest first. */
export function getPosts(locale: Locale): Post[] {
  return allPosts().filter((post) => post.locale === locale);
}

/**
 * The posts a slug may name: every post, and under `next dev` the reference
 * too, read on each call as the posts are. Lists use `allPosts`.
 */
function servedPosts(slug: string): Post[] {
  if (slug === referenceSlug && process.env.NODE_ENV === "development") {
    return buildPosts(
      readPostFolder(path.join(postsDir, referenceSlug), referenceSlug),
    );
  }
  return allPosts();
}

export function getPost(locale: Locale, slug: string): Post | undefined {
  return servedPosts(slug).find(
    (post) => post.locale === locale && post.slug === slug,
  );
}

/** The locales a post is written in, in the site's order. */
export function postLocales(slug: string): Locale[] {
  const present = new Set(
    servedPosts(slug).flatMap((post) =>
      post.slug === slug ? [post.locale] : [],
    ),
  );
  return locales.filter((locale) => present.has(locale));
}

/** Tags of a list of posts: the most used first, then alphabetically. */
export function countTags(posts: readonly Post[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getTags(locale: Locale): TagCount[] {
  return countTags(getPosts(locale));
}
