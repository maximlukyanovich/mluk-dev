// Build the case pictures: each `cases/<library>/<name>.html` — a chat panel
// (templates/chat-panel/recipe.md) — is rendered on the case stage
// (templates/cover/case.html) into `content/projects/<library>/<name>.webp`,
// 1600 px wide at quality 80. The pictures are committed.
//
//   pnpm pictures [case.html…]    every case, or only the given ones
//
// Chromium renders the stage at twice its CSS size, scales it down and encodes
// the WebP itself, so the build needs no image library. Chromium comes from
// Playwright: `pnpm exec playwright install chromium` once per machine.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

import { caseTarget, listCases, panelHeight } from "./lib/cases.mjs";

const root = path.resolve(import.meta.dirname, "..", "..");
const stage = path.join(import.meta.dirname, "templates", "cover", "case.html");
const STAGE_WIDTH = 1244;
// The stage's room around the panel: 56 px above, 72 px below (case.html)
const STAGE_MARGIN = 128;
const OUT_WIDTH = 1600; // the 740 px column at 2x, with room for the zoom
const QUALITY = 0.8;

let jobs;
try {
  const files =
    process.argv.length > 2
      ? process.argv.slice(2).map((file) => path.resolve(file))
      : listCases();
  // Every target and height is read before Chromium starts: a bad case fails
  // the run before anything is written.
  jobs = files.map((file) => ({
    file,
    target: caseTarget(root, file),
    height: panelHeight(readFileSync(file, "utf8"), file),
  }));
} catch (error) {
  console.error(`pictures: ${error.message}`);
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const shooter = await browser.newPage({
    viewport: { width: STAGE_WIDTH, height: 800 },
    deviceScaleFactor: 2,
  });
  const encoder = await browser.newPage();

  for (const { file, target, height } of jobs) {
    await shooter.setViewportSize({
      width: STAGE_WIDTH,
      height: height + STAGE_MARGIN,
    });
    const url = pathToFileURL(stage);
    url.searchParams.set("h", String(height));
    url.searchParams.set("panel", pathToFileURL(file).href);
    await shooter.goto(url.href);
    await shooter.waitForFunction(() => document.querySelector("iframe").src);
    await shooter.waitForLoadState("load");
    for (const frame of shooter.frames()) {
      await frame.evaluate(() => document.fonts.ready);
    }
    await shooter.waitForTimeout(300);
    const png = await shooter.screenshot();

    const webp = await encoder.evaluate(
      async ({ png, width, quality }) => {
        const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
        const bitmap = await createImageBitmap(
          new Blob([bytes], { type: "image/png" }),
        );
        const height = Math.round((bitmap.height * width) / bitmap.width);
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext("2d");
        context.imageSmoothingQuality = "high";
        context.drawImage(bitmap, 0, 0, width, height);
        const blob = await canvas.convertToBlob({
          type: "image/webp",
          quality,
        });
        const out = new Uint8Array(await blob.arrayBuffer());
        let binary = "";
        for (let i = 0; i < out.length; i += 0x8000) {
          binary += String.fromCharCode(...out.subarray(i, i + 0x8000));
        }
        return { data: btoa(binary), width, height };
      },
      { png: png.toString("base64"), width: OUT_WIDTH, quality: QUALITY },
    );

    const buffer = Buffer.from(webp.data, "base64");
    writeFileSync(target, buffer);
    console.log(
      `${path.relative(root, target)} ${webp.width}×${webp.height} ${Math.round(buffer.length / 1024)} KB`,
    );
  }
} finally {
  await browser.close();
}
