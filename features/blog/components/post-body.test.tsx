import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { dictionaryFor } from "@/shared/i18n/dictionaries";

import { mdxComponents } from "./post-body";

const dictionary = dictionaryFor("en");
const A = mdxComponents("en", dictionary).a as ComponentType<{
  href?: string;
  children?: string;
}>;
const render = (href: string) =>
  renderToStaticMarkup(<A href={href}>a link</A>);

describe("mdxComponents: a", () => {
  it("opens a link to another site in a new tab, as ExternalLink", () => {
    const html = render("https://nextjs.org/docs");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain(dictionary.site.newTab);
  });

  it.each(["/en/projects/agent-tools", "#user-content-fn-1", "mailto:a@b.c"])(
    "keeps %s in the same tab",
    (href) => {
      const html = render(href);
      expect(html).toBe(`<a href="${href}">a link</a>`);
    },
  );
});
