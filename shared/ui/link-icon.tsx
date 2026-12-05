import { Contact, Globe, Mail, Rss } from "lucide-react";
import type { ReactNode } from "react";

import type { ChannelId } from "@/shared/lib/site";
import { BrandGlyph } from "@/shared/ui/brand-glyph";

/**
 * The sign before a link's text, by what the link leads to (pages canvas
 * 12–18 · А, owner 2026-12-04): the kit's `.mk-glyph`, decorative — the
 * text beside it names the link. Its size and spacing come from where it
 * stands (kit.css): 16px in a text link, 14px in the footer and the author
 * box, 24px in a channel tile, the button's gap in a button.
 *
 * One meaning, one sign: a channel — its brand glyph, email — `Mail`; the
 * RSS feed — `Rss`; a live site — `Globe`, as How I work's Launch step;
 * code — the GitHub glyph, only for a link to github.com; the contact page
 * itself, from How I work's last tile — `Contact` (owner, 2026-12-05).
 *
 * GitHub's glyph, which the brand allows only in black or white, wears the
 * kit's `.mk-glyph-mono`: the theme's text colour, not the link's, so it
 * stays put on hover as the other brands' colours do (owner, 2026-12-05).
 * Mail, Rss and Globe are the link's own signs and follow its colour.
 */
const lucide = {
  className: "mk-glyph",
  strokeWidth: 1.8,
  "aria-hidden": true,
} as const;

const githubGlyph = () => (
  <BrandGlyph brand="github" className="mk-glyph mk-glyph-mono" />
);

/** Every channel has its sign: a new `ChannelId` does not compile without one. */
const channelGlyphs: Record<ChannelId, () => ReactNode> = {
  email: () => <Mail {...lucide} />,
  linkedin: () => <BrandGlyph brand="linkedin" className="mk-glyph" />,
  github: githubGlyph,
  telegram: () => <BrandGlyph brand="telegram" className="mk-glyph" />,
  whatsapp: () => <BrandGlyph brand="whatsapp" className="mk-glyph" />,
  instagram: () => <BrandGlyph brand="instagram" className="mk-glyph" />,
};

export function ChannelGlyph({ id }: { id: ChannelId }) {
  return channelGlyphs[id]();
}

/** The RSS feed. */
export function FeedGlyph() {
  return <Rss {...lucide} />;
}

/** The contact page, from a tile that leads there. */
export function ContactsGlyph() {
  return <Contact {...lucide} />;
}

/** A project's live site. */
export function LiveGlyph() {
  return <Globe {...lucide} />;
}

/**
 * A project's code: the GitHub glyph when the link goes to github.com
 * itself, nothing for another host or an address that does not parse.
 */
export function codeGlyph(href: string): ReactNode {
  let host: string;
  try {
    host = new URL(href).hostname;
  } catch {
    return null;
  }
  return host === "github.com" ? githubGlyph() : null;
}

/**
 * The sign and the word kept together (the kit's `.mk-glyph-label`): they
 * never part at a line break, and in the footer's phone link — a 44px
 * `inline-flex` — the span keeps the text's baseline. A new-tab sign goes
 * after it, outside.
 */
export function GlyphLabel({
  glyph,
  children,
}: {
  glyph: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className="mk-glyph-label">
      {glyph}
      {children}
    </span>
  );
}
