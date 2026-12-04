import { describe, expect, it } from "vitest";

import { zoomScroll, zoomWidth } from "./zoom";

describe("zoomWidth", () => {
  it("doubles the fitted picture when the file has no more pixels", () => {
    expect(zoomWidth(1232, 1600, 2)).toBe(2464);
  });

  it("shows the file one to one when that is wider", () => {
    expect(zoomWidth(1232, 3200, 1)).toBe(3200);
    expect(zoomWidth(359, 3200, 3)).toBe(1067);
  });

  it("reads a ratio under 1 as 1", () => {
    expect(zoomWidth(1000, 3200, 0.5)).toBe(3200);
  });
});

describe("zoomScroll", () => {
  const picture = { left: 0, top: 0, width: 3200, height: 1130 };
  const view = { width: 1280, height: 800 };

  it("keeps the clicked point under the cursor", () => {
    const anchor = { x: 0.5, y: 0.5, screenX: 640, screenY: 400 };
    expect(zoomScroll(anchor, picture, view)).toEqual({ left: 960, top: 165 });
  });

  it("stops at the picture's edges", () => {
    expect(
      zoomScroll({ x: 0, y: 0, screenX: 600, screenY: 300 }, picture, view),
    ).toEqual({ left: 0, top: 0 });
    expect(
      zoomScroll({ x: 1, y: 1, screenX: 10, screenY: 10 }, picture, view),
    ).toEqual({ left: 1920, top: 330 });
  });

  it("does not scroll along a side the picture fits", () => {
    const narrow = { left: 0, top: 200, width: 3200, height: 400 };
    expect(
      zoomScroll({ x: 0.5, y: 0.5, screenX: 640, screenY: 100 }, narrow, view),
    ).toEqual({ left: 960, top: 0 });
  });
});
