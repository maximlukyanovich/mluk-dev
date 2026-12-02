import type { Nodes, Root, RootContent } from "mdast";

/** Long enough for the four lines a blog card shows. */
export const excerptLength = 280;

/** A project's name in the post's locale by its slug; undefined when unknown. */
export type ProjectName = (slug: string) => string | undefined;

/** Inline nodes that are not prose: JSX, expressions, images, note marks. */
const skippedInline = new Set([
  "footnoteReference",
  "image",
  "imageReference",
  "html",
  "mdxJsxTextElement",
  "mdxTextExpression",
]);

/**
 * `<Project slug>` in a sentence reads as the project's name, its slug when
 * the name is unknown: the page draws it as a badge, so the words stay whole.
 * `<Project slug>words</Project>` reads as its words, as the page shows them.
 */
function projectMention(node: Nodes, name: ProjectName): string | undefined {
  if (node.type !== "mdxJsxTextElement" || node.name !== "Project") return;
  if (node.children.length)
    return node.children.map((child) => inlineText(child, name)).join("");
  const slug = node.attributes.find(
    (attribute) =>
      attribute.type === "mdxJsxAttribute" && attribute.name === "slug",
  )?.value;
  return typeof slug === "string" ? (name(slug) ?? slug) : undefined;
}

function inlineText(node: Nodes, name: ProjectName): string {
  const mention = projectMention(node, name);
  if (mention !== undefined) return mention;
  if (skippedInline.has(node.type)) return "";
  if (node.type === "break") return "\n";
  // A soft wrap in the source is a space on the page.
  if (node.type === "text") return node.value.replace(/\s*\n\s*/g, " ");
  if (node.type === "inlineCode") return node.value;
  if ("children" in node)
    return node.children.map((child) => inlineText(child, name)).join("");
  return "";
}

/** The prose blocks in reading order: paragraphs, also inside lists and quotes. */
function* proseBlocks(
  nodes: readonly RootContent[],
  name: ProjectName,
): Generator<string> {
  for (const node of nodes) {
    if (node.type === "paragraph") {
      const text = inlineText(node, name).trim();
      if (text) yield text;
    } else if (
      node.type === "list" ||
      node.type === "listItem" ||
      node.type === "blockquote"
    ) {
      yield* proseBlocks(node.children, name);
    }
    // Headings, code, tables, JSX blocks, imports and footnote texts are skipped.
  }
}

/** Cuts at the last whole word within `max` and marks the cut with "…". */
function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max + 1);
  const lastSpace = head.search(/\s\S*$/);
  const words = lastSpace > 0 ? head.slice(0, lastSpace) : text.slice(0, max);
  return `${words.replace(/[\s,.;:!?—–-]+$/u, "")}…`;
}

/**
 * The post's opening as plain text: Markdown marks removed, one paragraph
 * per line (blank lines between them collapse to one break), cut at a word.
 * A project named in a sentence reads as its name (`projectName`).
 */
export function excerpt(
  tree: Root,
  max = excerptLength,
  projectName: ProjectName = () => undefined,
): string {
  const lines: string[] = [];
  let length = 0;
  for (const block of proseBlocks(tree.children, projectName)) {
    lines.push(block);
    length += block.length + 1;
    if (length > max) break;
  }
  return cut(lines.join("\n"), max);
}
