import type { Dictionary } from "@/shared/i18n/dictionaries";
import type { Locale } from "@/shared/i18n/locales";
import { cn } from "@/shared/lib/cn";
import { JsonLd } from "@/shared/ui/json-ld";

import { contactTiles } from "../lib/channels";
import { getContact } from "../lib/content";
import { utcOffsetNow } from "../lib/offset-now";
import { contactPageJsonLd } from "../lib/structured-data";
import { ContactTiles } from "./contact-tiles";
import { LocalTime } from "./local-time";

type ContactPageProps = {
  locale: Locale;
  dictionary: Dictionary;
  /** Whether the profile shows its status — the route fills it from the CV. */
  status: { busy: boolean };
};

/**
 * The contact page (canvas, Contact-C and M-Contact): the status eyebrow —
 * "On a project" with the amber dot while the profile shows its status, the
 * reply time alone otherwise — the title and lead, the tiles — the company
 * the work goes through first, then each channel that has an address — and
 * the status row — a pill on a wide screen, a panel on a
 * phone.
 */
export async function ContactPage({
  locale,
  dictionary,
  status,
}: ContactPageProps) {
  const contact = getContact(locale);
  const copy = dictionary.contact;
  const offset = await utcOffsetNow(contact.timeZone);
  const within = copy.repliesWithin.replace("{replies}", contact.replies);
  const eyebrow = (status.busy ? copy.eyebrow : copy.eyebrowNoStatus).replace(
    "{replies}",
    contact.replies,
  );

  return (
    <>
      <JsonLd data={contactPageJsonLd(locale)} />
      <header className="max-w-[860px] pt-9 sm:pt-14">
        <p className="mk-eyebrow">
          <span
            className={cn("mk-dot", status.busy && "is-busy")}
            aria-hidden="true"
          />
          {eyebrow}
        </p>
        <h1 className="mt-4 font-display text-display-title text-balance">
          {copy.title}
        </h1>
        <p className="mt-4 text-lead text-muted">{copy.lead}</p>
      </header>
      <ContactTiles
        className="mt-7 sm:mt-10"
        tiles={contactTiles(locale)}
        label={copy.channels}
        newTab={dictionary.site.newTab}
      />
      <ul className="mk-status-row mk-glass mt-8" aria-label={copy.status}>
        <li className="mk-status-row-lead">
          <span className="mk-dot" aria-hidden="true" />
          {copy.openTo}
        </li>
        <li>
          <span className="mk-status-row-label">{copy.timeZone}</span> {offset}
        </li>
        <li>
          <span className="mk-status-row-label">{copy.localTime}</span>{" "}
          <LocalTime timeZone={contact.timeZone} locale={locale} />
        </li>
        <li>
          <span className="mk-status-row-label">{copy.replies}</span> {within}
        </li>
      </ul>
    </>
  );
}
