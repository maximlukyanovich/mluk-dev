// The case pictures' sources and where each one is built to; read by build.mjs.
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/** `scripts/pictures/cases/` — one folder per project, a panel per picture. */
export const casesDir = path.join(import.meta.dirname, "..", "cases");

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

/** The panel's height in CSS px, from its `<body style="height:Npx">`. */
export function panelHeight(html, file) {
  const match = html.match(/<body style="height:(\d+)px"/);
  if (!match) {
    throw new Error(`${file}: the panel has no <body style="height:…px">`);
  }
  return Number(match[1]);
}
