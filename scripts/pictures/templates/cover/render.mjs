// Render a post cover to PNG:
//   node scripts/pictures/templates/cover/render.mjs <file.html> [out.png]
// A 1737×906 CSS px canvas at deviceScaleFactor 2 → a 3474×1812 PNG.
// A case picture is built by `pnpm pictures` instead (scripts/pictures/build.mjs).
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

if (!process.argv[2]) {
  console.error("usage: render.mjs <file.html> [out.png]");
  process.exit(1);
}
const src = path.resolve(process.argv[2]);
const out = process.argv[3] ?? src.replace(/\.html$/, ".png");

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1737, height: 906 },
    deviceScaleFactor: 2,
  });
  await page.goto(pathToFileURL(src).href);
  for (const frame of page.frames()) {
    await frame.evaluate(() => document.fonts.ready);
  }
  await page.waitForTimeout(300);
  // The centre must sit inside the canvas with margins of at least 20 px
  const centre = await page.evaluate(() =>
    document.querySelector(".center")?.getBoundingClientRect().toJSON(),
  );
  if (
    centre &&
    (centre.left < 20 || centre.right > 1717 || centre.bottom > 886)
  ) {
    console.warn("The centre does not fit:", centre);
  }
  await page.screenshot({ path: out });
  console.log("→", out);
} finally {
  await browser.close();
}
