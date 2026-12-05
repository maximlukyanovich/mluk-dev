import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { channelOrder } from "@/shared/lib/site";

import { BrandGlyph } from "./brand-glyph";
import {
  ChannelGlyph,
  codeGlyph,
  FeedGlyph,
  GlyphLabel,
  LiveGlyph,
} from "./link-icon";

/** The opening tags of every `<svg>` in the markup. */
const svgs = (html: string) => html.match(/<svg[^>]*>/g) ?? [];

describe("ChannelGlyph", () => {
  it.each(channelOrder)("gives %s one decorative kit glyph", (id) => {
    const tags = svgs(renderToStaticMarkup(<ChannelGlyph id={id} />));
    expect(tags).toHaveLength(1);
    expect(tags[0]).toMatch(/class="[^"]*\bmk-glyph\b/);
    expect(tags[0]).toContain('aria-hidden="true"');
  });

  it("keeps GitHub in the theme's text colour, every other sign as it is", () => {
    for (const id of channelOrder) {
      const [tag] = svgs(renderToStaticMarkup(<ChannelGlyph id={id} />));
      if (id === "github") expect(tag).toMatch(/class="[^"]*\bmk-glyph-mono\b/);
      else expect(tag).not.toContain("mk-glyph-mono");
    }
  });

  it("signs email with lucide Mail, not a brand", () => {
    const html = renderToStaticMarkup(<ChannelGlyph id="email" />);
    expect(html).toContain("lucide-mail");
    expect(html).not.toContain('fill="currentColor"');
  });
});

describe("FeedGlyph and LiveGlyph", () => {
  it("are lucide Rss and Globe with the kit's class", () => {
    for (const [node, name] of [
      [<FeedGlyph key="feed" />, "lucide-rss"],
      [<LiveGlyph key="live" />, "lucide-globe"],
    ] as const) {
      const [tag] = svgs(renderToStaticMarkup(node));
      expect(tag).toContain(name);
      expect(tag).toMatch(/class="[^"]*\bmk-glyph\b/);
      expect(tag).toContain('aria-hidden="true"');
    }
  });
});

describe("codeGlyph", () => {
  it("signs a link to github.com with the GitHub glyph", () => {
    const html = renderToStaticMarkup(
      <>{codeGlyph("https://github.com/maximlukyanovich/mluk-dev")}</>,
    );
    expect(html).toBe(renderToStaticMarkup(<ChannelGlyph id="github" />));
    expect(html).toContain("mk-glyph-mono");
  });

  it.each([
    "https://gitlab.com/a/b",
    "https://github.com.evil.example/a",
    "https://gist.github.com/a",
    "github.com/a/b",
    "",
  ])("leaves %j without a sign", (href) => {
    expect(codeGlyph(href)).toBeNull();
  });
});

describe("GlyphLabel", () => {
  it("keeps the sign and the word in one span", () => {
    expect(
      renderToStaticMarkup(<GlyphLabel glyph={<FeedGlyph />}>RSS</GlyphLabel>),
    ).toMatch(/^<span class="mk-glyph-label"><svg[^>]*>.*<\/svg>RSS<\/span>$/);
  });
});

describe("BrandGlyph", () => {
  it("gives each Instagram glyph its own gradient and points its fill at it", () => {
    const html = renderToStaticMarkup(
      <>
        <BrandGlyph brand="instagram" />
        <BrandGlyph brand="instagram" />
      </>,
    );
    const ids = [...html.matchAll(/<radialGradient id="([^"]+)"/g)].map(
      ([, id]) => id,
    );
    const fills = [...html.matchAll(/fill="url\(#([^)]+)\)"/g)].map(
      ([, id]) => id,
    );
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(fills).toEqual(ids);
  });
});
