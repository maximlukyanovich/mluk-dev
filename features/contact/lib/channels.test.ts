import { describe, expect, it } from "vitest";

import { channelOrder, type Channel, type ChannelId } from "@/shared/lib/site";
import { jsonShape } from "@/shared/lib/json-shape";

import type { Credits } from "@/shared/lib/credits";

import {
  contactTiles,
  joinChannels,
  offerTiles,
  pickChannels,
  visibleChannels,
  workTiles,
} from "./channels";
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
      ["linkedin", 1],
      ["github", 2],
      ["telegram", 3],
    ]);
    expect(shown[0]).toEqual({
      id: "linkedin",
      number: 1,
      name: "LinkedIn",
      handle: "in/l",
      href: "https://l.example",
      purpose: "For linkedin",
      action: "Open",
      preferred: false,
    });
  });

  it("follows the channels' order, not the content's", () => {
    const shown = joinChannels(
      tiles(["github", "linkedin", "telegram"]),
      known,
    );
    expect(shown.map(({ id }) => id)).toEqual([
      "linkedin",
      "github",
      "telegram",
    ]);
  });

  it("marks the channel the content prefers", () => {
    const shown = joinChannels(
      {
        ...tiles(["linkedin", "github"]),
        github: { purpose: "Code", action: "Open", preferred: true },
      },
      known,
    );
    expect(shown.map(({ id, preferred }) => [id, preferred])).toEqual([
      ["linkedin", false],
      ["github", true],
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
      pickChannels(visible, ["telegram", "github"]).map(({ id, number }) => [
        id,
        number,
      ]),
    ).toEqual([
      ["github", 1],
      ["telegram", 2],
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
    expect(pickChannels(visible, ["github"])[0]).toEqual({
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

  it("agrees between en and ru on the time zone, the work tiles and the channels", () => {
    const fixed = (locale: "en" | "ru") => ({
      timeZone: contactContent[locale].timeZone,
      work: contactContent[locale].work.map(({ company, href, preferred }) => [
        company,
        href,
        preferred,
      ]),
      ids: Object.keys(contactContent[locale].channels).sort(),
      preferred: Object.entries(contactContent[locale].channels)
        .filter(([, tile]) => "preferred" in tile && tile.preferred)
        .map(([id]) => id),
    });
    expect(fixed("ru")).toEqual(fixed("en"));
  });

  // The kit's Contact README: one badge at most. Counted over the work tiles
  // and every channel, the hidden ones too — a channel that gains an address
  // would bring its flag.
  it.each(["en", "ru"] as const)("prefers one tile at most (%s)", (locale) => {
    const { work, channels } = contactContent[locale];
    expect(
      [...work, ...Object.values(channels)].filter(
        (tile) => "preferred" in tile && tile.preferred,
      ).length,
    ).toBeLessThanOrEqual(1);
  });

  it.each(["en", "ru"] as const)(
    "puts the reply time once into the contacts tile (%s)",
    (locale) => {
      expect(contactContent[locale].all.handle.split("{replies}")).toHaveLength(
        2,
      );
    },
  );

  // `joinChannels` skips a channel the file has no labels for, so one that
  // gains an address would stay hidden on the contact page, the home page's
  // strip and How I work.
  it.each(["en", "ru"] as const)("labels every channel (%s)", (locale) => {
    expect(Object.keys(contactContent[locale].channels).sort()).toEqual(
      [...channelOrder].sort(),
    );
  });

  it("shows every channel but WhatsApp, which has no address", () => {
    for (const locale of ["en", "ru"] as const) {
      expect(
        visibleChannels(locale).map(({ id, number, preferred }) => [
          id,
          number,
          preferred,
        ]),
      ).toEqual([
        ["email", 1, false],
        ["linkedin", 2, false],
        ["github", 3, false],
        ["telegram", 4, false],
        ["instagram", 5, false],
      ]);
    }
  });
});

const directory: Credits = {
  people: {},
  companies: {
    acme: {
      name: { en: "Acme", ru: "Акме" },
      href: "https://acme.example",
      image: "/credits/acme.svg",
    },
    bare: { name: { en: "Bare", ru: "Bare" }, href: null, image: null },
  },
};
const work = (company: string) => ({
  company,
  href: "https://acme.example/contact/",
  text: "Work goes through the company.",
  purpose: "Preferred",
  action: "Write",
  preferred: true,
});

describe("workTiles", () => {
  it("takes the company's name in the locale and its logo", () => {
    expect(workTiles([work("acme")], "ru", directory)).toEqual([
      {
        key: "work-acme",
        sign: { kind: "logo", src: "/credits/acme.svg" },
        name: "Акме",
        handle: "Work goes through the company.",
        href: "https://acme.example/contact/",
        purpose: "Preferred",
        action: "Write",
        preferred: true,
      },
    ]);
  });

  it("refuses an unknown company", () => {
    expect(() => workTiles([work("nobody")], "en", directory)).toThrow(
      'Unknown companies id "nobody"',
    );
  });

  it("refuses a company without a logo", () => {
    expect(() => workTiles([work("bare")], "en", directory)).toThrow(
      'The work tile of "bare" needs its logo',
    );
  });
});

describe("contactTiles", () => {
  // The company the work goes through stands first and takes the badge
  // from the email (owner, 2026-12-05).
  it.each(["en", "ru"] as const)(
    "puts the company first, then the channels, numbered among them (%s)",
    (locale) => {
      expect(
        contactTiles(locale).map(({ key, number, preferred, sign }) => [
          key,
          number,
          preferred,
          sign.kind,
        ]),
      ).toEqual([
        ["work-secl-group", 1, true, "logo"],
        ["email", 2, false, "channel"],
        ["linkedin", 3, false, "channel"],
        ["github", 4, false, "channel"],
        ["telegram", 5, false, "channel"],
        ["instagram", 6, false, "channel"],
      ]);
    },
  );
});

describe("offerTiles", () => {
  it("gives the company, the channels asked for and the contact page", () => {
    const tiles = offerTiles("en", ["email", "whatsapp"]);
    expect(tiles.map(({ key, number, href }) => [key, number, href])).toEqual([
      ["work-secl-group", 1, "https://seclgroup.com/contact/"],
      ["email", 2, "mailto:hello@mluk.dev"],
      ["all", 3, "/en/contact"],
    ]);
    expect(tiles[2]).toMatchObject({
      sign: { kind: "contacts" },
      name: "All contacts",
      handle: "I reply within 2 days",
      preferred: false,
    });
  });

  it("leads to the contact page of its locale, with the reply time in Russian", () => {
    expect(offerTiles("ru", ["email"]).at(-1)).toMatchObject({
      href: "/ru/contact",
      handle: "Отвечаю в течение 2 дней",
    });
  });
});
