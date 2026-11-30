import type { Dictionary } from "@/shared/i18n/dictionaries";

import type { Project } from "./types";

/**
 * A project's kind, `Personal · Product`: the card's meta line, the case
 * page's and its neighbours', the Open Graph picture's. No server import, so
 * the client's project list uses it too.
 */
export const projectKind = (
  project: Pick<Project, "own" | "type">,
  copy: Pick<Dictionary["projects"], "own" | "type">,
) => `${copy.own[project.own]} · ${copy.type[project.type]}`;
