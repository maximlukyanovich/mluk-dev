import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";

import { caseTarget, listCases, panelHeight } from "./cases.mjs";

const root = mkdtempSync(path.join(tmpdir(), "pictures-"));
after(() => rmSync(root, { recursive: true, force: true }));

mkdirSync(path.join(root, "content", "projects", "agent-tools"), {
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
