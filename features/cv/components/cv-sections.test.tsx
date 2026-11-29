import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { dictionaryFor } from "@/shared/i18n/dictionaries";

import { cvContent } from "../lib/content";
import type { CvContent, Experience } from "../lib/types";
import { About } from "./about";
import { Certificates } from "./certificates";
import { CvIntro } from "./cv-intro";
import { EducationLanguages } from "./education-languages";
import { ExperienceTimeline } from "./experience-timeline";
import { Skills } from "./skills";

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

const ru = dictionaryFor("ru");

const job = (
  start: number,
  end: number | null,
  stack = ["css"],
): Experience => ({
  start,
  end,
  role: "Role",
  company: "own-products",
  summary: "Summary",
  stack,
});

const timeline = (experience: Experience[]) =>
  renderToStaticMarkup(
    <ExperienceTimeline
      locale="ru"
      experience={experience}
      projectsHref="/ru/projects"
      copy={{
        title: ru.cv.experience,
        now: ru.cv.now,
        projects: ru.cv.projects,
        newTab: ru.site.newTab,
      }}
    />,
  );

describe("About", () => {
  it("renders nothing without paragraphs", () => {
    expect(
      renderToStaticMarkup(<About paragraphs={[]} title={ru.cv.about} />),
    ).toBe("");
  });

  it("renders the paragraphs in order under the title", () => {
    const html = renderToStaticMarkup(
      <About paragraphs={["First", "Second", "First"]} title={ru.cv.about} />,
    );
    expect(html).toContain(
      '<h2 class="mb-6 font-display text-display-section" id="about-h">Обо мне</h2>',
    );
    expect(html.match(/<p>(.*?)<\/p>/g)).toEqual([
      "<p>First</p>",
      "<p>Second</p>",
      "<p>First</p>",
    ]);
  });
});

