import { describe, expect, it } from "vitest";

import { caseCoverMeta, caseCoverPath, caseImage } from "./case-cover";
import { testProject } from "./test-projects";

describe("case cover", () => {
  it("lives under the case, per locale", () => {
    expect(caseCoverPath("ru", "my-tale")).toBe(
      "/ru/projects/my-tale/cover.png",
    );
  });

  it("gives the cover when the project has one", () => {
    expect(
      caseImage(
        testProject(1, "personal", "oss", {
          cover: "/projects/project-1/cover.jpg",
        }),
        "en",
      ),
    ).toEqual({ url: "/projects/project-1/cover.jpg", alt: "Project 1" });
  });

  it("gives the case's own picture at its size when there is no cover", () => {
    expect(caseImage(testProject(1, "commercial", "product"), "ru")).toEqual({
      url: "/ru/projects/project-1/cover.png",
      width: 1200,
      height: 630,
      alt: "Project 1",
    });
  });

  it("reads whose, kind and years in the locale's language", () => {
    const project = testProject(1, "personal", "oss", { year: "2026" });
    expect(caseCoverMeta(project, "en")).toBe("Personal · Open source · 2026");
    expect(caseCoverMeta(project, "ru")).toBe("Личный · Открытый код · 2026");
  });

  it("names every type of a project, in the content's order", () => {
    const project = testProject(1, "personal", ["site", "oss"], {
      year: "2026",
    });
    expect(caseCoverMeta(project, "en")).toBe(
      "Personal · Website · Open source · 2026",
    );
  });
});
