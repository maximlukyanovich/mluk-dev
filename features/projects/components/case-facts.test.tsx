import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import en from "@/shared/i18n/dictionaries/en.json";
import ru from "@/shared/i18n/dictionaries/ru.json";

import { testProject } from "../lib/test-projects";
import { statuses, type Project, type Status } from "../lib/types";
import { CasePanel, CasePills } from "./case-facts";

const copyOf = (dictionary: typeof en) => ({
  ...dictionary.projects,
  newTab: dictionary.site.newTab,
});

const render = (status: Status | null, dictionary = en) => {
  const project = testProject(1, "personal", "product", { status });
  const copy = copyOf(dictionary);
  return [
    renderToStaticMarkup(<CasePills project={project} copy={copy} />),
    renderToStaticMarkup(<CasePanel project={project} copy={copy} />),
  ];
};

const dots = (html: string) => html.match(/<span class="mk-dot[^"]*"/g) ?? [];

describe("CasePills and CasePanel", () => {
  it.each(statuses)("draw the %s dot in both places", (status) => {
    const dot =
      status === "closed"
        ? '<span class="mk-dot is-closed"'
        : '<span class="mk-dot"';
    for (const html of render(status)) {
      expect(dots(html)).toEqual([dot]);
      expect(html).toContain(en.projects.status[status]);
    }
  });

  it("label a closed project in Russian", () => {
    for (const html of render("closed", ru)) {
      expect(html).toContain("Закрыт");
    }
  });

  it("draw no dot without a status", () => {
    for (const html of render(null)) expect(dots(html)).toEqual([]);
  });

  const linksOf = (links: Project["links"], dictionary = en) => {
    const project = testProject(1, "personal", "product", { links });
    const copy = copyOf(dictionary);
    return [
      renderToStaticMarkup(<CasePills project={project} copy={copy} />),
      renderToStaticMarkup(<CasePanel project={project} copy={copy} />),
    ].map((html) =>
      [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(
        ([, href, inner]) => [href, inner.replace(/<[^>]+>/g, "")],
      ),
    );
  };

  it("link the demo as Demo, a primary button between Live and Code", () => {
    const links = {
      live: "https://a.dev",
      demo: "https://demo.a.dev",
      code: "https://github.com/a",
    };
    for (const rendered of linksOf(links)) {
      expect(rendered).toEqual([
        ["https://a.dev", `Live ${en.site.newTab}`],
        ["https://demo.a.dev", `Demo ${en.site.newTab}`],
        ["https://github.com/a", `Code ${en.site.newTab}`],
      ]);
    }
    for (const rendered of linksOf(links, ru)) {
      expect(rendered[1]).toEqual([
        "https://demo.a.dev",
        `Демо ${ru.site.newTab}`,
      ]);
    }
    const project = testProject(1, "personal", "product", { links });
    const panel = renderToStaticMarkup(
      <CasePanel project={project} copy={copyOf(en)} />,
    );
    expect(panel).toMatch(
      /<a [^>]*class="[^"]*mk-btn-primary[^"]*"[^>]*href="https:\/\/demo\.a\.dev"/,
    );
    const [pills] = linksOf({
      live: null,
      demo: "https://demo.a.dev",
      code: null,
    });
    expect(pills).toHaveLength(1);
  });

  it("leave Demo out without the link, an empty string too", () => {
    for (const demo of [null, ""]) {
      for (const rendered of linksOf({
        live: null,
        demo,
        code: "https://github.com/a",
      })) {
        expect(rendered.map(([href]) => href)).toEqual([
          "https://github.com/a",
        ]);
      }
    }
  });
});
