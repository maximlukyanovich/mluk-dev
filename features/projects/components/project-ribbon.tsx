import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";

import { caseHref } from "../lib/case-path";
import { mentionedProject } from "../lib/content";
import type { Project } from "../lib/types";

/** Its case page, or Projects for a project without one. */
const mentionHref = (locale: Locale, project: Project): string =>
  caseHref(locale, project) ?? localePath(locale, "/projects");

type ProjectRibbonProps = {
  locale: Locale;
  slugs: readonly string[];
  /** The ribbon's `aria-label`. */
  label: string;
  dictionary: Dictionary;
};

/**
 * Projects in a row of the kit's Mini pills ("Done this way" on How-K2 and
 * M-How): the cover, the name, the type and the status. Wider than its
 * column, the kit's `.mk-ribbon` scrolls sideways inside itself. An
 * unpublished project is left out, and with none left there is no ribbon.
 */
export function ProjectRibbon({
  locale,
  slugs,
  label,
  dictionary,
}: ProjectRibbonProps) {
  const copy = dictionary.projects;
  const projects = slugs
    .map((slug) => mentionedProject(locale, slug))
    .filter((project) => project !== null);
  if (!projects.length) return null;

  return (
    <ul className="mk-ribbon" aria-label={label}>
      {projects.map((project) => {
        const meta = [
          copy.type[project.type],
          project.status && copy.status[project.status],
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <li key={project.slug}>
            <Link className="mk-mini" href={mentionHref(locale, project)}>
              <span className="mk-mini-media" aria-hidden="true">
                {project.cover && (
                  <Image src={project.cover} alt="" width={56} height={36} />
                )}
              </span>
              <span>
                <span className="mk-mini-title">{project.name}</span>
                <span className="mk-mini-meta">{meta}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A project named inside a sentence — the kit's Badge, with a round
 * thumbnail of the cover; a project without one gets the kit's plain Badge,
 * no thumbnail. It links inside the site, so it has no new-tab sign. An
 * unpublished project shows none.
 */
export function ProjectBadge({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const project = mentionedProject(locale, slug);
  if (!project) return null;

  return (
    <Link
      className={project.cover ? "mk-badge" : "mk-badge mk-badge-plain"}
      href={mentionHref(locale, project)}
    >
      {project.cover && (
        <span className="mk-badge-thumb" aria-hidden="true">
          {/*
            The kit draws it at 16px; 32 asks for 32w and 64w. A landscape
            cover cropped to the square is held by its height, and 16 gave
            one 32w candidate, upscaled on a 2x screen.
          */}
          <Image src={project.cover} alt="" width={32} height={32} />
        </span>
      )}
      {project.name}
    </Link>
  );
}

/**
 * `<Project slug>` of a post or a case. Without words of its own it is the
 * project's Badge. With them — the name inflected, or a phrase — it is a
 * plain link of the text to the same page, and an unpublished project leaves
 * the words alone, so the sentence stays whole.
 */
export function ProjectMention({
  locale,
  slug,
  children,
}: {
  locale: Locale;
  slug: string;
  children?: ReactNode;
}) {
  if (children === undefined || children === null)
    return <ProjectBadge locale={locale} slug={slug} />;

  const project = mentionedProject(locale, slug);
  if (!project) return <>{children}</>;
  return <Link href={mentionHref(locale, project)}>{children}</Link>;
}
