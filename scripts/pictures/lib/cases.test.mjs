import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";

import {
  caseTarget,
  isPostPicture,
  listCases,
  listPictures,
  outWidth,
  panelHeight,
  renderScale,
  pictureTarget,
  stageSize,
} from "./cases.mjs";

const root = mkdtempSync(path.join(tmpdir(), "pictures-"));
after(() => rmSync(root, { recursive: true, force: true }));

mkdirSync(path.join(root, "content", "projects", "agent-tools"), {
  recursive: true,
});
mkdirSync(path.join(root, "content", "posts", "first-post"), {
  recursive: true,
});
const cases = path.join(root, "cases");
mkdirSync(path.join(cases, "b-lib"), { recursive: true });
mkdirSync(path.join(cases, "a-lib"), { recursive: true });
writeFileSync(path.join(cases, "b-lib", "one.en.html"), "");
writeFileSync(path.join(cases, "a-lib", "two.ru.html"), "");
writeFileSync(path.join(cases, "a-lib", "notes.md"), "");
writeFileSync(path.join(cases, "stray.html"), "");

describe("listCases", () => {
  it("takes the html files one folder deep, sorted", () => {
    assert.deepEqual(listCases(cases), [
      path.join(cases, "a-lib", "two.ru.html"),
      path.join(cases, "b-lib", "one.en.html"),
    ]);
  });
});

describe("caseTarget", () => {
  it("builds a case into its project's folder under content/projects", () => {
    assert.equal(
      caseTarget(root, "/any/cases/agent-tools/next-prompt.en.html"),
      path.join(
        root,
        "content",
        "projects",
        "agent-tools",
        "next-prompt.en.webp",
      ),
    );
  });

  it("refuses a library with no project folder", () => {
    assert.throws(
      () => caseTarget(root, "/any/cases/agent-tool/next-prompt.en.html"),
      /no project content\/projects\/agent-tool\//,
    );
  });
});

describe("panelHeight", () => {
  it("reads the body's height", () => {
    assert.equal(
      panelHeight('<head></head>\n<body style="height:585px">', "a.html"),
      585,
    );
  });

  it("refuses a panel without one, naming the file", () => {
    assert.throws(() => panelHeight("<body>", "a.html"), /^Error: a\.html: /);
  });
});

describe("listPictures", () => {
  it("takes the cases, then the posts, skipping a folder that is gone", () => {
    const posts = path.join(root, "posts");
    mkdirSync(path.join(posts, "first-post"), { recursive: true });
    writeFileSync(path.join(posts, "first-post", "flow.en.html"), "");
    assert.deepEqual(listPictures([cases, posts, path.join(root, "gone")]), [
      path.join(cases, "a-lib", "two.ru.html"),
      path.join(cases, "b-lib", "one.en.html"),
      path.join(posts, "first-post", "flow.en.html"),
    ]);
  });
});

describe("pictureTarget", () => {
  it("builds a post's picture beside the post", () => {
    const file = "/any/posts/first-post/flow.ru.html";
    assert.equal(isPostPicture(file), true);
    assert.equal(
      pictureTarget(root, file),
      path.join(root, "content", "posts", "first-post", "flow.ru.webp"),
    );
  });

  it("refuses a post that does not exist", () => {
    assert.throws(
      () => pictureTarget(root, "/any/posts/first-pots/flow.en.html"),
      /no post content\/posts\/first-pots\//,
    );
  });

  it("builds a case's picture into its project, as caseTarget", () => {
    const file = "/any/cases/agent-tools/next-prompt.en.html";
    assert.equal(isPostPicture(file), false);
    assert.equal(pictureTarget(root, file), caseTarget(root, file));
  });
});

describe("stageSize", () => {
  it("reads the stage's width and height", () => {
    assert.deepEqual(
      stageSize(
        '<head></head>\n<body style="width:1244px;height:651px">',
        "a.html",
      ),
      { width: 1244, height: 651 },
    );
  });

  it("refuses a stage without its size", () => {
    assert.throws(
      () => stageSize('<body style="height:651px">', "a.html"),
      /a.html: the stage has no/,
    );
  });
});

describe("outWidth", () => {
  const stage = { width: 1600, height: 900 };

  it("is 1600 px when the stage names no width", () => {
    assert.equal(
      outWidth('<body style="width:1600px;height:900px">', stage, "a.html"),
      1600,
    );
  });

  it("reads the stage's own output width", () => {
    assert.equal(
      outWidth(
        '<body style="width:1600px;height:900px" data-out-width="2800">',
        stage,
        "a.html",
      ),
      2800,
    );
  });

  it("refuses a width the 4x render cannot fill", () => {
    assert.throws(
      () =>
        outWidth(
          '<body style="width:1600px;height:900px" data-out-width="6800">',
          stage,
          "a.html",
        ),
      /a.html: data-out-width 6800 is over the 4x render, 6400/,
    );
  });
});

describe("renderScale", () => {
  it("renders at 2x up to twice the stage", () => {
    assert.equal(renderScale(1600, 1600), 2);
    assert.equal(renderScale(3200, 1600), 2);
  });

  it("renders finer for a wider picture, never upscaling it", () => {
    assert.equal(renderScale(3300, 1600), 3);
    assert.equal(renderScale(6400, 1600), 4);
  });
});
