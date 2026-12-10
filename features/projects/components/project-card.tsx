import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { buttonVariants } from "@/shared/ui/button";
import { ExternalLink } from "@/shared/ui/external-link";
import { FadeImage } from "@/shared/ui/fade-image";
import { Feat } from "@/shared/ui/feat";
import { codeGlyph, LiveGlyph } from "@/shared/ui/link-icon";

import type { Project } from "../lib/types";
import { CoverScheme } from "./cover-scheme";

export type ProjectCardCopy = Pick<
  Dictionary["projects"],
  "featured" | "role" | "stack" | "when" | "live" | "demo" | "code" | "feat"
> & { newTab: string };

type ProjectCardProps = {
  project: Project;
  /** `row`: the kit's rows view, a compact list on a phone. */
  variant: "grid" | "row";
  /** The right side of the meta row: "Personal · Product", or the status. */
  meta: string;
  /** `h2` on the projects page, `h3` under the home page's section title. */
  heading: "h2" | "h3";
  /** The card's place in the list, for the reveal's stagger. */
  index: number;
  /** The case page; null leaves the card without a link. */
  href: string | null;
  /**
   * The card may be in the first screen (one of the projects page's first
   * three): its cover can be the Largest Contentful Paint, so it is not lazy.
   */
  eager?: boolean;
  copy: ProjectCardCopy;
};

/**
 * An upper bound of the picture's width, not a measurement: the width of a
 * grid column, which the card's padding makes some 10–15% wider than the
 * picture — three from 1004px (370px in the 1200px container), two from
 * 680px, one below; in the rows view the kit's 440px slot, a 104px thumbnail
 * in the phone's compact row.
 */
const coverSizes = {
  grid: "(min-width: 1256px) 370px, (min-width: 1004px) 30vw, (min-width: 680px) 46vw, 100vw",
  row: "(max-width: 640px) 104px, 440px",
};

/** A project's position as the card shows it: "01". */
export const projectNumber = (n: number) => String(n).padStart(2, "0");

/**
 * The company and the co-author, each the kit's Feat: the company without a
 * prefix (kit, Feat: "Company: no prefix"), the co-author after "feat.".
 * Siblings of the card's other lines, so the kit's rules for the rows view
 * and the compact row reach them.
 */
function Credits({
  project: { company, feat },
  copy,
}: {
  project: Pick<Project, "company" | "feat">;
  copy: ProjectCardCopy;
}) {
  return (
    <>
      {company && <Feat {...company} newTab={copy.newTab} />}
      {feat && <Feat {...feat} prefix={copy.feat} newTab={copy.newTab} />}
    </>
  );
}

/**
 * A project in the kit's Card (canvas, Work-D, M-Work and Main): the number
 * with the featured star, the meta, the picture, the title, the
 * description, the stack, the company and the co-author. The rows view adds
 * the facts and the Live / Code buttons with their signs, and on a phone
 * becomes the kit's compact row. With a case page the title is the kit's stretched link over
 * the whole card — the company, the co-author and the buttons stay links of
 * their own above it; without one the title is text and the kit keeps the hover marks
 * off the card. The picture is the cover, its `alt` empty as the title
 * beside it names the project; without one, the scheme of the project's
 * type, hidden from a screen reader as the meta row names the type.
 */
export function ProjectCard({
  project,
  variant,
  meta,
  heading: Heading,
  index,
  href,
  eager = false,
  copy,
}: ProjectCardProps) {
  const row = variant === "row";
  const stack = project.stack.join(" · ");
  const links = [
    { href: project.links.live, label: copy.live, glyph: <LiveGlyph /> },
    { href: project.links.demo, label: copy.demo, glyph: <LiveGlyph /> },
    {
      href: project.links.code,
      label: copy.code,
      glyph: project.links.code ? codeGlyph(project.links.code) : null,
    },
  ].filter(
    (link): link is { href: string; label: string; glyph: ReactNode } =>
      !!link.href,
  );

  const metaRow = (
    <span className="mk-card-meta">
      <span className="inline-flex items-center gap-2">
        <span className="mk-card-no">{projectNumber(project.number)}</span>
        {project.featured && (
          <span className="mk-star">
            <Star fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
            <span className="mk-sr">{copy.featured}</span>
          </span>
        )}
      </span>
      <span>{meta}</span>
    </span>
  );
  const media = project.cover ? (
    <span className="mk-card-media">
      {/* A first-screen cover shows as it arrives: a fade would hold back
          the page's largest paint. */}
      {eager ? (
        <Image
          src={project.cover}
          alt=""
          fill
          sizes={coverSizes[variant]}
          loading="eager"
        />
      ) : (
        <FadeImage
          src={project.cover}
          alt=""
          fill
          sizes={coverSizes[variant]}
          loading="lazy"
        />
      )}
    </span>
  ) : (
    <span className="mk-card-media" aria-hidden="true">
      <CoverScheme type={project.types[0]} />
    </span>
  );
  const title = (
    <Heading className="mk-card-title">
      {href ? (
        <Link className="mk-stretch" href={href}>
          {project.name}
        </Link>
      ) : (
        project.name
      )}
    </Heading>
  );
  // The card's short text when the project has one; the case page and
  // JSON-LD keep the full description.
  const text = (
    <p className="mk-card-text">{project.summary ?? project.description}</p>
  );
  // The stagger index is per card: no utility can carry it.
  const style = { "--i": index } as CSSProperties;

  if (!row) {
    return (
      <article className="mk-card mk-glass" style={style}>
        {metaRow}
        {media}
        {title}
        {text}
        {/* The stack and the credits at the card's foot, so a row of cards
            lines them up whatever the text's length (owner, 2026-11-29). */}
        <span className="mk-card-stack mt-auto">{stack}</span>
        <Credits project={project} copy={copy} />
      </article>
    );
  }

  return (
    <article className="mk-card mk-glass mk-card-row" style={style}>
      {media}
      <div className="mk-card-body">
        {metaRow}
        {title}
        {text}
        <dl className="mk-facts">
          <dt>{copy.role}</dt>
          <dd>{project.role}</dd>
          <dt>{copy.stack}</dt>
          <dd className="text-peri">{stack}</dd>
          <dt>{copy.when}</dt>
          <dd>{project.year}</dd>
        </dl>
        {/* The compact row on a phone shows the stack instead of the facts. */}
        <span className="mk-card-stack sm:hidden">{stack}</span>
        <Credits project={project} copy={copy} />
        {links.length > 0 && (
          // The kit hides `.mk-card-above` in the compact row: a display
          // utility on it would bring the buttons back, so the row is inside.
          <div className="mk-card-above">
            <div className="flex flex-wrap gap-2.5">
              {links.map((link) => (
                <ExternalLink
                  key={link.label}
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                  })}
                  href={link.href}
                  newTab={copy.newTab}
                >
                  {link.glyph}
                  {link.label}
                </ExternalLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
