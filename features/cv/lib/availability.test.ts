import { describe, expect, it } from "vitest";

import { availability } from "./availability";

const words = { status: "On a project" };

describe("availability", () => {
  it("puts the status before the city while the status is on", () => {
    expect(availability({ showStatus: true, city: "Minsk" }, words)).toEqual({
      label: "On a project · Minsk",
      busy: true,
    });
  });

  it("shows the city alone otherwise", () => {
    expect(availability({ showStatus: false, city: "Minsk" }, words)).toEqual({
      label: "Minsk",
      busy: false,
    });
  });
});
