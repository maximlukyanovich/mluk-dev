import type { Dictionary } from "@/shared/i18n/dictionaries";

import type { Profile } from "./types";

/** The eyebrow's text, and whether its dot is the busy status's amber. */
export type Availability = { label: string; busy: boolean };

/**
 * The status eyebrow over a page's title: "On a project · Minsk" with the
 * amber dot (kit, Photo), or the city alone with the plain one while the
 * profile shows no status. One source for the CV page and How I work.
 */
export function availability(
  profile: Pick<Profile, "showStatus" | "city">,
  words: Pick<Dictionary["home"], "status">,
): Availability {
  return profile.showStatus
    ? { label: `${words.status} · ${profile.city}`, busy: true }
    : { label: profile.city, busy: false };
}
