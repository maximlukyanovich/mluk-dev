import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { dictionaryFor } from "@/shared/i18n/dictionaries";

import { testProject } from "../lib/test-projects";
import { ProjectBadge, ProjectMention, ProjectRibbon } from "./project-ribbon";

const withCase = testProject(1, "personal", "site", {
  slug: "with-case",
  name: "With case",
  status: "live",
  cover: "/projects/with-case/cover.jpg",
  hasCase: true,
});
const withoutCase = testProject(2, "personal", "product", {
  slug: "without-case",
  name: "Without case",
});
const withThumb = testProject(3, "personal", "product", {
  slug: "with-thumb",
  name: "With thumb",
  cover: "/projects/with-thumb/cover.jpg",
  thumb: "/projects/with-thumb/thumb.png",
});

// What `findMentioned` gives (its own test in `content.test.ts`): a project,
// null for an unpublished one, an error for a slug the content lacks.
vi.mock("../lib/content", () => ({
  mentionedProject: (_locale: string, slug: string) => {
    if (slug === "hidden") return null;
    const project = [withCase, withoutCase, withThumb].find(
      (item) => item.slug === slug,
    );
    if (!project) throw new Error(`Unknown project "${slug}"`);
    return project;
  },
}));

const ribbon = (slugs: string[]) =>
  renderToStaticMarkup(
    <ProjectRibbon
      locale="en"
      slugs={slugs}
      label="Done this way"
      dictionary={dictionaryFor("en")}
    />,
  );
const badge = (slug: string) =>
  renderToStaticMarkup(<ProjectBadge locale="en" slug={slug} />);
const mention = (slug: string, words?: string) =>
  renderToStaticMarkup(
    <ProjectMention locale="en" slug={slug}>
      {words}
    </ProjectMention>,
  );

const hrefs = (html: string) =>
  [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => match[1]);

describe("ProjectRibbon", () => {
  it("links a project to its case, and one without a case to Projects", () => {
    expect(hrefs(ribbon(["with-case", "without-case"]))).toEqual([
      "/en/projects/with-case",
      "/en/projects",
    ]);
  });

  it("shows the type and the status, the type alone without a status", () => {
    const html = ribbon(["with-case", "without-case"]);
    expect(html).toContain('<span class="mk-mini-meta">Website · Live</span>');
    expect(html).toContain('<span class="mk-mini-meta">Product</span>');
  });

  it("shows the cover, and the scheme of the type without one", () => {
    const withCover = ribbon(["with-case"]);
    expect(withCover).toMatch(/<img [^>]*alt=""/);
    expect(withCover).not.toContain("mk-scheme");
    const withoutCover = ribbon(["without-case"]);
    expect(withoutCover).not.toContain("<img");
    expect(withoutCover).toMatch(
      /<svg class="mk-scheme"[^>]*aria-hidden="true"/,
    );
  });

  it("leaves out an unpublished project", () => {
    expect(hrefs(ribbon(["hidden", "without-case"]))).toEqual(["/en/projects"]);
  });

  it("is not drawn when every project is unpublished", () => {
    expect(ribbon(["hidden"])).toBe("");
  });

  it("refuses an unknown project", () => {
    expect(() => ribbon(["nope"])).toThrow('Unknown project "nope"');
  });
});

describe("ProjectBadge", () => {
  it("links like the ribbon", () => {
    expect(hrefs(badge("with-case"))).toEqual(["/en/projects/with-case"]);
    expect(hrefs(badge("without-case"))).toEqual(["/en/projects"]);
  });

  it("takes the project's thumbnail, else its cover, else none", () => {
    const thumbOf = (slug: string) =>
      /<img[^>]*src="([^"]+)"/.exec(badge(slug))?.[1] ?? null;
    expect(thumbOf("with-thumb")).toContain("with-thumb%2Fthumb.png");
    expect(thumbOf("with-case")).toContain("with-case%2Fcover.jpg");
    expect(thumbOf("without-case")).toBeNull();
    expect(badge("without-case")).toContain("mk-badge-plain");
  });

  it("is not drawn for an unpublished project", () => {
    expect(badge("hidden")).toBe("");
  });

  it("refuses an unknown project", () => {
    expect(() => badge("nope")).toThrow('Unknown project "nope"');
  });
});

describe("ProjectMention", () => {
  it("is the badge without words of its own", () => {
    expect(mention("with-case")).toBe(badge("with-case"));
    expect(mention("hidden")).toBe("");
  });

  it("links its words to the case, or to Projects without one", () => {
    expect(mention("with-case", "the site")).toBe(
      '<a href="/en/projects/with-case">the site</a>',
    );
    expect(mention("without-case", "the product")).toBe(
      '<a href="/en/projects">the product</a>',
    );
  });

  it("keeps the words of an unpublished project, unlinked", () => {
    expect(mention("hidden", "a secret")).toBe("a secret");
  });

  it("refuses an unknown project", () => {
    expect(() => mention("nope", "words")).toThrow('Unknown project "nope"');
  });
});
