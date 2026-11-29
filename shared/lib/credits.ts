import content from "@/content/credits.json";

import type { Locale } from "../i18n/locales";

/**
 * A person or a company as the kit's Feat shows it — a project's co-author or
 * company, a job's employer — in one locale.
 */
export type Credit = {
  name: string;
  /** Their page elsewhere; null shows the name as text. */
  href: string | null;
  /** A square image under `public/credits/`; null shows none. */
  image: string | null;
};

/** An entry of `content/credits.json`: its name in every locale. */
type CreditSource = Omit<Credit, "name"> & { name: Record<Locale, string> };

/**
 * `content/credits.json`: the people and companies the content names by id,
 * so one company or co-author is written once for every feature that shows it.
 */
export type Credits = Record<CreditKind, Record<string, CreditSource>>;
export type CreditKind = "people" | "companies";

/** The directory in the tree; the JSON is checked by assignment to the type. */
export const credits: Credits = content;

/**
 * The entry `id` of `kind` in `locale`. An unknown id throws, so the build
 * fails instead of showing a name that is not there. `directory` is for the
 * tests; the content reads the tree's.
 */
export function credit(
  kind: CreditKind,
  id: string,
  locale: Locale,
  directory: Credits = credits,
): Credit {
  if (!Object.hasOwn(directory[kind], id)) {
    throw new Error(`Unknown ${kind} id "${id}" in content/credits.json`);
  }
  const { name, href, image } = directory[kind][id];
  // The keys in this order: the CV's PDF hash (scripts/lib/cv-pdf.mjs)
  // builds the same object.
  return { name: name[locale], href, image };
}
