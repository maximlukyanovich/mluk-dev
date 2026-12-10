import type { Dictionary } from "@/shared/i18n/dictionaries";

import type { Project } from "./types";

/** A project's types in the content's order, `Website · Open source`. */
export const projectTypes = (
  project: Pick<Project, "types">,
  copy: Pick<Dictionary["projects"], "type">,
) => project.types.map((type) => copy.type[type]).join(" · ");

/**
 * A project's kind, `Personal · Website · Open source`: the card's meta line,
 * the case page's and its neighbours', the Open Graph picture's. No server
 * import, so the client's project list uses it too.
 */
export const projectKind = (
  project: Pick<Project, "own" | "types">,
  copy: Pick<Dictionary["projects"], "own" | "type">,
) => `${copy.own[project.own]} · ${projectTypes(project, copy)}`;
