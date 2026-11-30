import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import {
  caseCoverMeta,
  generateCaseCoverParams,
  getCase,
} from "@/features/projects";
import { hasLocale } from "@/shared/i18n/locales";
import { OgCover, ogFonts, ogSize } from "@/shared/ui/og-cover";

// The case's own picture, /<lang>/projects/<slug>/cover.png: the Open Graph
// image of a case without a cover. A route handler of our own, as a post's
// cover is, since opengraph-image.tsx under a dynamic segment gets a URL the
// page could not link to. next/root-params throws here, so the locale and
// the slug come from params, and the file lists its own pairs.
export const generateStaticParams = generateCaseCoverParams;

/** The kit's OgCover for a case: the project's name, whose, kind, years. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await params;
  const locale = hasLocale(lang) ? lang : undefined;
  const project = locale && getCase(locale, slug);
  if (!project) notFound();

  return new ImageResponse(
    <OgCover title={project.name} meta={caseCoverMeta(project, locale)} />,
    { ...ogSize, fonts: ogFonts() },
  );
}
