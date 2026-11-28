import type { CvContent } from "../lib/types";
import { Certificates } from "./certificates";

type EducationLanguagesProps = {
  education: CvContent["education"];
  certificates: CvContent["certificates"];
  languages: CvContent["languages"];
  copy: {
    education: string;
    certificates: string;
    languages: string;
    newTab: string;
  };
};

/**
 * Education and languages side by side on the CV (canvas, CV-A and M-CV;
 * kit, Education): education with its certificates under it in one column,
 * languages as the kit's facts in the other. An empty one is left out, and
 * with all of them empty, the row.
 */
export function EducationLanguages({
  education,
  certificates,
  languages,
  copy,
}: EducationLanguagesProps) {
  if (!education.length && !certificates.length && !languages.length) {
    return null;
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6 pt-14 sm:pt-18">
      {(education.length > 0 || certificates.length > 0) && (
        <div className="flex flex-col gap-8">
          {education.length > 0 && (
            <section aria-labelledby="education-h">
              <h2 className="font-display text-display-h2" id="education-h">
                {copy.education}
              </h2>
              <ul className="mt-4 flex flex-col gap-2">
                {education.map(({ degree, school, years }) => (
                  <li key={`${degree}-${school}-${years}`}>
                    <strong>{degree}</strong> ·{" "}
                    <span className="text-muted">
                      {school}, {years}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Certificates
            certificates={certificates}
            copy={{ title: copy.certificates, newTab: copy.newTab }}
          />
        </div>
      )}
      {languages.length > 0 && (
        <section aria-labelledby="languages-h">
          <h2 className="font-display text-display-h2" id="languages-h">
            {copy.languages}
          </h2>
          <dl className="mk-facts mt-4">
            {languages.map(({ name, level }) => (
              <div key={name} className="contents">
                <dt>{name}</dt>
                <dd>{level}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
