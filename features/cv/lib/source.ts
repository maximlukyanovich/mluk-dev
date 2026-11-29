import { createHash } from "node:crypto";

import type { Locale } from "@/shared/i18n/locales";
import { credit, credits, type Credit } from "@/shared/lib/credits";

import type { CvContent } from "./types";

/**
 * The companies a CV names, by id, as `locale` shows them — each once, in
 * the order of its first job. Only these, of `content/credits.json`, are in
 * the PDF: a new co-author of a project leaves it as it is. An unknown id
 * throws. `directory` is for the tests.
 */
export function cvCompanies(
  cv: CvContent,
  locale: Locale,
  directory = credits,
): Record<string, Credit> {
  return Object.fromEntries(
    cv.experience.map(({ company }) => [
      company,
      credit("companies", company, locale, directory),
    ]),
  );
}

/**
 * The fingerprint of the data a print sheet rendered: the sha256 of its CV
 * and the companies it names (`cvCompanies`). The sheet carries it as
 * `data-cv-source`, and `pnpm cv:pdf` (scripts/lib/cv-pdf.mjs, `dataHash`)
 * refuses a site whose sheet was built from other data than the tree's — a
 * `next start` of an older build. Both sides hash `JSON.stringify` of
 * `{ cv, companies }` built the same way, so the files' formatting does not
 * count.
 */
export function cvSource(
  cv: CvContent,
  companies: Record<string, Credit>,
): string {
  return createHash("sha256")
    .update(JSON.stringify({ cv, companies }))
    .digest("hex");
}
