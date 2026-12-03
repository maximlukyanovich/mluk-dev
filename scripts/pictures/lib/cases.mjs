// The pictures' sources and where each one is built to; read by build.mjs.
// A case's picture is a chat panel set on the case stage; a post's is a whole
// stage of its own.
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/** `scripts/pictures/cases/` — one folder per project, a panel per picture. */
export const casesDir = path.join(import.meta.dirname, "..", "cases");

/** `scripts/pictures/posts/` — one folder per post, a whole stage per picture. */
export const postsDir = path.join(import.meta.dirname, "..", "posts");

/** Every `<library>/<name>.html` under `dir`, sorted, as absolute paths. */
export function listCases(dir = casesDir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((library) =>
      readdirSync(path.join(dir, library.name))
        .filter((name) => name.endsWith(".html"))
        .map((name) => path.join(dir, library.name, name)),
    )
    .sort();
}

/**
 * The picture a case builds: `cases/<library>/<name>.html` →
 * `content/projects/<library>/<name>.webp`. The project's folder must exist,
 * so a misspelt library fails instead of creating a stray folder.
 */
export function caseTarget(root, file) {
  const library = path.basename(path.dirname(file));
  const dir = path.join(root, "content", "projects", library);
  if (!existsSync(dir)) {
    throw new Error(`${file}: no project content/projects/${library}/`);
  }
  return path.join(dir, `${path.basename(file, ".html")}.webp`);
}

/** Every picture's source: the cases', then the posts'. */
export function listPictures(dirs = [casesDir, postsDir]) {
  return dirs.filter((dir) => existsSync(dir)).flatMap((dir) => listCases(dir));
}

/** Whether a source is a post's picture: `posts/<slug>/<name>.html`. */
export const isPostPicture = (file) =>
  path.basename(path.dirname(path.dirname(file))) === "posts";

/**
 * The picture a post's source builds: `posts/<slug>/<name>.html` →
 * `content/posts/<slug>/<name>.webp`, beside the post that imports it. The
 * post's folder must exist, as a case's project folder must.
 */
export function postTarget(root, file) {
  const slug = path.basename(path.dirname(file));
  const dir = path.join(root, "content", "posts", slug);
  if (!existsSync(dir)) {
    throw new Error(`${file}: no post content/posts/${slug}/`);
  }
  return path.join(dir, `${path.basename(file, ".html")}.webp`);
}

/** Where any source builds to. */
export const pictureTarget = (root, file) =>
  isPostPicture(file) ? postTarget(root, file) : caseTarget(root, file);

/** A post picture's stage in CSS px, from its `<body style="width:Wpx;height:Hpx">`. */
export function stageSize(html, file) {
  const match = html.match(/<body style="width:(\d+)px;height:(\d+)px"/);
  if (!match) {
    throw new Error(
      `${file}: the stage has no <body style="width:…px;height:…px">`,
    );
  }
  return { width: Number(match[1]), height: Number(match[2]) };
}

/** The width of the built picture: 1600 px, the 740 px column at 2x with room
 * for the zoom, or the stage's own `data-out-width` on `<body>` — for a canvas
 * whose detail shows only in the full-size view. Chromium renders the stage at
 * twice its CSS size, so a wider picture would be upscaled. */
export function outWidth(html, stage, file) {
  const match = html.match(/<body [^>]*data-out-width="(\d+)"/);
  if (!match) return 1600;
  const width = Number(match[1]);
  if (width > stage.width * 2) {
    throw new Error(
      `${file}: data-out-width ${width} is over the 2x render, ${stage.width * 2}`,
    );
  }
  return width;
}

/** The panel's height in CSS px, from its `<body style="height:Npx">`. */
export function panelHeight(html, file) {
  const match = html.match(/<body style="height:(\d+)px"/);
  if (!match) {
    throw new Error(`${file}: the panel has no <body style="height:…px">`);
  }
  return Number(match[1]);
}
