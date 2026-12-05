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

import {
  ownLineElements,
  toMarkdown,
  type ExportContext,
} from "./markdown-export";
import { postsDir, readPostSources } from "./posts";

const ctx: ExportContext = {
  origin: "https://mluk.dev",
  canonical: "https://mluk.dev/en/writing/hello",
  title: "Hello",
  lead: "The lead.",
  author: "Maxim Lukyanovich",
  date: "2026-12-04",
  image: async (file) => `/_next/static/media/${path.posix.basename(file)}`,
  mention: (slug) =>
    slug === "hidden"
      ? null
      : { name: `Project ${slug}`, href: `/en/projects/${slug}` },
  post: (slug, section) => ({
    title: `Post ${slug}`,
    href: `/en/writing/${slug}${section ? `#${section}` : ""}`,
    section: section && `Section ${section}`,
  }),
};

/** The text after the header's three blocks (title, lead, source line). */
async function body(source: string): Promise<string> {
  const markdown = await toMarkdown(source, ctx);
  return markdown.split("\n\n").slice(3).join("\n\n");
}

describe("toMarkdown", () => {
  it("starts with the title, the lead and the source line", async () => {
    const markdown = await toMarkdown("---\ntitle: x\n---\n\nText.\n", ctx);
    expect(markdown).toBe(
      [
        "# Hello",
        "The lead.",
        "Maxim Lukyanovich · 2026-12-04 · <https://mluk.dev/en/writing/hello>",
        "Text.\n",
      ].join("\n\n"),
    );
  });

  it("drops the imports and the JSX comments", async () => {
    const out = await body(
      'import shot from "./shot.webp";\n\n{/* a note to myself */}\n\nText {/* inline */} here.\n',
    );
    expect(out).toBe("Text  here.\n");
  });

  it("turns a Figure into a picture with an absolute URL and its caption", async () => {
    const out = await body(
      [
        'import shot from "./shot.en.webp";',
        "",
        '<Figure src={shot} alt="The home page" caption="Click to zoom." />',
      ].join("\n"),
    );
    expect(out).toBe(
      "![The home page](https://mluk.dev/_next/static/media/shot.en.webp)\n\n_Click to zoom._\n",
    );
  });

  it("leaves a Figure without a caption as the picture alone", async () => {
    const out = await body(
      'import shot from "./shot.png";\n\n<Figure src={shot} alt="A" />\n',
    );
    expect(out).toBe("![A](https://mluk.dev/_next/static/media/shot.png)\n");
  });

  it("fails on a Figure whose src is not an imported picture", async () => {
    await expect(body('<Figure src="/x.png" alt="A" />\n')).rejects.toThrow(
      /<Figure>/,
    );
    await expect(body('<Figure src={other} alt="A" />\n')).rejects.toThrow(
      /imports/,
    );
  });

  it("turns a Project into a link: its name, or its own words", async () => {
    const out = await body(
      'See <Project slug="site" /> and <Project slug="tools">my tools</Project>.\n',
    );
    expect(out).toBe(
      "See [Project site](https://mluk.dev/en/projects/site) and [my tools](https://mluk.dev/en/projects/tools).\n",
    );
  });

  it("turns a ProjectCard into a link of its own, or nothing", async () => {
    const out = await body(
      [
        "Done this way:",
        "",
        '<ProjectCard slug="site" />',
        "",
        '<ProjectCard slug="hidden" />',
      ].join("\n"),
    );
    expect(out).toBe(
      "Done this way:\n\n[Project site](https://mluk.dev/en/projects/site)\n",
    );
  });

  it("turns a Post in a sentence into a link to the post or its section", async () => {
    const out = await body(
      'See <Post slug="one" /> and <Post slug="two" section="cost" />.\n',
    );
    expect(out).toBe(
      "See [Post one](https://mluk.dev/en/writing/one) and [Post two](https://mluk.dev/en/writing/two#cost).\n",
    );
  });

  it("turns a PostCard into a link of its own, naming the section", async () => {
    const out = await body(
      [
        "In the post:",
        "",
        '<PostCard slug="one" />',
        "",
        '<PostCard slug="two" section="cost" />',
      ].join("\n"),
    );
    expect(out).toBe(
      [
        "In the post:",
        "",
        "[Post one](https://mluk.dev/en/writing/one)",
        "",
        "[Post two — Section cost](https://mluk.dev/en/writing/two#cost)\n",
      ].join("\n"),
    );
  });

  it("refuses a PostCard inside a sentence", async () => {
    await expect(body('See <PostCard slug="one" />.\n')).rejects.toThrow(
      "must stand on a line of its own",
    );
  });

  it("leaves an unpublished project's words, or nothing", async () => {
    const out = await body(
      'A <Project slug="hidden" />b <Project slug="hidden">words</Project>.\n',
    );
    expect(out).toBe("A b words.\n");
  });

  it("turns a video into a link to its page, with its caption", async () => {
    const out = await body(
      [
        '<YouTube id="aqz-KE-bpKQ" title="Big Buck Bunny" caption="CC BY 3.0" />',
        "",
        '<Vimeo id="1084537" title="On Vimeo" />',
      ].join("\n"),
    );
    expect(out).toBe(
      [
        "[Big Buck Bunny](https://www.youtube.com/watch?v=aqz-KE-bpKQ)",
        "_CC BY 3.0_",
        "[On Vimeo](https://vimeo.com/1084537)\n",
      ].join("\n\n"),
    );
  });

  it("turns a Note into a quote", async () => {
    const out = await body("<Note>\n  A rule **not** to miss.\n</Note>\n");
    expect(out).toBe("> A rule **not** to miss.\n");
  });

  it("makes a path on the site and an anchor absolute, leaves the rest", async () => {
    const out = await body(
      "[next](/en/writing/next), [section](#intro), [docs](https://nextjs.org), [mail](mailto:a@b.c).\n",
    );
    expect(out).toBe(
      "[next](https://mluk.dev/en/writing/next), [section](https://mluk.dev/en/writing/hello#intro), [docs](https://nextjs.org), [mail](mailto:a@b.c).\n",
    );
  });

  it("keeps a code block's language, drops its meta and the diff's removed lines", async () => {
    const out = await body(
      [
        '```ts title="a.ts" {2} nocollapse',
        'const theme = "light"; // [!code --]',
        'const theme = "dark"; // [!code ++]',
        "# not a mark",
        "```",
      ].join("\n"),
    );
    expect(out).toBe('```ts\nconst theme = "dark";\n# not a mark\n```\n');
  });

  it("keeps footnotes and tables", async () => {
    const out = await body(
      [
        "A claim.[^1]",
        "",
        "| A | B |",
        "| :- | :-: |",
        "| 1 | 2 |",
        "",
        "[^1]: The source.",
      ].join("\n"),
    );
    expect(out).toContain("A claim.[^1]");
    expect(out).toContain("| :- | :-: |");
    expect(out).toContain("[^1]: The source.");
  });

  it("fails on an element without a Markdown form", async () => {
    await expect(body("<Chart data={x} />\n")).rejects.toThrow(
      "<Chart> has no Markdown form",
    );
    await expect(body("A <kbd>key</kbd>.\n")).rejects.toThrow("<kbd>");
  });

  it("fails on an expression and on an import that is not a picture", async () => {
    await expect(body("{1 + 1}\n")).rejects.toThrow(/expression/);
    await expect(
      body('import { a } from "./a.js";\n\nText.\n'),
    ).rejects.toThrow(/imports only a picture/);
  });
});

