import { describe, expect, it, vi } from "vitest";

import { cardPicture, coverMeta, coverPath } from "./cover";
import { testPost } from "./test-posts";

describe("cover", () => {
  it("lives under the post, per locale", () => {
    expect(coverPath("ru", "hello")).toBe("/ru/writing/hello/cover.png");
  });

  it("reads date, read time and locale in the post's language", () => {
    const post = {
      ...testPost("hello", "ru", [], "2026-11-18"),
      readingTime: 8,
    };
    expect(coverMeta(post)).toBe("2026-11-18 · 8 мин · RU");
    expect(coverMeta({ ...post, locale: "en" })).toBe(
      "2026-11-18 · 8 min · EN",
    );
  });

  it("shows outside the article the post's own cover, or the generated one", async () => {
    const picture = {
      src: "/_next/static/media/flow.webp",
      width: 1600,
      height: 844,
    };
    const load = vi.fn().mockResolvedValue(picture);
    const post = testPost("hello", "ru");

    expect(await cardPicture(post, load)).toBe("/ru/writing/hello/cover.png");
    expect(load).not.toHaveBeenCalled();

    expect(
      await cardPicture({ ...post, cover: "flow-step.ru.webp" }, load),
    ).toBe(picture);
    expect(load).toHaveBeenCalledWith("hello", "flow-step.ru");
  });
});
