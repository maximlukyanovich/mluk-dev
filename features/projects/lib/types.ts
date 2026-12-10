import type { Credit } from "@/shared/lib/credits";

/** Who the work was for — labelled from the dictionary (`projects.own.*`). */
export const owns = ["commercial", "personal"] as const;
export type Own = (typeof owns)[number];

/**
 * What kind of work it is — labelled from `projects.type.*`. A project may be
 * several at once: a site whose code is open is both `site` and `oss`.
 */
export const types = ["product", "site", "oss"] as const;
export type ProjectType = (typeof types)[number];

/** Where the work stands — labelled from `projects.status.*`. */
export const statuses = ["live", "building", "closed"] as const;
export type Status = (typeof statuses)[number];

/** One project of `content/projects/<locale>.json`, after the loader. */
export type Project = {
  /**
   * Its 1-based position on the projects page — the card's "01": the
   * published projects, featured first, each group in the content's order.
   */
  number: number;
  /** The case page's URL segment and folder; the same in every locale. */
  slug: string;
  name: string;
  /** Starred and listed first, and numbered first, wherever it is shown. */
  featured: boolean;
  own: Own;
  /**
   * Every kind it is, at least one, none twice, in the content's order: the
   * first is the main one — the cover scheme draws it — and the meta line
   * names them all; the filter finds it under each (owner, 2026-12-10).
   */
  types: readonly ProjectType[];
  /** null shows no status (the home page's card meta stays empty). */
  status: Status | null;
  stack: string[];
  /** The full text: the case page, its metadata and JSON-LD. */
  description: string;
  /**
   * A shorter text for the card; absent, the card shows `description`
   * (owner, 2026-11-29).
   */
  summary?: string;
  /** As written: a year or a span ("2024 — 2025"). */
  year: string;
  role: string;
  /** As written ("Solo", "3 people"); null hides it on the case page. */
  team: string | null;
  /**
   * A 16:10 image under `public/projects/<slug>/`, as a site path: the top of
   * the case page, its Open Graph image and the card's picture. null shows
   * none, and the card keeps its placeholder.
   */
  cover: string | null;
  /**
   * A square image under `public/projects/<slug>/`, as a site path: the
   * round thumbnail of the project's Badge in a sentence, where a centre
   * crop of the cover would be a slice of it. Absent, the Badge crops the
   * cover (owner, 2026-12-07).
   */
  thumb?: string;
  /**
   * Each null hides its button. `demo` is a stand with fictional data, for a
   * project that is not live (one closed before launch).
   */
  links: { live: string | null; demo: string | null; code: string | null };
  /** The person the work was done with, shown as "feat." on the card. */
  feat: Credit | null;
  /** Whom the work was done at or for, shown without a prefix. */
  company: Credit | null;
  /**
   * It has a case page: `content/projects/<slug>/<locale>.mdx` exists. Found
   * by the loader, not written in the JSON.
   */
  hasCase: boolean;
};

/**
 * A project as JSON gives it: the closed sets are plain strings until the
 * loader checks them, the co-author and the company are ids of
 * `content/credits.json`, and the number and the case are found, not fields.
 * `published: false` hides it everywhere — list, case, sitemap, JSON-LD — in
 * the build and in `next dev`; the same value in every locale.
 */
export type ProjectSource = Omit<
  Project,
  "number" | "own" | "types" | "status" | "hasCase" | "feat" | "company"
> & {
  own: string;
  types: string[];
  status: string | null;
  feat: string | null;
  company: string | null;
  published: boolean;
};

/** A filter's value: one of the set, or every project. */
export type ProjectFilter = { own: Own | "all"; type: ProjectType | "all" };
