import { cn } from "@/shared/lib/cn";
import { channels, inChannelOrder } from "@/shared/lib/site";
import { ExternalLink } from "@/shared/ui/external-link";
import { ChannelGlyph, GlyphLabel } from "@/shared/ui/link-icon";

/** The profiles the first screens link to, in `channelOrder`. */
const profiles = inChannelOrder(["linkedin", "github"]).map((id) => ({
  id,
  ...channels[id],
}));

type ProfileLinksProps = {
  /** `home.profiles` — the list's name for a screen reader. */
  label: string;
  /** `site.newTab`. */
  newTab: string;
  className?: string;
};

/**
 * The owner's GitHub and LinkedIn on the first screen — beside the home
 * page's buttons, under the CV's headline: links in the contact strip's
 * style, quieter than the buttons. A profile without an address is left out.
 *
 * The owner asked for them on both first screens (owner, 2026-11-29); the
 * pages canvas draws them in 14 · А: each with its sign before the name, as
 * in the contact strip. LinkedIn comes before GitHub, as everywhere
 * (`channelOrder`).
 */
export function ProfileLinks({ label, newTab, className }: ProfileLinksProps) {
  const shown = profiles.filter(
    (profile): profile is typeof profile & { href: string } =>
      profile.href !== null,
  );
  if (shown.length === 0) return null;

  return (
    <ul
      className={cn("flex flex-wrap gap-x-5 gap-y-2", className)}
      aria-label={label}
    >
      {shown.map(({ id, name, href }) => (
        <li key={id}>
          <ExternalLink className="mk-link" href={href} newTab={newTab}>
            <GlyphLabel glyph={<ChannelGlyph id={id} />}>{name}</GlyphLabel>
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}
