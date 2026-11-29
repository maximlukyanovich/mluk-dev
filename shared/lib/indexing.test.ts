import { describe, expect, it } from "vitest";

import { indexingAllowed, robotsHeaders } from "./indexing";

describe("indexingAllowed", () => {
  it("is off without the flag", () => {
    expect(indexingAllowed({})).toBe(false);
  });

  it("opens only for the exact value true", () => {
    expect(indexingAllowed({ ALLOW_INDEXING: "true" })).toBe(true);
    for (const value of ["false", "1", "TRUE", "yes", ""]) {
      expect(indexingAllowed({ ALLOW_INDEXING: value })).toBe(false);
    }
  });
});

describe("robotsHeaders", () => {
  it("marks every response noindex while indexing is off", () => {
    expect(robotsHeaders(false)).toEqual([
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ]);
  });

  it("adds nothing once indexing is allowed", () => {
    expect(robotsHeaders(true)).toEqual([]);
  });
});
