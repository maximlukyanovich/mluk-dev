import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Tile } from "../lib/types";
import { ContactTile } from "./contact-tile";

const tile = (overrides: Partial<Tile>): Tile => ({
  key: "t",
  number: 1,
  sign: { kind: "contacts" },
  name: "Name",
  handle: "handle",
  href: "/en/contact",
  purpose: "Purpose",
  action: "Open",
  preferred: false,
  ...overrides,
});
const render = (overrides: Partial<Tile>) =>
  renderToStaticMarkup(
    <ContactTile tile={tile(overrides)} newTab="opens in a new tab" />,
  );

describe("ContactTile", () => {
  it("opens another site in a new tab, with the sign and its label", () => {
    const html = render({ href: "https://seclgroup.com/contact/" });
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("opens in a new tab");
  });

  it("keeps a page of this site in the tab, without the new-tab sign", () => {
    const html = render({ href: "/en/contact" });
    expect(html).toMatch(/^<a class="[^"]*mk-tile[^"]*" href="\/en\/contact">/);
    expect(html).not.toContain("target=");
    expect(html).not.toContain("opens in a new tab");
  });

  it("writes an email as a plain link, without the new-tab sign", () => {
    const html = render({
      href: "mailto:hello@mluk.dev",
      sign: { kind: "channel", id: "email" },
    });
    expect(html).toMatch(/^<a class="[^"]*" href="mailto:hello@mluk.dev">/);
    expect(html).not.toContain("target=");
    expect(html).not.toContain("opens in a new tab");
  });

  it("shows a company's logo in the sign's place, and the badge when preferred", () => {
    const html = render({
      href: "https://seclgroup.com/contact/",
      sign: { kind: "logo", src: "/credits/secl-group.svg" },
      preferred: true,
      number: 1,
    });
    expect(html).toMatch(/<img[^>]*alt=""[^>]*class="mk-tile-logo"/);
    expect(html).toContain('<span class="mk-card-no">01</span>');
    expect(html).toContain('<span class="mk-tile-badge">Purpose</span>');
  });

  it("shows the contacts sign on the tile that leads to the contact page", () => {
    expect(render({})).toContain("lucide-contact");
  });
});
