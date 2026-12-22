// Build the content pictures, 1600 px wide at quality 80 (a post's stage may
// name its own width, rendered finer when it needs: lib/cases.mjs, outWidth
// and renderScale); they are committed.
// - A case's `cases/<library>/<name>.html` — a Claude Code panel
//   (templates/claude-code/recipe.md; the older ones templates/chat-panel/) —
//   is rendered on the case stage (templates/cover/case.html) into
//   `content/projects/<library>/<name>.webp`.
// - A post's `posts/<slug>/<name>.html` is a whole stage
//   (templates/cover/post.css, templates/flow/) rendered at its own size into
//   `content/posts/<slug>/<name>.webp`.
//
//   pnpm pictures [source.html…]    every picture, or only the given ones
//
// Chromium renders the stage at twice its CSS size, scales it down and encodes
// the WebP itself, so the build needs no image library. A template's console
// warning — a panel that does not fit (templates/claude-code/claude-code.js) —
// is printed with its source's name. Chromium comes from Playwright:
// `pnpm exec playwright install chromium` once per machine.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

import {
  isPostPicture,
  listPictures,
  outWidth,
  panelHeight,
  pictureTarget,
  renderScale,
  stageSize,
} from "./lib/cases.mjs";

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
      : listPictures();
  // Every target and size is read before Chromium starts: a bad source fails
  // the run before anything is written.
  jobs = files.map((file) => {
    const html = readFileSync(file, "utf8");
    if (!isPostPicture(file)) {
      return {
        file,
        target: pictureTarget(root, file),
        height: panelHeight(html, file),
        width: OUT_WIDTH,
      };
    }
    const stage = stageSize(html, file);
    return {
      file,
      target: pictureTarget(root, file),
      stage,
      width: outWidth(html, stage, file),
    };
  });
} catch (error) {
  console.error(`pictures: ${error.message}`);
  process.exit(1);
}

const browser = await chromium.launch();
try {
  // One page per device scale: 2x, finer for a picture wider than that.
  const shooters = new Map();
  let current;
  const shooterAt = async (scale) => {
    if (!shooters.has(scale)) {
      const page = await browser.newPage({
        viewport: { width: STAGE_WIDTH, height: 800 },
        deviceScaleFactor: scale,
      });
      // A frame's console reaches its page: the panel's iframe included.
      page.on("console", (message) => {
        if (message.type() === "warning") {
          console.warn(`${path.relative(root, current)}: ${message.text()}`);
        }
      });
      shooters.set(scale, page);
    }
    return shooters.get(scale);
  };
  const encoder = await browser.newPage();

  for (const { file, target, height, stage: own, width } of jobs) {
    current = file;
    const shooter = await shooterAt(
      renderScale(width, own ? own.width : STAGE_WIDTH),
    );
    if (own) {
      await shooter.setViewportSize(own);
      await shooter.goto(pathToFileURL(file).href);
    } else {
      await shooter.setViewportSize({
        width: STAGE_WIDTH,
        height: height + STAGE_MARGIN,
      });
      const url = pathToFileURL(stage);
      url.searchParams.set("h", String(height));
      url.searchParams.set("panel", pathToFileURL(file).href);
      await shooter.goto(url.href);
      await shooter.waitForFunction(() => document.querySelector("iframe").src);
    }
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
      { png: png.toString("base64"), width, quality: QUALITY },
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
