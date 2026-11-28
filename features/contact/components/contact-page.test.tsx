import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { dictionaryFor } from "@/shared/i18n/dictionaries";

import { contactContent } from "../lib/content";
import { ContactPage } from "./contact-page";

// The offset reads the clock under `use cache`, which needs Next's runtime.
vi.mock("../lib/offset-now", () => ({
  utcOffsetNow: async () => "UTC+4",
}));

const en = dictionaryFor("en");
const replies = contactContent.en.replies;

async function page(busy: boolean) {
  const element = await ContactPage({
    locale: "en",
    dictionary: en,
    status: { busy },
  });
  return renderToStaticMarkup(element);
}

describe("ContactPage", () => {
  it("says the owner is on a project with the amber dot while the status shows", async () => {
    const html = await page(true);
    expect(html).toContain(
      `<p class="mk-eyebrow"><span class="mk-dot is-busy" aria-hidden="true"></span>${en.contact.eyebrow.replace("{replies}", replies)}</p>`,
    );
  });

  it("gives the reply time alone with the plain dot otherwise", async () => {
    const html = await page(false);
    expect(html).toContain(
      `<p class="mk-eyebrow"><span class="mk-dot" aria-hidden="true"></span>${en.contact.eyebrowNoStatus.replace("{replies}", replies)}</p>`,
    );
    expect(html).not.toContain(en.home.status);
  });

  it("hides the status row's dot from a screen reader", async () => {
    expect(await page(true)).toContain(
      '<li class="mk-status-row-lead"><span class="mk-dot" aria-hidden="true"></span>',
    );
  });
});
