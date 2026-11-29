import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { locales } from "../i18n/locales";
import { credit, credits, type Credits } from "./credits";

const directory: Credits = {
  people: {
    ann: {
      name: { en: "Ann Smith", ru: "Анна Смит" },
      href: "https://ann.example",
      image: "/credits/ann.jpg",
    },
  },
  companies: {
    acme: { name: { en: "Acme", ru: "Акме" }, href: null, image: null },
  },
};

describe("credit", () => {
  it("finds the entry and takes its name in the locale", () => {
    expect(credit("people", "ann", "ru", directory)).toEqual({
      name: "Анна Смит",
      href: "https://ann.example",
      image: "/credits/ann.jpg",
    });
    expect(credit("companies", "acme", "en", directory).name).toBe("Acme");
  });

  it("throws on an unknown id, naming it", () => {
    expect(() => credit("companies", "nobody", "en", directory)).toThrow(
      /Unknown companies id "nobody"/,
    );
  });

  it("looks for the id in its own kind only", () => {
    expect(() => credit("companies", "ann", "en", directory)).toThrow(
      /Unknown companies id "ann"/,
    );
  });

  it("is no lookup through the prototype", () => {
    expect(() => credit("people", "toString", "en", directory)).toThrow(
      /Unknown people id "toString"/,
    );
  });
});

describe("the directory", () => {
  it("keeps every picture in public/credits/, and the file exists", () => {
    for (const kind of ["people", "companies"] as const) {
      for (const [id, { image }] of Object.entries(credits[kind])) {
        if (image === null) continue;
        expect(image, id).toMatch(/^\/credits\/[^/]+$/);
        expect(existsSync(path.join(process.cwd(), "public", image)), id).toBe(
          true,
        );
      }
    }
  });

  it("names every entry in every locale", () => {
    for (const kind of ["people", "companies"] as const) {
      for (const [id, entry] of Object.entries(credits[kind])) {
        for (const locale of locales)
          expect(entry.name[locale], id).toBeTruthy();
      }
    }
  });
});
