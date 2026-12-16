// Render a picture of the new look to PNG, for a check or a post cover:
//   node scripts/pictures/templates/claude-code/render.mjs <file.html> [out.png]
// 1052 CSS px wide, as tall as the body's style="height:…", deviceScaleFactor 2.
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
    viewport: { width: 1052, height: 800 },
    deviceScaleFactor: 2,
  });
  // claude-code.js names what does not fit
  page.on("console", (message) => console.warn(message.text()));
  await page.goto(pathToFileURL(src).href);
  const height = await page.evaluate(() =>
    parseInt(getComputedStyle(document.body).height),
  );
  await page.setViewportSize({ width: 1052, height });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  console.log("→", out);
} finally {
  await browser.close();
}
