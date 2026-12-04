import { notFound } from "next/navigation";

import { generatePostCoverParams, postMarkdown } from "@/features/blog";
import { getProfile } from "@/features/cv";
import { mentionLink } from "@/features/projects";
import { hasLocale, localePath, type Locale } from "@/shared/i18n/locales";
import { siteUrl } from "@/shared/lib/site";

// The post as plain Markdown, /<lang>/writing/<slug>/index.md: what "Copy as
// Markdown" copies and "Download .md" saves. A route handler, so the locale
// and the slug come from params, and it lists its own pairs, as cover.png.
export const generateStaticParams = generatePostCoverParams;

/**
 * Cached, so the pictures' dynamic imports belong to the prerender: the
 * file is written at build time, not on a request.
 */
async function markdown(locale: Locale, slug: string) {
  "use cache";
  const profile = getProfile(locale);
  return postMarkdown(locale, slug, {
    author: `${profile.name.first} ${profile.name.last}`,
    mention: (project) => mentionLink(locale, project),
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const text = await markdown(lang, slug);
  if (text === undefined) notFound();

  const canonical = siteUrl + localePath(lang, `/writing/${slug}`);
  return new Response(text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The article is the page to index; this copy points to it.
      Link: `<${canonical}>; rel="canonical"`,
    },
  });
}
