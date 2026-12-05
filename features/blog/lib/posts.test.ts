import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { locales } from "@/shared/i18n/locales";

import {
  buildPosts,
  countTags,
  getPost,
  getPosts,
  postLocales,
  postsDir,
  readPostSources,
  referenceSlug,
  templateDir,
  type PostSource,
} from "./posts";
import { testPost } from "./test-posts";

const frontmatter = (title: string, date = "2026-11-18", tags = "[mdx]") =>
  `---\ntitle: ${title}\ndescription: About ${title}.\ndate: ${date}\ntags: ${tags}\n---\n\n`;

let dir: string | undefined;

function tree(files: Record<string, string>): string {
  dir = mkdtempSync(path.join(tmpdir(), "posts-"));
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(dir, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  return dir;
}

afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = undefined;
});

describe("readPostSources", () => {
  it("reads each locale file of each post folder, leaving images, `_` and `.` folders alone", () => {
    const root = tree({
      "hello/en.mdx": frontmatter("Hello"),
      "hello/ru.mdx": frontmatter("Привет"),
      "hello/shot.png": "png",
      "README.txt": "not a post",
      "_template/en.mdx": frontmatter("Template"),
      ".obsidian/Notes.mdx": "not a post",
    });
    const sources = readPostSources(root);
    expect(
      sources.map(({ slug, locale }) => `${slug}/${locale}`).sort(),
    ).toEqual(["hello/en", "hello/ru"]);
  });

  it("is empty when the folder is gone", () => {
    expect(
      readPostSources(path.join(tmpdir(), "no-such-posts-folder")),
    ).toEqual([]);
  });

  it.each(["page", "tag"])(
    "rejects the reserved slug %s, naming the folder",
    (slug) => {
      const root = tree({ [`${slug}/en.mdx`]: frontmatter("X") });
      expect(() => readPostSources(root)).toThrow(
        new RegExp(`${slug}: .*reserved`),
      );
    },
  );

  it("rejects a folder name that is not a URL slug", () => {
    const root = tree({ "Hello World/en.mdx": frontmatter("X") });
    expect(() => readPostSources(root)).toThrow(/Hello World: /);
  });

  it("rejects a file that is not named after a locale", () => {
    const root = tree({ "hello/de.mdx": frontmatter("X") });
    expect(() => readPostSources(root)).toThrow(/de\.mdx: .*locale/);
  });
});

describe("buildPosts", () => {
  const source = (
    slug: string,
    locale: "en" | "ru",
    text: string,
  ): PostSource => ({
    slug,
    locale,
    file: `content/posts/${slug}/${locale}.mdx`,
    source: text,
  });

  it("computes excerpt, reading time and sections, newest first", () => {
    const posts = buildPosts([
      source("old", "en", frontmatter("Old", "2026-01-01") + "Old text."),
      source(
        "new",
        "en",
        frontmatter("New", "2026-11-18") + "New text.\n\n## One\n\n## Two",
      ),
    ]);
    expect(posts.map((p) => p.slug)).toEqual(["new", "old"]);
    expect(posts[0]).toMatchObject({
      title: "New",
      date: "2026-11-18",
      excerpt: "New text.",
      readingTime: 1,
      headings: [
        { id: "one", text: "One" },
        { id: "two", text: "Two" },
      ],
    });
  });

  it("rejects a duplicate post, naming both files", () => {
    const twice = source("hello", "en", frontmatter("Hello"));
    expect(() => buildPosts([twice, twice])).toThrow(
      /hello\/en\.mdx: duplicates .*hello\/en\.mdx/,
    );
  });

  it("names the file of bad frontmatter", () => {
    expect(() =>
      buildPosts([source("hello", "en", frontmatter("Hello", "18.11.2026"))]),
    ).toThrow(/^content\/posts\/hello\/en\.mdx: /);
  });

  // Unquoted, YAML's timestamp type would read it as 2 March.
  it("rejects an impossible unquoted date", () => {
    expect(() =>
      buildPosts([source("hello", "en", frontmatter("Hello", "2026-02-30"))]),
    ).toThrow(/YYYY-MM-DD/);
  });

  it("finds the cover in the post's folder, or names the file", () => {
    const root = tree({ "hello/flow.webp": "webp" });
    const at = (cover: string): PostSource => ({
      ...source("hello", "en", ""),
      file: path.join(root, "hello", "en.mdx"),
      source: `---\ntitle: Hello\ndescription: About.\ndate: 2026-11-18\ntags: [mdx]\ncover: ${cover}\n---\n\nText.`,
    });
    expect(buildPosts([at("./flow.webp")])[0]).toMatchObject({
      cover: "flow.webp",
    });
    expect(() => buildPosts([at("./missing.webp")])).toThrow(
      /hello\/en\.mdx: .*cover.*missing\.webp/,
    );
  });

  it("names the file of a body that is not valid MDX", () => {
    expect(() =>
      buildPosts([source("hello", "en", frontmatter("Hello") + "<Figure")]),
    ).toThrow(/^content\/posts\/hello\/en\.mdx: /);
  });
});

