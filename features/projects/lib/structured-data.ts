import { localePath, type Locale } from "@/shared/i18n/locales";
import type { Credit } from "@/shared/lib/credits";
import { personId, siteUrl } from "@/shared/lib/site";

import { caseImage } from "./case-cover";
import { casePath } from "./case-path";
import type { Project } from "./types";

/** The co-author as a schema.org Person; the company is not in the data. */
function contributor({ name, href }: Credit) {
  return { "@type": "Person", name, ...(href && { url: href }) };
}

/**
 * A project as a schema.org CreativeWork by the site's Person. Its URL is the
 * live site, else the demo, else the code, and is left out when the project
 * has none.
 */
function work(project: Project) {
  // `||`: an empty string is no link, as on the card.
  const url = project.links.live || project.links.demo || project.links.code;
  return {
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    ...(url && { url }),
    author: { "@id": personId },
    ...(project.feat && { contributor: contributor(project.feat) }),
  };
}

/**
 * The projects page as a schema.org CollectionPage. `projects` is the list in
 * the order the page shows it, so each `position` matches the card.
 */
export function projectsJsonLd(projects: readonly Project[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: siteUrl + localePath(locale, "/projects"),
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: work(project),
      })),
    },
  };
}

/**
 * A case page's project as a schema.org CreativeWork: the work of the
 * projects page, the case page as the page about it, and the image its Open
 * Graph gives: the cover, else the case's own picture. The page's
 * BreadcrumbList comes from `Breadcrumbs`.
 */
export function caseJsonLd(project: Project, locale: Locale) {
  return {
    "@context": "https://schema.org",
    ...work(project),
    inLanguage: locale,
    mainEntityOfPage: siteUrl + localePath(locale, casePath(project.slug)),
    image: siteUrl + caseImage(project, locale).url,
  };
}
