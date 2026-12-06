import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import en from "@/shared/i18n/dictionaries/en.json";

import { testProject } from "../lib/test-projects";
import type { Project } from "../lib/types";
import { ProjectCard } from "./project-card";

const copy = { ...en.projects, newTab: en.site.newTab };

const render = (
  project: Project,
  href: string | null,
  variant: "grid" | "row" = "grid",
  eager?: boolean,
) =>
  renderToStaticMarkup(
    <ProjectCard
      project={project}
      variant={variant}
      meta="Personal · Product"
      heading="h2"
      index={0}
      href={href}
      eager={eager}
      copy={copy}
    />,
  );

const anchors = (html: string) => html.match(/<a [^>]*>/g) ?? [];

describe("ProjectCard", () => {
  it("makes the title a stretched link only with a case page", () => {
    const project = testProject(1, "personal", "product");
    const linked = render(project, "/en/projects/project-1");
    expect(linked).toMatch(
      /<h2 class="mk-card-title"><a class="mk-stretch" href="\/en\/projects\/project-1">Project 1<\/a><\/h2>/,
    );

    const plain = render(project, null);
    expect(plain).toContain('<h2 class="mk-card-title">Project 1</h2>');
    expect(plain).not.toContain("mk-stretch");
  });

  it.each(["grid", "row"] as const)(
    "shows the summary when there is one, the description otherwise (%s)",
    (variant) => {
      const project = testProject(1, "personal", "product");
      expect(render(project, null, variant)).toContain(
        '<p class="mk-card-text">About project 1.</p>',
      );

      const html = render({ ...project, summary: "In short." }, null, variant);
      expect(html).toContain('<p class="mk-card-text">In short.</p>');
      expect(html).not.toContain("About project 1.");
    },
  );

  it("shows the cover in place of the placeholder", () => {
    const placeholder = render(testProject(1, "personal", "product"), null);
    expect(placeholder).not.toContain("<img");
    expect(placeholder).toContain('class="mk-scheme"');

    for (const variant of ["grid", "row"] as const) {
      const html = render(
        testProject(1, "personal", "product", {
          cover: "/projects/project-1/cover.jpg",
        }),
        null,
        variant,
      );
      expect(html).toMatch(/<img [^>]*alt=""/);
      expect(html).toContain("cover.jpg");
      expect(html).not.toContain("mk-scheme");
    }
  });

  it("draws the scheme of the project's type without a cover", () => {
    const drawings = (["product", "site", "oss"] as const).map((type) => {
      const html = render(testProject(1, "personal", type), null, "row");
      expect(html).toMatch(
        /<span class="mk-card-media" aria-hidden="true"><svg class="mk-scheme"/,
      );
      return html.match(/<svg class="mk-scheme"[^]*?<\/svg>/)?.[0];
    });
    expect(new Set(drawings).size).toBe(3);
  });

  it("loads the cover lazily unless the card is in the first screen", () => {
    const project = testProject(1, "personal", "product", {
      cover: "/projects/project-1/cover.jpg",
    });
    expect(render(project, null)).toContain('loading="lazy"');
    expect(render(project, null, "grid", true)).not.toContain('loading="lazy"');
  });

  it("keeps the co-author and the buttons links of their own", () => {
    const project = testProject(1, "personal", "product", {
      links: {
        live: "https://example.com",
        demo: null,
        code: "https://github.com/x/y",
      },
      feat: { name: "Ann", href: "https://ann.example", image: null },
    });
    const html = render(project, "/en/projects/project-1", "row");
    const links = anchors(html);
    expect(links).toHaveLength(4);
    expect(links.filter((a) => a.includes("mk-stretch"))).toHaveLength(1);
    // Every other link sits in a block the kit lifts above the stretched one.
    expect(html).toMatch(/class="mk-feat"[^]*href="https:\/\/ann\.example"/);
    expect(html).toMatch(
      /class="mk-card-above"[^]*href="https:\/\/example\.com"[^]*href="https:\/\/github\.com\/x\/y"/,
    );
  });

  it("links a demo as Demo between Live and Code, above the stretched link", () => {
    const project = testProject(1, "personal", "product", {
      links: {
        live: null,
        demo: "https://demo.example",
        code: "https://github.com/x/y",
      },
    });
    const html = render(project, "/en/projects/project-1", "row");
    expect(html).toMatch(
      /class="mk-card-above"[^]*href="https:\/\/demo\.example"[^>]*>[^]*?Demo[^]*href="https:\/\/github\.com\/x\/y"/,
    );
    expect(html).not.toContain(`>${en.projects.live}<`);
  });

  const acme = { name: "Acme", href: "https://acme.example", image: null };
  const ann = { name: "Ann", href: null, image: "/credits/ann.jpg" };
  it.each(["grid", "row"] as const)(
    "shows the company without a prefix, linked to its site (%s)",
    (variant) => {
      const html = render(
        testProject(1, "commercial", "product", { company: acme }),
        null,
        variant,
      );
      expect(html).toContain(
        '<span class="mk-feat"><a href="https://acme.example"',
      );
      expect(html).not.toContain(copy.feat);
    },
  );

  it.each(["grid", "row"] as const)(
    "shows both the company and the co-author, the company first (%s)",
    (variant) => {
      const html = render(
        testProject(1, "commercial", "product", { company: acme, feat: ann }),
        null,
        variant,
      );
      const company = html.indexOf(
        '<span class="mk-feat"><a href="https://acme.example"',
      );
      const coAuthor = html.indexOf(
        `<span class="mk-feat">${copy.feat} <span class="mk-feat-name">`,
      );
      expect(company).toBeGreaterThan(-1);
      expect(coAuthor).toBeGreaterThan(company);
      expect(html).toContain('class="mk-avatar"');
    },
  );
});