describe("countTags", () => {
  it("puts the most used first, then alphabetically", () => {
    const posts = [
      testPost("a", "en", ["mdx", "next"]),
      testPost("b", "en", ["next", "css"]),
      testPost("c", "en", ["astro"]),
    ];
    expect(countTags(posts)).toEqual([
      { tag: "next", count: 2 },
      { tag: "astro", count: 1 },
      { tag: "css", count: 1 },
      { tag: "mdx", count: 1 },
    ]);
  });
});

describe("the reference post", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is served by its slug under next dev, in every locale it has", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(getPost("ru", referenceSlug)?.slug).toBe("_elements");
    expect(postLocales(referenceSlug)).toEqual(["en", "ru"]);
  });

  it("stays out of the list under next dev", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(getPosts("en").map(({ slug }) => slug)).not.toContain(referenceSlug);
  });

  it("is no page of a build", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(getPost("en", referenceSlug)).toBeUndefined();
    expect(postLocales(referenceSlug)).toEqual([]);
  });
});

describe("content/posts", () => {
  it("parses: every post in the repository is valid", () => {
    expect(() => buildPosts(readPostSources(postsDir))).not.toThrow();
  });

  it("keeps a valid template in every locale", () => {
    const sources = locales.map((locale) => {
      const file = path.join(templateDir, `${locale}.mdx`);
      return {
        slug: "template",
        locale,
        file,
        source: readFileSync(file, "utf8"),
      };
    });
    expect(() => buildPosts(sources)).not.toThrow();
  });

  it("keeps every unpublished folder's files valid (`_elements`)", () => {
    // `readPostSources` skips a folder starting with `_`, so the test above
    // does not see the reference post; the build still compiles its MDX.
    const sources = readdirSync(postsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith("_"))
      .flatMap((entry) =>
        locales.flatMap((locale) => {
          const file = path.join(postsDir, entry.name, `${locale}.mdx`);
          if (!existsSync(file)) return [];
          const source = readFileSync(file, "utf8");
          return [{ slug: entry.name.slice(1), locale, file, source }];
        }),
      );
    expect(sources.map((s) => path.relative(postsDir, s.file))).toContain(
      path.join("_elements", "en.mdx"),
    );
    expect(() => buildPosts(sources)).not.toThrow();
  });

  it("keeps every image at 1 MB or less", () => {
    const tooBig: string[] = [];
    const walk = (folder: string) => {
      for (const entry of readdirSync(folder, { withFileTypes: true })) {
        const file = path.join(folder, entry.name);
        if (entry.isDirectory()) walk(file);
        else if (
          /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(entry.name) &&
          statSync(file).size > 1024 * 1024
        ) {
          tooBig.push(file);
        }
      }
    };
    walk(path.join(process.cwd(), "content"));
    expect(tooBig).toEqual([]);
  });
});
