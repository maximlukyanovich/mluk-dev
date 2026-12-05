import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { channels } from "@/shared/lib/site";

const links = async () => {
  const { ProfileLinks } = await import("./profile-links");
  return renderToStaticMarkup(
    <ProfileLinks label="Profiles" newTab="(opens in a new tab)" />,
  );
};

describe("ProfileLinks", () => {
  afterEach(() => {
    vi.doUnmock("@/shared/lib/site");
    vi.resetModules();
  });

  it("links LinkedIn, then GitHub, each in a new tab", async () => {
    const html = await links();
    expect(html).toContain('aria-label="Profiles"');
    expect(html.indexOf(channels.linkedin.href)).toBeLessThan(
      html.indexOf(channels.github.href),
    );
    expect(
      html.match(/target="_blank" rel="noopener noreferrer"/g),
    ).toHaveLength(2);
    expect(html).toContain("(opens in a new tab)");
  });

  it("puts each profile's sign before its name and keeps the name as the link's text", async () => {
    const html = await links();
    const texts = [...html.matchAll(/<a [^>]*>(.*?)<\/a>/g)].map(
      ([, inner]) => inner,
    );
    expect(texts).toHaveLength(2);
    texts.forEach((inner, index) => {
      expect(inner).toMatch(
        /^<span class="mk-glyph-label"><svg(?=[^>]*class="mk-glyph(?: [^"]*)?")(?=[^>]*aria-hidden="true")[^>]*>/,
      );
      expect(inner.replace(/<[^>]+>/g, "")).toBe(
        `${["LinkedIn", "GitHub"][index]} (opens in a new tab)`,
      );
    });
  });

  it("leaves out a profile without an address, and the list without any", async () => {
    vi.doMock("@/shared/lib/site", async (original) => ({
      ...(await original<typeof import("@/shared/lib/site")>()),
      channels: {
        github: { ...channels.github, href: null },
        linkedin: channels.linkedin,
      },
    }));
    expect(await links()).not.toContain("GitHub");

    vi.resetModules();
    vi.doMock("@/shared/lib/site", async (original) => ({
      ...(await original<typeof import("@/shared/lib/site")>()),
      channels: {
        github: { ...channels.github, href: null },
        linkedin: { ...channels.linkedin, href: null },
      },
    }));
    expect(await links()).toBe("");
  });
});
