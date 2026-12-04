import { describe, expect, it } from "vitest";

import { shareNetworks, shareTargets } from "./share";

const url = "https://mluk.dev/ru/writing/how-this-site-was-made";
const title = "Как делался этот сайт: 50 сессий & «агенты»?";

describe("shareTargets", () => {
  const targets = shareTargets(url, title);
  const byNetwork = Object.fromEntries(
    targets.map((target) => [target.network, new URL(target.href)]),
  );

  it("gives every network once, in the menu's order", () => {
    expect(targets.map(({ network }) => network)).toEqual([...shareNetworks]);
  });

  it("passes the address and the title to Telegram", () => {
    const link = byNetwork.telegram;
    expect(link.origin + link.pathname).toBe("https://t.me/share/url");
    expect(link.searchParams.get("url")).toBe(url);
    expect(link.searchParams.get("text")).toBe(title);
  });

  it("passes only the address to LinkedIn", () => {
    const link = byNetwork.linkedin;
    expect(link.origin + link.pathname).toBe(
      "https://www.linkedin.com/sharing/share-offsite/",
    );
    expect([...link.searchParams.keys()]).toEqual(["url"]);
    expect(link.searchParams.get("url")).toBe(url);
  });

  it("passes the title and the address to X", () => {
    const link = byNetwork.x;
    expect(link.origin + link.pathname).toBe("https://x.com/intent/tweet");
    expect(link.searchParams.get("text")).toBe(title);
    expect(link.searchParams.get("url")).toBe(url);
  });

  it("encodes what would break the query", () => {
    for (const { href } of targets) {
      expect(href).not.toMatch(/[&?]url=https:\/\//);
      expect(href).not.toContain(" ");
      expect(href).not.toContain("«");
    }
  });
});
