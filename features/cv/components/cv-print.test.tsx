import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { dataHash } from "@/scripts/lib/cv-pdf.mjs";
import { dictionaryFor } from "@/shared/i18n/dictionaries";
import { locales } from "@/shared/i18n/locales";
import { credits } from "@/shared/lib/credits";
import { channels } from "@/shared/lib/site";

import { cvContent } from "../lib/content";
import { cvCompanies, cvSource } from "../lib/source";
import type { CvContent } from "../lib/types";
import { CvPrint } from "./cv-print";

const root = path.resolve(import.meta.dirname, "../../..");
const ru = dictionaryFor("ru");
// The real data gives the sheet its shape; what a test asserts is set here.
const cv: CvContent = {
  ...cvContent.ru,
  experience: [
    {
      start: 2021,
      end: null,
      role: "Инженер",
      company: "secl-group",
      summary: "Итог",
      stack: [],
    },
  ],
  updated: "2026-12-01",
};
const sheet = (content: CvContent) =>
  renderToStaticMarkup(<CvPrint cv={content} dictionary={ru} locale="ru" />);

describe("CvPrint", () => {
  it("pins the light theme on the sheet", () => {
    expect(sheet(cv)).toMatch(
      /<article data-theme="light" data-cv-sheet="true"/,
    );
  });

  // `pnpm cv:pdf` refuses a sheet whose data-cv-source differs from its own
  // hash of the file, so the two sides are compared here, not re-implemented.
  it.each(locales)(
    "names the data it was rendered from, as cv:pdf hashes it (%s)",
    (locale) => {
      const html = renderToStaticMarkup(
        <CvPrint
          cv={cvContent[locale]}
          dictionary={dictionaryFor(locale)}
          locale={locale}
        />,
      );
      expect(html).toContain(`data-cv-source="${dataHash(root, locale)}"`);
    },
  );

  // The sheet prints the companies' names, so renaming one makes the PDF
  // stale; a person, or a company no job names, is not on the sheet.
  it("counts the companies the CV names, and nothing else of credits", () => {
    const hash = cvSource(cv, cvCompanies(cv, "ru"));
    const secl = credits.companies["secl-group"];
    const renamed = {
      ...credits,
      companies: {
        ...credits.companies,
        "secl-group": { ...secl, name: { ...secl.name, ru: "SECL" } },
      },
    };
    expect(cvSource(cv, cvCompanies(cv, "ru", renamed))).not.toBe(hash);

    const grown = {
      people: {
        ...credits.people,
        ann: { name: { en: "Ann", ru: "Анна" }, href: null, image: null },
      },
      companies: {
        ...credits.companies,
        acme: { name: { en: "Acme", ru: "Акме" }, href: null, image: null },
      },
    };
    expect(cvSource(cv, cvCompanies(cv, "ru", grown))).toBe(hash);
  });

  it("never prints the status", () => {
    const open = { ...cv, profile: { ...cv.profile, showStatus: true } };
    expect(sheet(open)).not.toContain(ru.home.status);
  });

  it("leaves out empty sections", () => {
    const html = sheet({
      ...cv,
      experience: [],
      skills: [{ group: "Empty", items: [] }],
      education: [],
      certificates: [],
      languages: [],
    });
    for (const title of [
      ru.cv.experience,
      ru.cv.skills,
      ru.cv.education,
      ru.cv.certificates,
      ru.cv.languages,
    ])
      expect(html).not.toContain(`>${title}</h2>`);
    expect(html).not.toContain("Empty");
    // Nor the rule above a section: education and languages share one frame.
    expect(html).not.toContain("border-t");
  });

  it("prints the company as text after the role", () => {
    const html = sheet(cv);
    expect(html).toContain("<strong>Инженер</strong>, SECL Group");
    expect(html).not.toContain("seclgroup.com");
    expect(html).not.toContain("secl-group.svg");
  });

  it("prints the certificates under education, without links", () => {
    const html = sheet({
      ...cv,
      certificates: [
        { name: "Курс", issuer: "Udemy", year: 2026, url: "https://ude.my/1" },
      ],
    });
    expect(html).toContain(`>${ru.cv.certificates}</h2>`);
    expect(html).toContain("<strong>Курс</strong>");
    expect(html).not.toContain("ude.my");
    const education = html.indexOf(`>${ru.cv.education}</h2>`);
    expect(education).toBeGreaterThan(-1);
    expect(html.indexOf(`>${ru.cv.certificates}</h2>`)).toBeGreaterThan(
      education,
    );
  });

  // A bare /projects goes through the proxy, which picks the reader's
  // locale: the ru sheet would open the English page for an English browser.
  it.each(locales)("links the projects page in its locale (%s)", (locale) => {
    const html = renderToStaticMarkup(
      <CvPrint
        cv={cvContent[locale]}
        dictionary={dictionaryFor(locale)}
        locale={locale}
      />,
    );
    expect(html).toContain(
      `<a class="text-peri" href="https://mluk.dev/${locale}/projects">mluk.dev/${locale}/projects</a>`,
    );
  });

  describe("the profiles in the header", () => {
    // `profiles` is read once, when the module loads: a mocked `channels`
    // needs a fresh import of the sheet, whichever test runs first.
    const header = async () => {
      vi.resetModules();
      const { CvPrint: Sheet } = await import("./cv-print");
      const html = renderToStaticMarkup(
        <Sheet cv={cv} dictionary={ru} locale="ru" />,
      );
      return html.slice(html.indexOf("<header"), html.indexOf("</header>"));
    };

    afterEach(() => {
      vi.doUnmock("@/shared/lib/site");
      vi.resetModules();
    });

    it("links LinkedIn, then GitHub, after the projects page", async () => {
      const html = await header();
      const projects = html.indexOf("https://mluk.dev/ru/projects");
      const linkedin = html.indexOf(`href="${channels.linkedin.href}"`);
      const github = html.indexOf(`href="${channels.github.href}"`);
      expect(projects).toBeGreaterThan(-1);
      expect(linkedin).toBeGreaterThan(projects);
      expect(github).toBeGreaterThan(linkedin);
    });

    it("leaves out a profile without an address", async () => {
      vi.doMock("@/shared/lib/site", async (original) => {
        const site = await original<typeof import("@/shared/lib/site")>();
        return {
          ...site,
          channels: {
            ...site.channels,
            github: { ...site.channels.github, href: null },
          },
        };
      });
      const html = await header();
      expect(html).toContain(`href="${channels.linkedin.href}"`);
      expect(html).not.toContain("github.com");
      expect(html.match(/<a /g)).toHaveLength(2);
    });
  });

  it("labels the current job and dates the sheet", () => {
    const html = sheet(cv);
    expect(html).toContain(`2021 — ${ru.cv.now}`);
    expect(html).toContain(
      `${ru.cv.updated} <time dateTime="2026-12-01">2026-12-01</time>`,
    );
  });
});
