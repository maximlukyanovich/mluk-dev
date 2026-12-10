import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Root } from "mdast";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { describe, expect, it } from "vitest";

import { locales } from "@/shared/i18n/locales";
import { jsonShape } from "@/shared/lib/json-shape";

import {
  caseFile,
  casesDir,
  caseTemplateDir,
  findMentioned,
  getProjects,
  loadProjects,
  mentionedProject,
  projectsContent,
} from "./content";
import { testProject } from "./test-projects";
import type { ProjectSource } from "./types";

const publicDir = path.join(process.cwd(), "public");

const mdx = unified()
  .use(remarkParse)
  .use(remarkFrontmatter)
  .use(remarkMdx)
  .use(remarkGfm);

/**
 * Every `<Project>` and `<ProjectCard>` in an MDX file, as the page compiles it: any quotes,
 * any attribute order. A slug that is not a string literal is kept as is,
 * for the test to fail on.
 */
function projectMentions(text: string) {
  const mentions: { slug: unknown; line?: number }[] = [];
  visit(mdx.parse(text) as Root, (node) => {
    if (
      (node.type === "mdxJsxTextElement" ||
        node.type === "mdxJsxFlowElement") &&
      (node.name === "Project" || node.name === "ProjectCard")
    ) {
      const slug = node.attributes.find(
        (attribute) =>
          attribute.type === "mdxJsxAttribute" && attribute.name === "slug",
      );
      mentions.push({ slug: slug?.value, line: node.position?.start.line });
    }
  });
  return mentions;
}

