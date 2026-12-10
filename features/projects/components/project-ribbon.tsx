import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import type { Locale } from "@/shared/i18n/locales";

import { mentionHref } from "../lib/case-path";
import { mentionedProject } from "../lib/content";
import { projectTypes } from "../lib/kind";
import type { Project } from "../lib/types";
import { CoverScheme } from "./cover-scheme";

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
  const projects = slugs
    .map((slug) => mentionedProject(locale, slug))
    .filter((project) => project !== null);
  if (!projects.length) return null;

  return (
    <ul className="mk-ribbon" aria-label={label}>
      {projects.map((project) => (
        <li key={project.slug}>
          <ProjectMini
            locale={locale}
            project={project}
            dictionary={dictionary}
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * One project as the kit's Mini pill: the cover — without one, the scheme of
 * its main type, as the Card without a cover (owner, 2026-12-04) — the name,
 * the types and the status, one link to its case or to Projects.
 */
function ProjectMini({
  locale,
  project,
  dictionary,
}: {
  locale: Locale;
  project: Project;
  dictionary: Dictionary;
}) {
  const copy = dictionary.projects;
  const meta = [
    projectTypes(project, copy),
    project.status && copy.status[project.status],
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <Link className="mk-mini" href={mentionHref(locale, project)}>
      <span className="mk-mini-media" aria-hidden="true">
        {project.cover ? (
          <Image src={project.cover} alt="" width={56} height={36} />
        ) : (
          <CoverScheme type={project.types[0]} />
        )}
      </span>
      <span className="min-w-0">
        <span className="mk-mini-title">{project.name}</span>
        <span className="mk-mini-meta">{meta}</span>
      </span>
    </Link>
  );
}

/**
 * `<ProjectCard slug>` of a post or a case: the project's Mini on a line of
 * its own, under a sentence that ends with a colon, where a badge would
 * crowd the line. An unpublished project shows none.
 */
export function ProjectCard({
  locale,
  slug,
  dictionary,
}: {
  locale: Locale;
  slug: string;
  dictionary: Dictionary;
}) {
  const project = mentionedProject(locale, slug);
  if (!project) return null;
  return (
    <ProjectMini locale={locale} project={project} dictionary={dictionary} />
  );
}

/**
 * A project named inside a sentence — the kit's Badge, with a round
 * thumbnail: the project's `thumb`, else its cover; a project with neither
 * gets the kit's plain Badge, no thumbnail. It links inside the site, so it
 * has no new-tab sign. An unpublished project shows none.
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
  const thumb = project.thumb ?? project.cover;

  return (
    <Link
      className={thumb ? "mk-badge" : "mk-badge mk-badge-plain"}
      href={mentionHref(locale, project)}
    >
      {thumb && (
        <span className="mk-badge-thumb" aria-hidden="true">
          {/*
            The kit draws it at 16px; 32 asks for 32w and 64w. A landscape
            cover cropped to the square is held by its height, and 16 gave
            one 32w candidate, upscaled on a 2x screen.
          */}
          <Image src={thumb} alt="" width={32} height={32} />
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
