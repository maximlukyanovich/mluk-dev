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

  it("links GitHub, then LinkedIn, each in a new tab", async () => {
    const html = await links();
    expect(html).toContain('<ul class="flex flex-wrap gap-x-5 gap-y-2"');
    expect(html).toContain('aria-label="Profiles"');
    expect(html.indexOf(channels.github.href)).toBeLessThan(
      html.indexOf(channels.linkedin.href),
    );
    expect(
      html.match(/target="_blank" rel="noopener noreferrer"/g),
    ).toHaveLength(2);
    expect(html).toContain("(opens in a new tab)");
  });

  it("leaves out a profile without an address, and the list without any", async () => {
    vi.doMock("@/shared/lib/site", () => ({
      channels: {
        github: { ...channels.github, href: null },
        linkedin: channels.linkedin,
      },
    }));
    expect(await links()).not.toContain("GitHub");

    vi.resetModules();
    vi.doMock("@/shared/lib/site", () => ({
      channels: {
        github: { ...channels.github, href: null },
        linkedin: { ...channels.linkedin, href: null },
      },
    }));
    expect(await links()).toBe("");
  });
});
