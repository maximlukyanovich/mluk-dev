import { cn } from "@/shared/lib/cn";
import { channels } from "@/shared/lib/site";
import { ExternalLink } from "@/shared/ui/external-link";

/** The profiles the first screens link to, in this order. */
const profiles = [channels.github, channels.linkedin];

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
 * No canvas frame draws them: the owner asked for them on both first screens
 * (owner, 2026-11-29). GitHub comes first here and LinkedIn first on the print
 * sheet (`cv-print.tsx`) — intentional for now and open to change (owner,
 * 2026-11-29).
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
      {shown.map(({ name, href }) => (
        <li key={name}>
          <ExternalLink className="mk-link" href={href} newTab={newTab}>
            {name}
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}
