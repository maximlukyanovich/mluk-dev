import { ExternalLink } from "@/shared/ui/external-link";

import type { Certificate } from "../lib/types";

type CertificatesProps = {
  certificates: readonly Certificate[];
  copy: { title: string; newTab: string };
};

/**
 * Certificates on the CV (kit, Education): under Education in its column,
 * a row each — the name, a link to its check page when it has one and bold
 * text otherwise, then the issuer and the year. No certificates, no section.
 */
export function Certificates({ certificates, copy }: CertificatesProps) {
  if (!certificates.length) return null;

  return (
    <section aria-labelledby="certificates-h">
      <h2 className="font-display text-display-h2" id="certificates-h">
        {copy.title}
      </h2>
      <ul className="mt-4 flex flex-col gap-2">
        {certificates.map(({ name, issuer, year, url }) => (
          <li key={`${name}-${issuer}-${year}`}>
            {url ? (
              <ExternalLink className="mk-link" href={url} newTab={copy.newTab}>
                {name}
              </ExternalLink>
            ) : (
              <strong>{name}</strong>
            )}{" "}
            ·{" "}
            <span className="text-muted">
              {issuer}, {year}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
