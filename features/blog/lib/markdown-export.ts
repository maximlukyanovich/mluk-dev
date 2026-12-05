import type { Code, Nodes, Paragraph, PhrasingContent, Root } from "mdast";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

import { videoUrls, type VideoService } from "./embed";

/** What the Markdown copy of a post needs besides its source. */
export type ExportContext = {
  /** The site's origin, for a root-relative path: `https://mluk.dev`. */
  origin: string;
  /** The post's own absolute URL, for an `#anchor` of the post. */
  canonical: string;
  title: string;
  /** The description, the lead under the title. */
  lead: string;
  author: string;
  /** `YYYY-MM-DD`. */
  date: string;
  /** A picture the post imports (`./shot.webp`): its URL, root-relative or absolute. */
  image: (file: string) => Promise<string>;
  /**
   * `<Project slug>` and `<ProjectCard slug>`: the name and where it leads;
   * null when unpublished.
   */
  mention: (slug: string) => { name: string; href: string } | null;
  /**
   * `<Post>` and `<PostCard>`: the post's title, where it leads and the
   * section's heading; throws on an unknown post or section (`postLink`).
   */
  post: (
    slug: string,
    section?: string,
  ) => { title: string; href: string; section?: string };
};

type JsxElement = Extract<
  Nodes,
  { type: "mdxJsxFlowElement" | "mdxJsxTextElement" }
>;

type Env = {
  ctx: ExportContext;
  /** An imported picture's binding (`shot`) → its absolute URL. */
  pictures: Map<string, string>;
};

// The source is read as the page compiles it — MDX with GFM and frontmatter.
// The result is written without remark-mdx: by then no JSX is left, and its
// serializer would escape every `<` and `{` of plain text.
const parser = unified()
  .use(remarkParse)
  .use(remarkFrontmatter)
  .use(remarkMdx)
  .use(remarkGfm);
const writer = unified().use(remarkGfm).use(remarkStringify, {
  bullet: "-",
  emphasis: "_",
  strong: "*",
  rule: "-",
  fences: true,
  listItemIndent: "one",
});

/** A path on this site and an anchor of the post become absolute. */
function absolute(url: string, ctx: ExportContext): string {
  if (url.startsWith("#")) return ctx.canonical + url;
  if (url.startsWith("/") && !url.startsWith("//")) return ctx.origin + url;
  return url;
}

const text = (value: string): PhrasingContent => ({ type: "text", value });
const paragraph = (children: PhrasingContent[]): Paragraph => ({
  type: "paragraph",
  children,
});
/** The line under a picture or a video, as the page shows it. */
const caption = (value: string | undefined): Paragraph[] =>
  value ? [paragraph([{ type: "emphasis", children: [text(value)] }])] : [];

function describe(node: JsxElement): string {
  return node.name ? `<${node.name}>` : "a JSX fragment";
}

/** A string attribute; an expression (`{…}`) where a string is due fails. */
function attribute(node: JsxElement, name: string): string | undefined {
  const found = node.attributes.find(
    (item) => item.type === "mdxJsxAttribute" && item.name === name,
  );
  if (!found) return undefined;
  if (typeof found.value !== "string") {
    throw new Error(`${describe(node)}: \`${name}\` must be a plain string`);
  }
  return found.value;
}

function required(node: JsxElement, name: string): string {
  const value = attribute(node, name);
  if (value === undefined) {
    throw new Error(`${describe(node)} has no \`${name}\``);
  }
  return value;
}

/** `<Figure src={shot}>`: the picture the binding `shot` imports. */
function picture(node: JsxElement, env: Env): string {
  const found = node.attributes.find(
    (item) => item.type === "mdxJsxAttribute" && item.name === "src",
  );
  const binding =
    found && typeof found.value === "object" && found.value
      ? found.value.value.trim()
      : undefined;
  const url = binding && env.pictures.get(binding);
  if (!url) {
    throw new Error(`<Figure>: \`src\` must name a picture the post imports`);
  }
  return url;
}

function flowOnly(node: JsxElement) {
  if (node.type !== "mdxJsxFlowElement") {
    throw new Error(`${describe(node)} must stand on a line of its own`);
  }
}

const videoServices: Record<string, VideoService> = {
  YouTube: "youtube",
  Vimeo: "vimeo",
};

/**
 * The elements that stand on a line of their own: a block on the page, which
 * a sentence's `<p>` cannot hold. The copy refuses one inside a sentence, and
 * so does the test over every post and case (`markdown-export.test.ts`).
 */
export const ownLineElements: ReadonlySet<string> = new Set([
  "Figure",
  "Note",
  ...Object.keys(videoServices),
  "ProjectCard",
  "PostCard",
]);

/**
 * A post's own element as plain Markdown — the set `mediaComponents` and
 * the route's slots render. Any other element fails: a new component needs
 * its Markdown form here, or the copy would lose it silently.
 */
