// Render a question card to PNG:
//   node scripts/pictures/templates/question-card/render.mjs <file.html> [out.png]
// A 1737×906 CSS px canvas at deviceScaleFactor 2 → a 3474×1812 PNG.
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
  await page.evaluate(() => document.fonts.ready);
  // No line of the card may run past its right edge
  const overflow = await page.$$eval(".card .q, .card .t, .card .d", (lines) =>
    lines
      .filter((line) => line.offsetLeft + line.offsetWidth > 672)
      .map((line) => line.textContent),
  );
  if (overflow.length) {
    console.warn("Lines wider than the card:", overflow);
  }
  await page.screenshot({ path: out });
  console.log("→", out);
} finally {
  await browser.close();
}
