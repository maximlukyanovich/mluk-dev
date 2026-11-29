import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import en from "@/shared/i18n/dictionaries/en.json";
import ru from "@/shared/i18n/dictionaries/ru.json";

import { testProject } from "../lib/test-projects";
import { statuses, type Status } from "../lib/types";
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
});
