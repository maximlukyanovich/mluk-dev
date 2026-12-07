// Render a project's cover into public/projects/<slug>/cover.jpg:
//   node scripts/pictures/covers/render.mjs <slug>
// The source is covers/<slug>/cover.html, a 1200×750 CSS px canvas (16:10,
// the frame of the card and the case page) at deviceScaleFactor 4/3 →
// a 1600×1000 JPEG. JPEG, not WebP: the case page's og:image is the cover
// file as it is, and link previews read JPEG everywhere; next/image serves
// visitors WebP either way.
// A covers/<slug>/thumb.html, when there is one, is a 64 CSS px square at
// deviceScaleFactor 2 → public/projects/<slug>/thumb.png, its background
// transparent: the project's round Badge thumbnail (`thumb` in its content).
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { chromium } from "playwright";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: render.mjs <slug>");
  process.exit(1);
}
const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, slug, "cover.html");
const outDir = path.resolve(here, "../../../public/projects", slug);
const out = path.join(outDir, "cover.jpg");
const thumbSrc = path.join(here, slug, "thumb.html");

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 750 },
    deviceScaleFactor: 4 / 3,
  });
  // The fonts come from Google Fonts: wait for the network to go quiet
  await page.goto(pathToFileURL(src).href, { waitUntil: "networkidle" });
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === "loaded").length;
  });
  if (!fonts) throw new Error("No web font loaded: is the network up?");
  await page.screenshot({ path: out, type: "jpeg", quality: 90 });
  console.log("→", out);

  if (existsSync(thumbSrc)) {
    const thumb = await browser.newPage({
      viewport: { width: 64, height: 64 },
      deviceScaleFactor: 2,
    });
    await thumb.goto(pathToFileURL(thumbSrc).href, { waitUntil: "load" });
    const thumbOut = path.join(outDir, "thumb.png");
    await thumb.screenshot({ path: thumbOut, omitBackground: true });
    console.log("→", thumbOut);
  }
} finally {
  await browser.close();
}
