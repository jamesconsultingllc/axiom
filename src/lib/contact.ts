export const contactEmail = "contact@axiomdevelop.com";
export const contactEmailHref = `mailto:${contactEmail}`;

/** Public address used in share previews. Change it once axiomdevelop.com serves this site. */
export const siteOrigin = "https://axiom.jamesconsulting.biz";

/**
 * Details that need Daryl's approval before they are public. The site leaves out whatever is
 * missing here, so add a value only once it is approved.
 */
export const approved: {
  /** As it should be read, for example "(404) 555-0142". */
  phone?: string;
  linkedin?: string;
  /** EME Construction's website. */
  emeWebsite?: string;
  /** Address of the founder portrait. */
  portrait?: string;
  /** Address of the public company profile PDF. */
  profile?: string;
} = {};
