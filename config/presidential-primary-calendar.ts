/**
 * Partial 2028 presidential primary calendar.
 * Only dates stated on individual official state election authority pages belong here.
 * Absence from this list means unknown/not yet verified, never "no primary".
 */
export type PresidentialPrimaryVerification =
  | "official_date_published"
  | "official_date_published_subject_to_change";
export interface PresidentialPrimaryDate {
  abbreviation: string;
  jurisdiction: string;
  date: string;
  primaryType: string;
  sourceAuthority: string;
  sourceUrl: string;
  verification: PresidentialPrimaryVerification;
  lastReviewed: string;
  publishable: false;
  notes: string;
}
export const PRESIDENTIAL_PRIMARY_CALENDAR: PresidentialPrimaryDate[] = [
  {
    abbreviation: "TX",
    jurisdiction: "Texas",
    date: "2028-03-07",
    primaryType: "Statewide primary election; presidential candidates participate through party primary ballots",
    sourceAuthority: "Texas Secretary of State",
    sourceUrl: "https://www.sos.texas.gov/elections/important-election-dates",
    verification: "official_date_published_subject_to_change",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "The official page explicitly says dates are subject to changes from the 2027 legislative session.",
  },
  {
    abbreviation: "FL",
    jurisdiction: "Florida",
    date: "2028-03-21",
    primaryType: "Presidential Preference Primary (PPP)",
    sourceAuthority: "Florida Department of State — Division of Elections",
    sourceUrl: "https://dos.fl.gov/elections/for-voters/presidential-election-year/",
    verification: "official_date_published",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "Official page states March 21, 2028; Florida describes this as a closed primary.",
  },
  {
    abbreviation: "VT",
    jurisdiction: "Vermont",
    date: "2028-03-07",
    primaryType: "Major-party presidential primary",
    sourceAuthority: "Vermont Secretary of State",
    sourceUrl: "https://sos.vermont.gov/elections/election-info-resources/candidates/presidential-candidates",
    verification: "official_date_published",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "Official 2028 presidential candidate information page lists the major-party primary for March 7, 2028.",
  },
  {
    abbreviation: "MN",
    jurisdiction: "Minnesota",
    date: "2028-03-07",
    primaryType: "Presidential Nomination Primary (major parties)",
    sourceAuthority: "Minnesota Secretary of State",
    sourceUrl: "https://www.sos.mn.gov/elections-voting/how-elections-work/presidential-primary/",
    verification: "official_date_published",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "Official page states March 7, 2028; Minnesota's separate regular state primary is August 8, 2028.",
  },
];
export function getPresidentialPrimaryDate(abbreviation: string): PresidentialPrimaryDate | undefined {
  return PRESIDENTIAL_PRIMARY_CALENDAR.find(row => row.abbreviation === abbreviation.toUpperCase());
}
