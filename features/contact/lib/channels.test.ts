import { describe, expect, it } from "vitest";

import { channelOrder, type Channel, type ChannelId } from "@/shared/lib/site";
import { jsonShape } from "@/shared/lib/json-shape";

import { joinChannels, pickChannels, visibleChannels } from "./channels";
import { contactContent } from "./content";

const known: Record<ChannelId, Channel> = {
  email: { name: "Email", handle: "[email]", href: null },
  telegram: { name: "Telegram", handle: "@t", href: "https://t.me/t" },
  whatsapp: { name: "WhatsApp", handle: "[+0]", href: null },
  linkedin: { name: "LinkedIn", handle: "in/l", href: "https://l.example" },
  github: { name: "GitHub", handle: "@g", href: "https://g.example" },
  instagram: { name: "Instagram", handle: "[@i]", href: null },
};
const tiles = (ids: string[]) =>
  Object.fromEntries(
    ids.map((id) => [id, { purpose: `For ${id}`, action: "Open" }]),
  );

describe("joinChannels", () => {
  it("leaves out a channel without an address and numbers those shown", () => {
    const shown = joinChannels(
      tiles(["email", "telegram", "whatsapp", "linkedin", "github"]),
      known,
    );
    expect(shown.map(({ id, number }) => [id, number])).toEqual([
      ["telegram", 1],
      ["linkedin", 2],
      ["github", 3],
    ]);
    expect(shown[0]).toEqual({
      id: "telegram",
      number: 1,
      name: "Telegram",
      handle: "@t",
      href: "https://t.me/t",
      purpose: "For telegram",
      action: "Open",
    });
  });

  it("follows the channels' order, not the content's", () => {
    const shown = joinChannels(
      tiles(["github", "linkedin", "telegram"]),
      known,
    );
    expect(shown.map(({ id }) => id)).toEqual([
      "telegram",
      "linkedin",
      "github",
    ]);
  });

  it("shows the email once it has an address", () => {
    const shown = joinChannels(tiles(["email"]), {
      ...known,
      email: { name: "Email", handle: "a@b.dev", href: "mailto:a@b.dev" },
    });
    expect(shown.map(({ href }) => href)).toEqual(["mailto:a@b.dev"]);
  });

  it.each(["fax", "toString"])("refuses an unknown channel: %s", (id) => {
    expect(() => joinChannels(tiles([id]), known)).toThrow(
      `Unknown contact channel "${id}"`,
    );
  });
});

describe("pickChannels", () => {
  const visible = joinChannels(
    tiles(["telegram", "linkedin", "github"]),
    known,
  );

  it("follows the channels' order, not the ids', and numbers the tiles again", () => {
    expect(
      pickChannels(visible, ["github", "telegram"]).map(({ id, number }) => [
        id,
        number,
      ]),
    ).toEqual([
      ["telegram", 1],
      ["github", 2],
    ]);
  });

  it("leaves out a channel the contact page hides for want of an address", () => {
    expect(
      pickChannels(visible, ["email", "telegram", "whatsapp"]).map(
        ({ id, number }) => [id, number],
      ),
    ).toEqual([["telegram", 1]]);
  });

  it("keeps the tile's labels from the contact page", () => {
    expect(pickChannels(visible, ["linkedin"])[0]).toEqual({
      ...visible[1],
      number: 1,
    });
  });

  it.each(["fax", "toString"])("refuses an unknown channel: %s", (id) => {
    expect(() => pickChannels(visible, [id])).toThrow(
      `Unknown contact channel "${id}"`,
    );
  });
});

describe("the content", () => {
  it("has the same structure in en and ru", () => {
    expect(jsonShape(contactContent.ru)).toEqual(jsonShape(contactContent.en));
  });

  it("agrees between en and ru on the time zone and the channels", () => {
    const fixed = (locale: "en" | "ru") => ({
      timeZone: contactContent[locale].timeZone,
      ids: Object.keys(contactContent[locale].channels).sort(),
    });
    expect(fixed("ru")).toEqual(fixed("en"));
  });

  // `joinChannels` skips a channel the file has no labels for, so one that
  // gains an address would stay hidden on the contact page, the home page's
  // strip and How I work.
  it.each(["en", "ru"] as const)("labels every channel (%s)", (locale) => {
    expect(Object.keys(contactContent[locale].channels).sort()).toEqual(
      [...channelOrder].sort(),
    );
  });

  it("shows Email, Telegram, LinkedIn and GitHub while the rest have no address", () => {
    for (const locale of ["en", "ru"] as const) {
      expect(
        visibleChannels(locale).map(({ id, number }) => [id, number]),
      ).toEqual([
        ["email", 1],
        ["telegram", 2],
        ["linkedin", 3],
        ["github", 4],
      ]);
    }
  });
});
