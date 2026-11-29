import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { dictionaryFor } from "@/shared/i18n/dictionaries";

import { testProject } from "../lib/test-projects";
import { ProjectBadge, ProjectRibbon } from "./project-ribbon";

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

// What `findMentioned` gives (its own test in `content.test.ts`): a project,
// null for an unpublished one, an error for a slug the content lacks.
vi.mock("../lib/content", () => ({
  mentionedProject: (_locale: string, slug: string) => {
    if (slug === "hidden") return null;
    const project = [withCase, withoutCase].find((item) => item.slug === slug);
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

  it("shows the cover only when the project has one", () => {
    expect(ribbon(["with-case"])).toMatch(/<img [^>]*alt=""/);
    expect(ribbon(["without-case"])).not.toContain("<img");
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

  it("is not drawn for an unpublished project", () => {
    expect(badge("hidden")).toBe("");
  });

  it("refuses an unknown project", () => {
    expect(() => badge("nope")).toThrow('Unknown project "nope"');
  });
});
