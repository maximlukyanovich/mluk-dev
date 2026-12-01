// Render a chat panel to PNG:
//   node scripts/pictures/templates/chat-panel/render.mjs <file.html> [out.png]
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
  await page.goto(pathToFileURL(src).href);
  await page.evaluate(() => document.fonts.ready);
  const height = await page.evaluate(() =>
    parseInt(getComputedStyle(document.body).height),
  );
  await page.setViewportSize({ width: 1052, height });
  // The input field must not cover the reply's last block
  const overlap = await page.evaluate(() => {
    const input = document.querySelector(".input")?.getBoundingClientRect();
    const last = [...document.querySelectorAll(".reply > *")]
      .pop()
      ?.getBoundingClientRect();
    return input && last && last.bottom > input.top - 20;
  });
  if (overlap) {
    console.warn("The reply runs under the input field: raise the body height");
  }
  await page.screenshot({ path: out });
  console.log("→", out);
} finally {
  await browser.close();
}
