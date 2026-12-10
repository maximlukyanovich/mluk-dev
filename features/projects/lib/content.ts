import { existsSync } from "node:fs";
import path from "node:path";

import en from "@/content/projects/en.json";
import ru from "@/content/projects/ru.json";
import { locales, type Locale } from "@/shared/i18n/locales";
import { credit } from "@/shared/lib/credits";

import { mentionHref } from "./case-path";
import { featuredFirst } from "./filter";
import {
  owns,
  statuses,
  types,
  type Project,
  type ProjectSource,
  type ProjectType,
} from "./types";

/** `content/projects/<slug>/<locale>.mdx` — a project's case, if it has one. */
export const casesDir = path.join(process.cwd(), "content", "projects");

/**
 * The starting point for a new case, copied to `content/projects/<slug>/`.
 * It is no case: no project is named `_template`. It keeps the case page's
 * `import()` resolvable when no case exists, as `content/posts/_template`
 * does for posts.
 */
export const caseTemplateDir = path.join(casesDir, "_template");

export function caseFile(slug: string, locale: Locale): string {
  return path.join(casesDir, slug, `${locale}.mdx`);
}

function oneOf<T extends string>(
  set: readonly T[],
  value: string,
  what: string,
): T {
  if ((set as readonly string[]).includes(value)) return value as T;
  throw new Error(
    `Unknown project ${what} "${value}"; expected one of ${set.join(", ")}`,
  );
}

/** A project's types: each of the set, at least one, none twice. */
function kindsOf(values: readonly string[], slug: string): ProjectType[] {
  if (values.length === 0) {
    throw new Error(`Project ${slug} has no type; give at least one`);
  }
  const checked = values.map((value) => oneOf(types, value, `type of ${slug}`));
  if (new Set(checked).size !== checked.length) {
    throw new Error(`Project ${slug} names a type twice: ${values.join(", ")}`);
  }
  return checked;
}

/**
 * Checks the closed sets of the content, finds the co-author and the company
 * in `content/credits.json` in `locale` and asks `hasCase` whether each slug
 * has a case in this locale — an unknown value or id throws, so the build
 * fails instead of showing an empty label, a hidden project's too. Then it
 * drops the unpublished, puts the featured first (each group keeps the
 * content's order, which is chronological) and numbers what is left: the
 * numbers run without gaps, and an unstarred project returns to its place.
 */
export function loadProjects(
  source: readonly ProjectSource[],
  locale: Locale,
  hasCase: (slug: string) => boolean,
): Project[] {
  const shown = source
    .map(({ published, ...project }) => ({
      published,
      project: {
        ...project,
        own: oneOf(owns, project.own, `own of ${project.slug}`),
        types: kindsOf(project.types, project.slug),
        status:
          project.status === null
            ? null
            : oneOf(statuses, project.status, `status of ${project.slug}`),
        feat:
          project.feat === null ? null : credit("people", project.feat, locale),
        company:
          project.company === null
            ? null
            : credit("companies", project.company, locale),
        hasCase: hasCase(project.slug),
      },
    }))
    .filter(({ published }) => published)
    .map(({ project }) => project);
  return featuredFirst(shown).map((project, index) => ({
    ...project,
    number: index + 1,
  }));
}

/** Both locales' raw content, for the tests that read the real data. */
export const projectsContent: Record<Locale, { projects: ProjectSource[] }> = {
  en,
  ru,
};

let cache: Record<Locale, Project[]> | undefined;

/**
 * Every locale's projects. Read once per build; `next dev` looks for the case
 * files again on each call, so a new case shows without a restart.
 */
function allProjects(): Record<Locale, Project[]> {
  if (!cache || process.env.NODE_ENV === "development") {
    cache = Object.fromEntries(
      locales.map((locale) => [
        locale,
        loadProjects(projectsContent[locale].projects, locale, (slug) =>
          existsSync(caseFile(slug, locale)),
        ),
      ]),
    ) as Record<Locale, Project[]>;
  }
  return cache;
}

/** The published projects of `locale` in the page's order, numbered. */
export function getProjects(locale: Locale): Project[] {
  return allProjects()[locale];
}

export function getProject(locale: Locale, slug: string): Project | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}

/**
 * A project that `source` names and `projects` (the loaded ones) may have
 * left out: null for an unpublished one, an error for a slug the content
 * does not have.
 */
export function findMentioned(
  projects: readonly Project[],
  source: readonly ProjectSource[],
  slug: string,
): Project | null {
  const project = projects.find((item) => item.slug === slug);
  if (project) return project;
  if (source.some((item) => item.slug === slug)) return null;
  throw new Error(`Unknown project "${slug}"`);
}

/**
 * A project another page names (How I work): null when it is unpublished,
 * so the page skips it; an unknown slug fails the build.
 */
export const mentionedProject = (locale: Locale, slug: string) =>
  findMentioned(getProjects(locale), projectsContent[locale].projects, slug);

/**
 * A project a post names, as a link for the post's Markdown copy: its name
 * and where the page's mention leads; null when it is unpublished.
 */
export function mentionLink(
  locale: Locale,
  slug: string,
): { name: string; href: string } | null {
  const project = mentionedProject(locale, slug);
  return project && { name: project.name, href: mentionHref(locale, project) };
}