function element(node: JsxElement, env: Env): Nodes[] {
  const { ctx } = env;
  const children = () => node.children.flatMap((child) => rewrite(child, env));
  if (node.name && ownLineElements.has(node.name)) flowOnly(node);

  if (node.name === "Figure") {
    return [
      paragraph([
        {
          type: "image",
          url: picture(node, env),
          alt: required(node, "alt"),
        },
      ]),
      ...caption(attribute(node, "caption")),
    ];
  }
  if (node.name === "Note") {
    return [{ type: "blockquote", children: children() } as Nodes];
  }
  const service = node.name ? videoServices[node.name] : undefined;
  if (service) {
    const { page } = videoUrls(service, required(node, "id"));
    return [
      paragraph([
        { type: "link", url: page, children: [text(required(node, "title"))] },
      ]),
      ...caption(attribute(node, "caption")),
    ];
  }
  if (node.name === "Project") {
    const link = ctx.mention(required(node, "slug"));
    const words = children() as PhrasingContent[];
    // As the page draws it: the name, or the words, linked; an unpublished
    // project leaves its words, or nothing.
    const inline: PhrasingContent[] = link
      ? [
          {
            type: "link",
            url: absolute(link.href, ctx),
            children: words.length ? words : [text(link.name)],
          },
        ]
      : words;
    if (node.type === "mdxJsxTextElement") return inline;
    return inline.length ? [paragraph(inline)] : [];
  }
  if (node.name === "ProjectCard") {
    const link = ctx.mention(required(node, "slug"));
    // The card on a line of its own; an unpublished project draws none.
    return link
      ? [
          paragraph([
            {
              type: "link",
              url: absolute(link.href, ctx),
              children: [text(link.name)],
            },
          ]),
        ]
      : [];
  }
  if (node.name === "Post" || node.name === "PostCard") {
    const link = ctx.post(required(node, "slug"), attribute(node, "section"));
    const url = absolute(link.href, ctx);
    if (node.name === "Post") {
      // A badge in a sentence: the title, linked, as the page draws it.
      return [{ type: "link", url, children: [text(link.title)] }];
    }
    // The card on a line of its own: its title, and the section it leads to.
    const label = link.section ? `${link.title} — ${link.section}` : link.title;
    return [paragraph([{ type: "link", url, children: [text(label)] }])];
  }
  throw new Error(`${describe(node)} has no Markdown form`);
}

/**
 * Shiki's diff notation (`// [!code --]`, `# [!code ++]`): the line a
 * comment of that mark alone ends, the mark and the comment around it.
 */
const diffComment =
  /\s*(?:\/\/|\/\*|<!--|#|--)\s*\[!code (\+\+|--)\]\s*(?:\*\/|-->)?\s*$/;
const diffMark = /\s*\[!code (\+\+|--)\]/;

/**
 * A code block as the copy button takes it: the language stays, the meta
 * (`title`, highlights, `nocollapse`) goes; a removed line of a diff is
 * left out, an added one loses its mark.
 */
function code(node: Code): Code {
  const lines = node.value.split("\n").flatMap((line) => {
    const match = line.match(diffComment) ?? line.match(diffMark);
    if (!match) return [line];
    if (match[1] === "--") return [];
    return [line.replace(match[0], "").trimEnd()];
  });
  return { type: "code", lang: node.lang, meta: null, value: lines.join("\n") };
}

/** A JSX comment, `{/* … *\/}`: the only expression a post may hold. */
const isComment = (value: string) => /^\s*\/\*[\s\S]*\*\/\s*$/.test(value);

function rewrite(node: Nodes, env: Env): Nodes[] {
  const { ctx } = env;
  switch (node.type) {
    case "yaml":
    case "mdxjsEsm":
      return [];
    case "mdxFlowExpression":
    case "mdxTextExpression":
      if (isComment(node.value)) return [];
      throw new Error(`The expression {${node.value}} has no Markdown form`);
    case "mdxJsxFlowElement":
    case "mdxJsxTextElement":
      return element(node, env);
    case "code":
      return [code(node)];
    case "link":
    case "image":
    case "definition":
      node.url = absolute(node.url, ctx);
      break;
  }
  if ("children" in node) {
    node.children = node.children.flatMap((child) =>
      rewrite(child, env),
    ) as typeof node.children;
  }
  return [node];
}

/** The pictures the post imports: `import shot from "./shot.webp"`. */
function imports(tree: Root): Map<string, string> {
  const found = new Map<string, string>();
  for (const node of tree.children) {
    if (node.type !== "mdxjsEsm") continue;
    for (const statement of node.data?.estree?.body ?? []) {
      const specifiers =
        statement.type === "ImportDeclaration" ? statement.specifiers : [];
      const [specifier] = specifiers;
      if (
        statement.type !== "ImportDeclaration" ||
        specifiers.length !== 1 ||
        specifier.type !== "ImportDefaultSpecifier" ||
        typeof statement.source.value !== "string"
      ) {
        throw new Error(
          `\`${node.value}\`: a post imports only a picture, by its default export`,
        );
      }
      found.set(specifier.local.name, statement.source.value);
    }
  }
  return found;
}

/**
 * A post as plain Markdown for a reader or a language model: the title, the
 * lead and a line with the author, the date and the post's URL, then the
 * text. Its own elements become Markdown (`<Figure>` a picture with its
 * caption, `<Project>` a link, a video a link, `<Note>` a quote), imports
 * and comments are dropped, and every link and picture is absolute.
 */
export async function toMarkdown(
  source: string,
  ctx: ExportContext,
): Promise<string> {
  const tree = parser.parse(source);
  const pictures = new Map(
    await Promise.all(
      [...imports(tree)].map(
        async ([binding, file]) =>
          [binding, absolute(await ctx.image(file), ctx)] as const,
      ),
    ),
  );
  const body = tree.children.flatMap((node) =>
    rewrite(node, { ctx, pictures }),
  );

  const document: Root = {
    type: "root",
    children: [
      { type: "heading", depth: 1, children: [text(ctx.title)] },
      paragraph([text(ctx.lead)]),
      paragraph([
        text(`${ctx.author} · ${ctx.date} · `),
        { type: "link", url: ctx.canonical, children: [text(ctx.canonical)] },
      ]),
      ...(body as Root["children"]),
    ],
  };
  return writer.stringify(document);
}