/** The output without its code, block or inline: it may hold code that looks like JSX. */
const prose = (markdown: string) =>
  markdown.replace(/^```[\s\S]*?^```$/gm, "").replace(/`[^`\n]*`/g, "");

describe("toMarkdown on the real posts", () => {
  // Every post in every locale, and `_elements` — every element a post can use.
  const sources = [
    ...readPostSources(postsDir),
    ...["en", "ru"].map((locale) => {
      const file = path.join(postsDir, "_elements", `${locale}.mdx`);
      return { file, source: readFileSync(file, "utf8") };
    }),
  ];

  it.each(
    sources.map(({ file, source }) => [path.relative(postsDir, file), source]),
  )(
    "%s converts with no JSX, import or relative link left",
    async (_name, source) => {
      const markdown = await toMarkdown(source, ctx);
      const text = prose(markdown);
      expect(text).not.toMatch(/^import /m);
      expect(text).not.toMatch(/<[A-Z][A-Za-z]*[\s/>]/);
      expect(text).not.toContain("{/*");
      expect(text).not.toContain("[!code");
      for (const [, url] of text.matchAll(/\]\(([^)\s]+)/g)) {
        expect(url).toMatch(/^(https:\/\/|mailto:)/);
      }
    },
  );
});

describe("a case's own-line elements", () => {
  // A post's are checked by its Markdown copy above; a case has no copy, so
  // a card or a figure inside one of its sentences would render a block
  // inside a `<p>`. Every case folder, the template included.
  const casesDir = path.join(process.cwd(), "content", "projects");
  const files = readdirSync(casesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .flatMap((folder) =>
      locales.map((locale) =>
        path.join(casesDir, folder.name, `${locale}.mdx`),
      ),
    )
    .filter((file) => existsSync(file));
  const mdx = unified()
    .use(remarkParse)
    .use(remarkFrontmatter)
    .use(remarkMdx)
    .use(remarkGfm);

  it("reads the cases", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files.map((file) => [path.relative(casesDir, file), file]))(
    "%s stands each on a line of its own",
    (_name, file) => {
      const inSentence: string[] = [];
      visit(mdx.parse(readFileSync(file, "utf8")) as Root, (node) => {
        if (
          node.type === "mdxJsxTextElement" &&
          node.name &&
          ownLineElements.has(node.name)
        ) {
          inSentence.push(
            `<${node.name}> on line ${node.position?.start.line}`,
          );
        }
      });
      expect(inSentence).toEqual([]);
    },
  );
});
