import Link from "next/link";

import type { Locale } from "@/shared/i18n/locales";
import { cn } from "@/shared/lib/cn";
import { credit } from "@/shared/lib/credits";
import { Feat } from "@/shared/ui/feat";

import type { Experience } from "../lib/types";
import { yearsLabel } from "../lib/years";

type ExperienceTimelineProps = {
  /** The locale the company's name is shown in. */
  locale: Locale;
  experience: readonly Experience[];
  /** The projects page, linked from the title ("Projects →"). */
  projectsHref: string;
  copy: { title: string; now: string; projects: string; newTab: string };
};

/**
 * Experience on the CV (canvas, CV-A and M-CV): a lime line on the left, a
 * dot per job — filled, with lime years, for the one that goes on — years in
 * a column beside the role, above it on a phone; the company under the
 * role as the kit's Feat (Experience). "Projects →" by the title leads to
 * the work itself. No jobs, no section.
 */
export function ExperienceTimeline({
  locale,
  experience,
  projectsHref,
  copy,
}: ExperienceTimelineProps) {
  if (!experience.length) return null;

  return (
    <section className="pt-14 sm:pt-18" aria-labelledby="experience-h">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-display-section" id="experience-h">
          {copy.title}
        </h2>
        <Link className="mk-link" href={projectsHref}>
          {copy.projects} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ol className="flex flex-col gap-9 border-l-[1.5px] border-lime">
        {experience.map((job) => {
          const now = job.end === null;
          return (
            <li
              key={`${job.start}-${job.company}-${job.role}`}
              data-now={now || undefined}
              className="relative grid gap-x-8 gap-y-1.5 pl-7 before:absolute before:top-1.5 before:-left-1.75 before:size-3 before:rounded-full before:border-[1.5px] before:border-lime before:bg-bg data-now:before:bg-lime sm:grid-cols-[150px_minmax(0,1fr)]"
            >
              <span
                className={cn(
                  "pt-0.75 font-mono text-xs/[1.6]",
                  now ? "text-lime" : "text-muted",
                )}
              >
                {yearsLabel(job, copy.now)}
              </span>
              <div>
                <h3 className="font-display text-display-card">{job.role}</h3>
                <Feat
                  className="mt-1.5"
                  {...credit("companies", job.company, locale)}
                  newTab={copy.newTab}
                  flush
                />
                <p className="mt-1.5 text-muted">{job.summary}</p>
                {job.stack.length > 0 && (
                  <ul className="mk-tags mt-2.5">
                    {job.stack.map((item, index) => (
                      <li key={`${item}-${index}`} className="mk-tag">
                        <span className="mk-hash">#</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