describe("the content", () => {
  it("has the same structure in en and ru", () => {
    expect(jsonShape(projectsContent.ru)).toEqual(
      jsonShape(projectsContent.en),
    );
  });

  it("agrees between en and ru on everything that is not language", () => {
    const fixed = (locale: "en" | "ru") =>
      getProjects(locale).map((project) => ({
        number: project.number,
        slug: project.slug,
        featured: project.featured,
        own: project.own,
        types: project.types,
        status: project.status,
        cover: project.cover,
        thumb: project.thumb,
        links: project.links,
        hasCase: project.hasCase,
        feat: project.feat && {
          href: project.feat.href,
          image: project.feat.image,
        },
        company: project.company && {
          href: project.company.href,
          image: project.company.image,
        },
      }));
    expect(fixed("ru")).toEqual(fixed("en"));
  });

  it("publishes the same projects in en and ru", () => {
    // A hidden project is gone after the loader, so the raw content is read.
    const published = (locale: "en" | "ru") =>
      projectsContent[locale].projects.map(({ slug, published }) => ({
        slug,
        published,
      }));
    expect(published("ru")).toEqual(published("en"));
  });

  it("gives every project its own slug", () => {
    const slugs = getProjects("en").map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("keeps each cover and thumbnail in public/projects/<slug>/, and the file exists", () => {
    for (const locale of locales) {
      for (const { slug, cover, thumb } of getProjects(locale)) {
        for (const image of [cover, thumb]) {
          if (!image) continue;
          expect(image).toMatch(new RegExp(`^/projects/${slug}/[^/]+$`));
          expect(existsSync(path.join(publicDir, image)), image).toBe(true);
        }
      }
    }
  });
});

describe("the cases", () => {
  /** The case folders: every folder but `_template` and an editor's own. */
  const folders = readdirSync(casesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !/^[_.]/.test(entry.name))
    .map((entry) => entry.name);

  it("are found by the loader, in every locale, for the published projects only", () => {
    for (const locale of locales) {
      const published = new Set(
        projectsContent[locale].projects
          .filter((project) => project.published)
          .map((project) => project.slug),
      );
      expect(
        getProjects(locale)
          .filter((project) => project.hasCase)
          .map((project) => project.slug)
          .toSorted(),
      ).toEqual(folders.filter((folder) => published.has(folder)).toSorted());
    }
  });

  it("each name a project of the content, a hidden one included", () => {
    // A hidden project keeps its case ready for the day it is published; a
    // folder that names no project at all is a typo in its slug.
    const slugs = projectsContent.en.projects.map((project) => project.slug);
    for (const folder of folders) expect(slugs).toContain(folder);
  });

  it("are written in every locale or in none", () => {
    for (const folder of folders) {
      for (const locale of locales) {
        expect(
          existsSync(caseFile(folder, locale)),
          `${folder}/${locale}`,
        ).toBe(true);
      }
    }
  });

  it("do not count the template, which has every locale", () => {
    expect(folders).not.toContain("_template");
    for (const locale of locales) {
      expect(existsSync(path.join(caseTemplateDir, `${locale}.mdx`))).toBe(
        true,
      );
    }
  });
});

describe("loadProjects", () => {
  const source: ProjectSource = {
    slug: "a",
    name: "A",
    featured: false,
    own: "personal",
    types: ["oss"],
    status: null,
    stack: [],
    description: "About A.",
    year: "2026",
    role: "Developer",
    team: null,
    cover: null,
    links: { live: null, demo: null, code: null },
    feat: null,
    company: null,
    published: true,
  };
  const noCase = () => false;
  const slugsAndNumbers = (
    projects: readonly { slug: string; number: number }[],
  ) => projects.map(({ slug, number }) => [slug, number]);

  it("numbers the projects by their position, from 1", () => {
    const projects = loadProjects(
      [source, { ...source, slug: "b", status: "live" }],
      "en",
      noCase,
    );
    expect(slugsAndNumbers(projects)).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
    expect(projects[1].status).toBe("live");
  });

  it("numbers a featured project first, wherever the file has it", () => {
    const chronology = [
      source,
      { ...source, slug: "b" },
      { ...source, slug: "c", featured: true },
      { ...source, slug: "d" },
    ];
    expect(slugsAndNumbers(loadProjects(chronology, "en", noCase))).toEqual([
      ["c", 1],
      ["a", 2],
      ["b", 3],
      ["d", 4],
    ]);
    // Unstarred, it returns to its place in the chronology.
    const unstarred = chronology.map((project) => ({
      ...project,
      featured: false,
    }));
    expect(slugsAndNumbers(loadProjects(unstarred, "en", noCase))).toEqual([
      ["a", 1],
      ["b", 2],
      ["c", 3],
      ["d", 4],
    ]);
  });

  it("drops an unpublished project and numbers the rest without a gap", () => {
    const projects = loadProjects(
      [
        source,
        { ...source, slug: "b", published: false },
        { ...source, slug: "c" },
      ],
      "en",
      noCase,
    );
    expect(slugsAndNumbers(projects)).toEqual([
      ["a", 1],
      ["c", 2],
    ]);
    expect(projects.find((project) => project.slug === "b")).toBeUndefined();
    expect(projects[0]).not.toHaveProperty("published");
  });

  it("checks an unpublished project too", () => {
    expect(() =>
      loadProjects(
        [{ ...source, published: false, company: "nowhere" }],
        "en",
        noCase,
      ),
    ).toThrow(/Unknown companies id "nowhere"/);
  });

  it("keeps the types in the content's order", () => {
    const [project] = loadProjects(
      [{ ...source, types: ["site", "oss"] }],
      "en",
      noCase,
    );
    expect(project.types).toEqual(["site", "oss"]);
  });

  it.each([
    [[], /Project a has no type/],
    [["site", "site"], /Project a names a type twice/],
  ])("refuses the types %o", (types, error) => {
    expect(() => loadProjects([{ ...source, types }], "en", noCase)).toThrow(
      error,
    );
  });

  it("accepts a closed project", () => {
    const [project] = loadProjects(
      [{ ...source, status: "closed" }],
      "en",
      noCase,
    );
    expect(project.status).toBe("closed");
  });

  it.each([
    [{ own: "freelance" }, /own of a "freelance"/],
    [{ types: ["oss", "app"] }, /type of a "app"/],
    [{ status: "archived" }, /status of a "archived"/],
  ])("refuses an unknown value: %o", (patch, message) => {
    expect(() => loadProjects([{ ...source, ...patch }], "en", noCase)).toThrow(
      message,
    );
  });

  it("finds the co-author and the company by id, named in the locale", () => {
    const [project] = loadProjects(
      [{ ...source, feat: "artem-lukyanovich", company: "own-products" }],
      "ru",
      noCase,
    );
    expect(project.feat).toEqual({
      name: "Артём Лукьянович",
      href: "https://www.linkedin.com/in/artem-lukyanovich-242a5b227/",
      image: "/credits/artem-lukyanovich.jpg",
    });
    expect(project.company).toEqual({
      name: "Свои продукты",
      href: null,
      image: null,
    });
  });

  it.each([
    [{ feat: "nobody" }, /Unknown people id "nobody"/],
    [{ company: "nowhere" }, /Unknown companies id "nowhere"/],
    // A company is no co-author: each id is looked up in its own kind.
    [{ feat: "secl-group" }, /Unknown people id "secl-group"/],
  ])("refuses an unknown id: %o", (patch, message) => {
    expect(() => loadProjects([{ ...source, ...patch }], "en", noCase)).toThrow(
      message,
    );
  });

  it("keeps the team and the cover as written", () => {
    const [project] = loadProjects(
      [{ ...source, team: "3 people", cover: "/projects/a/cover.jpg" }],
      "en",
      noCase,
    );
    expect(project.team).toBe("3 people");
    expect(project.cover).toBe("/projects/a/cover.jpg");
  });

  it("asks for each slug whether it has a case", () => {
    const asked: string[] = [];
    const projects = loadProjects(
      [source, { ...source, slug: "b" }],
      "en",
      (slug) => {
        asked.push(slug);
        return slug === "b";
      },
    );
    expect(asked).toEqual(["a", "b"]);
    expect(projects.map((project) => project.hasCase)).toEqual([false, true]);
  });
});

describe("findMentioned", () => {
  const source = [
    { slug: "shown", published: true },
    { slug: "hidden", published: false },
  ] as ProjectSource[];
  const projects = [testProject(1, "personal", "oss", { slug: "shown" })];

  it("finds a published project", () => {
    expect(findMentioned(projects, source, "shown")?.slug).toBe("shown");
  });

  it("gives null for an unpublished one", () => {
    expect(findMentioned(projects, source, "hidden")).toBeNull();
  });

  it("refuses a slug the content does not have", () => {
    expect(() => findMentioned(projects, source, "nope")).toThrow(
      'Unknown project "nope"',
    );
  });
});

describe("<Project slug> in the MDX", () => {
  // A post or a case names a project inside a sentence, or under one as its
  // card; the route draws nothing for a hidden project — a hole in the
  // sentence, or a colon with nothing after it. Unpublished folders (`_elements`, the templates) are written
  // as well, so they are read too.
  const contentDir = path.join(process.cwd(), "content");
  const files = ["posts", "projects"].flatMap((section) =>
    readdirSync(path.join(contentDir, section), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
      .flatMap((folder) =>
        locales
          .map((locale) => ({
            locale,
            file: path.join(contentDir, section, folder.name, `${locale}.mdx`),
          }))
          .filter(({ file }) => existsSync(file)),
      ),
  );

  it("reads the posts and the cases", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it("names a project published in the file's locale", () => {
    for (const { locale, file } of files) {
      const text = readFileSync(file, "utf8");
      for (const { slug, line } of projectMentions(text)) {
        const where = `${path.relative(contentDir, file)}:${line}: <Project slug=${typeof slug === "string" ? `"${slug}"` : "{…}"}>`;
        expect(slug, where).toBeTypeOf("string");
        expect(
          () => mentionedProject(locale, slug as string),
          where,
        ).not.toThrow();
        expect(mentionedProject(locale, slug as string), where).not.toBeNull();
      }
    }
  });
});
