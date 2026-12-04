import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { dictionaryFor } from "@/shared/i18n/dictionaries";

import { getPosts } from "../lib/posts";
import { testPosts } from "../lib/test-posts";
import type { Post } from "../lib/types";
import { RecentPosts } from "./recent-posts";

vi.mock("../lib/posts", () => ({ getPosts: vi.fn() }));
// The generated cover's path for every post, as for one without `cover`.
vi.mock("../lib/cover", () => ({
  cardPicture: vi.fn(
    async (post: Post) => `/ru/writing/${post.slug}/cover.png`,
  ),
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const posts = vi.mocked(getPosts);

async function render(list: Post[]) {
  posts.mockReturnValue(list);
  // An async server component: await its tree, then render it.
  const tree = await RecentPosts({
    locale: "ru",
    dictionary: dictionaryFor("ru"),
  });
  return tree ? renderToStaticMarkup(tree) : "";
}

describe("RecentPosts", () => {
  beforeEach(() => posts.mockReset());

  it("renders nothing when the locale has no posts", async () => {
    expect(await render([])).toBe("");
  });

  it("shows the four newest posts, the top one as the lead with its excerpt", async () => {
    const list = testPosts(5, "ru").map((post) => ({
      ...post,
      excerpt: `Excerpt of ${post.slug}`,
    }));
    const html = await render(list);
    expect(posts).toHaveBeenCalledWith("ru");
    expect(html.match(/class="mk-post( mk-post-lead)?"/g)).toEqual([
      'class="mk-post mk-post-lead"',
      'class="mk-post"',
      'class="mk-post"',
      'class="mk-post"',
    ]);
    expect(html).toContain('href="/ru/writing/p4"');
    expect(html).not.toContain('href="/ru/writing/p5"');
    expect(html.match(/mk-post-excerpt/g)).toHaveLength(1);
    expect(html).toContain("Excerpt of p1");
  });

  it("gives every row its own picture, the date beside its title, and no arrow", async () => {
    const html = await render(testPosts(4, "ru"));
    for (const slug of ["p1", "p2", "p3", "p4"]) {
      expect(html).toContain(
        encodeURIComponent(`/ru/writing/${slug}/cover.png`),
      );
    }
    expect(
      html.match(/class="mk-post-pic"><span class="mk-post-thumb"><img/g),
    ).toHaveLength(4);
    expect(
      html.match(
        /<span class="mk-post-head"><span class="mk-post-title">[^<]*<\/span><time class="mk-post-date" dateTime="2026-11-01">/g,
      ),
    ).toHaveLength(4);
    expect(
      html.match(
        /class="mk-post-pic"><span class="mk-post-thumb"><img[^>]*><\/span><\/span>/g,
      ),
    ).toHaveLength(4);
    expect(html).not.toContain("mk-post-go");
  });

  it("shows every tag of a row, and no tag group for a post without tags", async () => {
    const tagged = await render(testPosts(2, "ru", ["nextjs", "i18n", "mdx"]));
    expect(tagged.match(/class="mk-tags"/g)).toHaveLength(2);
    expect(tagged.match(/class="mk-tag"/g)).toHaveLength(6);
    expect(tagged).toContain('<span class="mk-hash">#</span>mdx');
    expect(await render(testPosts(1, "ru"))).not.toContain("mk-tag");
  });

  it("links the locale's feed and the full list", async () => {
    const html = await render(testPosts(1, "ru"));
    expect(html).toContain('href="/ru/feed.xml"');
    expect(html).toContain('href="/ru/writing"');
  });
});
