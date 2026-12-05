import { describe, expect, it, vi } from "vitest";

import { postLink } from "./post-link";
import type { Post } from "./types";

const post = {
  slug: "hello",
  locale: "en",
  title: "Hello",
  headings: [
    { id: "start", text: "Start" },
    { id: "what-it-cost", text: "What it cost" },
  ],
} as Post;

vi.mock("./posts", () => ({
  getPost: (locale: string, slug: string) =>
    locale === "en" && slug === "hello" ? post : undefined,
}));

describe("postLink", () => {
  it("leads to the post in the locale", () => {
    expect(postLink("en", "hello")).toEqual({
      post,
      href: "/en/writing/hello",
    });
  });

  it("leads to a section, one of the post's h2s", () => {
    expect(postLink("en", "hello", "what-it-cost")).toEqual({
      post,
      href: "/en/writing/hello#what-it-cost",
      heading: { id: "what-it-cost", text: "What it cost" },
    });
  });

  it("fails on a post that does not exist", () => {
    expect(() => postLink("en", "missing")).toThrow(
      '<Post slug="missing">: no such post in en',
    );
  });

  it("fails on a post the locale lacks", () => {
    expect(() => postLink("ru", "hello")).toThrow("no such post in ru");
  });

  it("fails on a section the post does not have, naming its sections", () => {
    expect(() => postLink("en", "hello", "the-end")).toThrow(
      "its sections: start, what-it-cost",
    );
  });
});