describe("ExperienceTimeline", () => {
  it("renders nothing without jobs", () => {
    expect(timeline([])).toBe("");
  });

  it("marks only the job that goes on as current", () => {
    const html = timeline([job(2023, null), job(2020, 2023), job(2019, 2019)]);
    expect(html.match(/ data-now="true"/g)).toHaveLength(1);
    expect(html).toMatch(
      /<li data-now="true"[^>]*><span class="[^"]*text-lime[^"]*">2023 — н\. в\.</,
    );
    expect(html).toContain("2020 — 2023");
    expect(html).toContain(">2019<");
  });

  it("leaves out the tags of a job without a stack", () => {
    const html = timeline([
      job(2023, null, ["css", "css"]),
      job(2020, 2023, []),
    ]);
    expect(html.match(/class="mk-tags/g)).toHaveLength(1);
    expect(html.match(/class="mk-tag"/g)).toHaveLength(2);
  });

  it("links the projects page from the title", () => {
    expect(timeline([job(2023, null)])).toContain(
      `href="/ru/projects" class="mk-link">${ru.cv.projects} `,
    );
  });

  it("shows the company under the role: a link to its site, or text", () => {
    const html = timeline([
      {
        ...job(2023, null),
        company: "secl-group",
      },
      job(2020, 2023),
    ]);
    expect(html).toMatch(
      /<span class="mk-feat mk-feat-flush[^"]*"><a href="https:\/\/seclgroup\.com\/" target="_blank" rel="noopener noreferrer"><img [^>]*class="mk-avatar"[^>]*>SECL Group/,
    );
    expect(html).toContain(`${ru.site.newTab}</span></a></span>`);
    // In the locale; no logo, no picture.
    expect(html).toContain('<span class="mk-feat-name">Свои продукты</span>');
    expect(html.match(/mk-avatar/g)).toHaveLength(1);
  });

  it("refuses a company the credits do not have", () => {
    expect(() =>
      timeline([{ ...job(2023, null), company: "nowhere" }]),
    ).toThrow(/Unknown companies id "nowhere"/);
  });
});

describe("Skills", () => {
  it("leaves out empty groups, and the section with none left", () => {
    expect(
      renderToStaticMarkup(
        <Skills skills={[{ group: "Empty", items: [] }]} title="Skills" />,
      ),
    ).toBe("");
    const html = renderToStaticMarkup(
      <Skills
        skills={[
          { group: "Frontend", items: ["React"] },
          { group: "Empty", items: [] },
        ]}
        title="Skills"
      />,
    );
    expect(html).toContain("Frontend");
    expect(html).not.toContain("Empty");
  });
});

describe("EducationLanguages", () => {
  const copy = {
    education: "Education",
    certificates: "Certificates",
    languages: "Languages",
    newTab: "(new tab)",
  };
  const certificate = {
    name: "Course",
    issuer: "School",
    year: 2026,
    url: null,
  };
  const education = [{ degree: "BSc", school: "University", years: "2012" }];
  const languages = [{ name: "English", level: "C1" }];

  it("renders nothing when all are empty", () => {
    expect(
      renderToStaticMarkup(
        <EducationLanguages
          education={[]}
          certificates={[]}
          languages={[]}
          copy={copy}
        />,
      ),
    ).toBe("");
  });

  it("puts the certificates under education, in its column", () => {
    const html = renderToStaticMarkup(
      <EducationLanguages
        education={education}
        certificates={[certificate]}
        languages={languages}
        copy={copy}
      />,
    );
    expect(html).toMatch(
      /<div class="flex flex-col gap-8"><section aria-labelledby="education-h">.*<\/section><section aria-labelledby="certificates-h">.*<\/section><\/div><section aria-labelledby="languages-h">/,
    );
    const alone = renderToStaticMarkup(
      <EducationLanguages
        education={[]}
        certificates={[certificate]}
        languages={[]}
        copy={copy}
      />,
    );
    expect(alone).toContain('id="certificates-h"');
    expect(alone).not.toContain('id="education-h"');
  });

  it("leaves out the empty one", () => {
    const html = renderToStaticMarkup(
      <EducationLanguages
        education={education}
        certificates={[]}
        languages={[]}
        copy={copy}
      />,
    );
    expect(html).toContain('id="education-h"');
    expect(html).not.toContain('id="languages-h"');
    const other = renderToStaticMarkup(
      <EducationLanguages
        education={[]}
        certificates={[]}
        languages={languages}
        copy={copy}
      />,
    );
    expect(other).not.toContain('id="education-h"');
    expect(other).toContain("<dt>English</dt><dd>C1</dd>");
    expect(other).not.toContain('id="certificates-h"');
  });
});

describe("Certificates", () => {
  const copy = { title: "Certificates", newTab: "(new tab)" };

  it("renders nothing without certificates", () => {
    expect(
      renderToStaticMarkup(<Certificates certificates={[]} copy={copy} />),
    ).toBe("");
  });

  it("links a certificate to its check page, and shows one without as text", () => {
    const html = renderToStaticMarkup(
      <Certificates
        certificates={[
          {
            name: "Checked",
            issuer: "Udemy",
            year: 2026,
            url: "https://ude.my/UC-1",
          },
          { name: "Paper", issuer: "School", year: 2018, url: null },
        ]}
        copy={copy}
      />,
    );
    expect(html).toContain(
      '<a class="mk-link" href="https://ude.my/UC-1" target="_blank" rel="noopener noreferrer">Checked',
    );
    expect(html).toContain('<span class="text-muted">Udemy, 2026</span>');
    expect(html).toContain("<strong>Paper</strong>");
    expect(html.match(/<a /g)).toHaveLength(1);
  });
});

describe("CvIntro", () => {
  const intro = (cv: CvContent) =>
    renderToStaticMarkup(<CvIntro locale="ru" cv={cv} dictionary={ru} />);
  const cv = cvContent.ru;

  it("shows the status before the city when it is on", () => {
    const html = intro({ ...cv, profile: { ...cv.profile, showStatus: true } });
    expect(html).toContain(`${ru.home.status} · ${cv.profile.city}`);
  });

  it("shows only the city otherwise", () => {
    const html = intro({
      ...cv,
      profile: { ...cv.profile, showStatus: false },
    });
    expect(html).not.toContain(ru.home.status);
    expect(html).toContain(`</span>${cv.profile.city}</p>`);
  });

  it("sets the role in bold when the headline opens with it", () => {
    const html = intro({
      ...cv,
      profile: { ...cv.profile, role: "Engineer" },
      headline: "Engineer — builds sites.",
    });
    expect(html).toContain("<strong");
    expect(html).toMatch(/>Engineer<\/strong> — builds sites\.<\/p>/);
  });

  it("leaves a headline without the role as it is", () => {
    const html = intro({
      ...cv,
      profile: { ...cv.profile, role: "Engineer" },
      headline: "Builds sites.",
    });
    expect(html).not.toContain("<strong");
    expect(html).toContain(">Builds sites.</p>");
  });

  it("downloads the locale's PDF and links the locale's contact page", () => {
    const html = intro(cv);
    expect(html).toContain('href="/cv/mluk-cv-ru.pdf" download=""');
    expect(html).toContain('href="/ru/contact"');
  });

  it("lists the profiles under the headline, before the buttons", () => {
    const html = intro(cv);
    const links = html.indexOf(`aria-label="${ru.home.profiles}"`);
    expect(html.indexOf("</h1>")).toBeLessThan(links);
    expect(links).toBeLessThan(html.indexOf('href="/cv/mluk-cv-ru.pdf"'));
  });
});
