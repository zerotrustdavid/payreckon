/**
 * Who runs PayReckon, as UK law requires a website to say.
 *
 * The Company, Limited Liability Partnership and Business (Names and Trading
 * Disclosures) Regulations 2015, reg 24 and 25, require a company's website to
 * show its registered name, the part of the UK it is registered in, its
 * registered number and its registered office address:
 * https://www.legislation.gov.uk/uksi/2015/17/part/6
 *
 * The Electronic Commerce (EC Directive) Regulations 2002, reg 6, add an email
 * address that makes it possible to contact the provider rapidly:
 * https://www.legislation.gov.uk/uksi/2002/2013/regulation/6
 *
 * Every page that states these reads them from here, so they cannot disagree.
 * The registered office must match the Companies House register exactly:
 * change it here only after the change has been filed there.
 */
export const COMPANY = {
  legalName: "Invision Solutions Ltd",
  number: "16056944",
  registeredIn: "England and Wales",
  registeredOffice: ["The Filaments", "Gore Street", "Salford", "M3 5FP", "England"],
} as const;

/** The registered office on one line, for sentences. */
export const REGISTERED_OFFICE_LINE = COMPANY.registeredOffice.join(", ");

/**
 * The mailbox for PayReckon itself: feedback lands here, and it is the address
 * for privacy requests, complaints and anything else about the site.
 */
export const CONTACT_ADDRESS = "payreckon@invisionsolutions.co.uk";

/** Security reports only, matching security.txt and SECURITY.md. */
export const SECURITY_ADDRESS = "david@invisionsolutions.co.uk";

/** The date shown on the privacy, cookie, terms and accessibility pages. */
export const LEGAL_PAGES_UPDATED = "9 December 2026";
