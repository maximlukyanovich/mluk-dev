import { Fragment, type ReactNode } from "react";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import type { Locale } from "@/shared/i18n/locales";
import { cn } from "@/shared/lib/cn";
import {
  channels,
  inChannelOrder,
  ownerEmail,
  siteUrl,
} from "@/shared/lib/site";

import { cvCompanies, cvSource } from "../lib/source";
import type { CvContent } from "../lib/types";
import { yearsLabel } from "../lib/years";

type CvPrintProps = {
  cv: CvContent;
  dictionary: Dictionary;
  locale: Locale;
};

/** The profiles in the header, in `channelOrder`; one without an address is left out. */
const profiles = inChannelOrder(["linkedin", "github"])
  .map((id) => channels[id].href)
  .filter((href) => href !== null);
const bare = (url: string) => url.replace(/^https:\/\/(www\.)?/, "");
/**
 * The work behind the CV, under the site in the header (kit, Experience), in
 * the sheet's locale: a bare /projects lets the proxy pick the reader's.
 */
const projectsUrl = (locale: Locale) => `${siteUrl}/${locale}/projects`;

/**
 * The CV as one A4 sheet (canvas, CV-PDF) — what `pnpm cv:pdf` prints. Light
 * whatever the theme: the sheet pins `data-theme="light"`. White paper, the
 * frame's colour; the kit's light ground is grey. Rows are a 118px column
 * beside the text; an empty section is left out, as on the page.
 * `data-cv-source` names the data it was rendered from (`cvSource`): the CV
 * and the companies it names.
 */
export function CvPrint({ cv, dictionary, locale }: CvPrintProps) {
  const { profile } = cv;
  const copy = dictionary.cv;
  const skills = cv.skills.filter(({ items }) => items.length);
  const companies = cvCompanies(cv, locale);

  return (
    <div className="overflow-x-auto py-10 print:overflow-visible print:p-0">
      <article
        data-theme="light"
        data-cv-sheet
        data-cv-source={cvSource(cv, companies)}
        className="mx-auto flex h-[297mm] w-[210mm] flex-none flex-col gap-4 overflow-hidden bg-white px-16 py-15 font-sans text-[15px]/[22px] text-fg"
      >
        <header className="flex items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-[34px]/[1.05] font-semibold tracking-[-0.03em]">
              {profile.name.first} {profile.name.last}
            </h1>
            <p className="mt-2 text-[17px] text-muted">
              {profile.role} · {profile.city}
            </p>
            {/* The address under the role, so its length never pushes the
                name onto two lines (owner, 2026-11-28). */}
            <p className="mt-1 font-mono text-xs text-muted">{ownerEmail}</p>
          </div>
          {/* The links a column beside the name — no bare mluk.dev, the
              projects link and the footer name it — and no status. */}
          <p className="shrink-0 text-right font-mono text-xs/[1.7]">
            {[projectsUrl(locale), ...profiles].map((href, index) => (
              <Fragment key={href}>
                {index > 0 && <br />}
                <a className="text-peri" href={href}>
                  {bare(href)}
                </a>
              </Fragment>
            ))}
          </p>
        </header>

        {cv.summary && <p>{cv.summary}</p>}

        {cv.experience.length > 0 && (
          <Section title={copy.experience} className="gap-2.5">
            {cv.experience.map((job) => (
              <Row
                key={`${job.start}-${job.company}-${job.role}`}
                label={yearsLabel(job, copy.now)}
              >
                <strong>{job.role}</strong>, {companies[job.company].name}
                <p>{job.summary}</p>
              </Row>
            ))}
          </Section>
        )}

        {skills.length > 0 && (
          <Section title={copy.skills} className="gap-1.5">
            {skills.map(({ group, items }) => (
              <Row key={group} label={group}>
                {items.join(" · ")}
              </Row>
            ))}
          </Section>
        )}

        {(cv.education.length > 0 ||
          cv.certificates.length > 0 ||
          cv.languages.length > 0) && (
          <div className="grid grid-cols-2 gap-6 border-t border-line pt-3.5">
            {/* Education and languages left, certificates right: the
                certificates under education made the left column twice the
                right one (owner, 2026-11-28). */}
            {(cv.education.length > 0 || cv.languages.length > 0) && (
              <div className="flex flex-col gap-3">
                {cv.education.length > 0 && (
                  <section>
                    <SectionTitle>{copy.education}</SectionTitle>
                    <ul className="flex flex-col gap-2">
                      {cv.education.map(({ degree, school, years }) => (
                        <li key={`${degree}-${school}-${years}`}>
                          <strong>{degree}</strong>
                          <p className="text-muted">
                            {school}, {years}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {cv.languages.length > 0 && (
                  <section>
                    <SectionTitle>{copy.languages}</SectionTitle>
                    <ul>
                      {cv.languages.map(({ name, level }) => (
                        <li key={name}>
                          {name} — {level}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}
            {cv.certificates.length > 0 && (
              <section>
                <SectionTitle>{copy.certificates}</SectionTitle>
                <ul className="flex flex-col gap-1">
                  {cv.certificates.map(({ name, issuer, year }) => (
                    <li key={`${name}-${issuer}-${year}`}>
                      <strong>{name}</strong>
                      <span className="text-muted">
                        , {issuer}, {year}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <footer className="mt-auto flex justify-between font-mono text-xs text-muted">
          <span>
            mluk<span className="text-lime">.</span>dev/cv
          </span>
          <span>
            {copy.updated} <time dateTime={cv.updated}>{cv.updated}</time>
          </span>
        </footer>
      </article>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mk-eyebrow mb-2 text-lime">{children}</h2>;
}

function Section({
  title,
  className,
  children,
}: {
  title: string;
  /** The gap between the rows: wider between jobs than between skills. */
  className: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-line pt-3.5">
      <SectionTitle>{title}</SectionTitle>
      <ul className={cn("flex flex-col", className)}>{children}</ul>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[118px_1fr] gap-x-5 gap-y-0.5">
      <span className="pt-0.75 font-mono text-xs text-muted">{label}</span>
      <div>{children}</div>
    </li>
  );
}
