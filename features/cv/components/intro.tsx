import Link from "next/link";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { localePath, type Locale } from "@/shared/i18n/locales";
import { buttonVariants } from "@/shared/ui/button";

import { cvPdfPath } from "../lib/pdf";
import type { Profile } from "../lib/types";
import { ProfileLinks } from "./profile-links";

type IntroProps = {
  locale: Locale;
  profile: Profile;
  copy: Dictionary["home"];
  /** `site.newTab`. */
  newTab: string;
};

/**
 * The home page's first screen, left side: eyebrow, name, lead, actions and
 * the profiles — at the row's right end from `sm`, under the buttons on a
 * phone.
 */
export function Intro({ locale, profile, copy, newTab }: IntroProps) {
  return (
    <div>
      <p className="mk-eyebrow">
        <span className="mk-dot" aria-hidden="true" />
        {profile.role} · {profile.city}
      </p>
      <h1 className="mt-4.5 font-display text-display-hero">
        {profile.name.first}
        <br />
        {profile.name.last}
      </h1>
      <p className="mt-5.5 max-w-[540px] text-lead-hero text-muted">
        {profile.lead}
      </p>
      <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2.5">
          <Link
            className={buttonVariants({ variant: "primary" })}
            href={localePath(locale, "/writing")}
          >
            {copy.readBlog} <span aria-hidden="true">↗</span>
          </Link>
          <a
            className={buttonVariants({ variant: "secondary" })}
            href={cvPdfPath(locale)}
            download
          >
            {copy.cvPdf}
          </a>
        </div>
        <ProfileLinks label={copy.profiles} newTab={newTab} />
      </div>
    </div>
  );
}
