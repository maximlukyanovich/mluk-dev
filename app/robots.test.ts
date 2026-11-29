import { afterEach, describe, expect, it, vi } from "vitest";

import robots from "./robots";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("robots", () => {
  it("disallows everything and names no sitemap before launch", () => {
    vi.stubEnv("ALLOW_INDEXING", undefined);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });

  it("allows crawling and names the sitemap once indexing is allowed", () => {
    vi.stubEnv("ALLOW_INDEXING", "true");
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://mluk.dev/sitemap.xml",
    });
  });
});
