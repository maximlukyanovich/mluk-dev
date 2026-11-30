import { dictionaryFor } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";
import { ogSize } from "@/shared/ui/og-cover";

import type { Project } from "./types";

/**
 * The case's own Open Graph picture, drawn by app/…/projects/[slug]/cover.png:
 * the kit's OgCover with the project's name. A case without a cover links it,
 * so its preview changes with its own URL, not with the site's picture.
 */
export function caseCoverPath(locale: Locale, slug: string): string {
  return localePath(locale, `/projects/${slug}/cover.png`);
}

/**
 * The case's image for Open Graph and JSON-LD: the cover when the project has
 * one, else the case's own picture at the size it is drawn.
 */
export function caseImage(
  project: Project,
  locale: Locale,
): { url: string; alt: string; width?: number; height?: number } {
  return project.cover
    ? { url: project.cover, alt: project.name }
    : {
        url: caseCoverPath(locale, project.slug),
        ...ogSize,
        alt: project.name,
      };
}

/** The picture's meta line, as the case page's: `Personal · Product · 2026`. */
export function caseCoverMeta(project: Project, locale: Locale): string {
  const { projects } = dictionaryFor(locale);
  return [
    projects.own[project.own],
    projects.type[project.type],
    project.year,
  ].join(" · ");
}
