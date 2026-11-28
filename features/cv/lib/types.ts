/** `content/cv/<locale>.json`; the JSON is checked by assignment to this type. */
export type CvContent = {
  profile: Profile;
  /** The line under the name on the CV page. */
  headline: string;
  /** The paragraph under the header of the PDF. */
  summary: string;
  /** The paragraphs of the About section on the CV page; empty, no section. */
  about: string[];
  /** Newest first; of two that started the same year, the main job first. */
  experience: Experience[];
  skills: { group: string; items: string[] }[];
  education: { degree: string; school: string; years: string }[];
  /** Newest first; under Education. Empty, no section. */
  certificates: Certificate[];
  languages: { name: string; level: string }[];
  /** ISO date of the last change: "Updated" in the PDF, `dateModified`. */
  updated: string;
};

export type Experience = {
  start: number;
  /** null while the job goes on — labelled from the dictionary, not here. */
  end: number | null;
  role: string;
  company: Company;
  summary: string;
  stack: string[];
};

/** The employer of a job, shown as the kit's Feat under the role. */
export type Company = {
  name: string;
  /** Its site; null shows the name as text. */
  href: string | null;
  /** A square mark under `public/cv/companies/`; null shows none. */
  logo: string | null;
};

export type Certificate = {
  /** As the issuer writes it — not translated. */
  name: string;
  issuer: string;
  year: number;
  /** The page that checks it; null shows the name as text. */
  url: string | null;
};

export type Profile = {
  name: { first: string; last: string };
  role: string;
  city: string;
  /** The sentence under the name on the home page. */
  lead: string;
  /**
   * Shows the busy status ("On a project", an amber dot) on the photo and
   * over the CV and How I work — not a job search. The PDF never prints it.
   */
  showStatus: boolean;
  /** A square image under `public/`; null shows the placeholder. */
  photo: { src: string; alt: string } | null;
  /** The languages shown at the top of the profile card, e.g. `EN · RU`. */
  languages: string;
  facts: { term: string; value: string }[];
};
