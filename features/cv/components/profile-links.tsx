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
