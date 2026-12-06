/**
 * Partial 2028 presidential primary calendar.
 * Only dates stated in individual official state sources belong here.
 * Absence from this list means unknown/not yet verified, never "no primary".
 */
export type PresidentialPrimaryVerification =
  | "official_date_published"
  | "official_date_published_subject_to_change"
  | "official_statutory_date_conditional";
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
    abbreviation: "CA",
    jurisdiction: "California",
    date: "2028-03-07",
    primaryType: "Presidential primary election",
    sourceAuthority: "California Secretary of State",
    sourceUrl: "https://www.sos.ca.gov/elections/political-parties/political-party-qualification/",
    verification: "official_date_published",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "The California Secretary of State's political-party qualification page explicitly identifies March 7, 2028 as the presidential primary election. The page lists parties currently qualified to participate; this entry does not infer candidate lists, ballot access deadlines or the final ballot configuration.",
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
    notes: "Official page states March 21, 2028. Florida describes this as a closed primary: only voters registered with the relevant party may vote in that party's PPP; if a party submits only one nominee, no PPP ballot or election is conducted for that party.",
  },
  {
    abbreviation: "LA",
    jurisdiction: "Louisiana",
    date: "2028-03-25",
    primaryType: "Presidential Preference Primary / Party Primary",
    sourceAuthority: "Louisiana Secretary of State",
    sourceUrl: "https://www.sos.la.gov/ElectionsAndVoting/PublishedDocuments/ElectionsCalendar2028.pdf",
    verification: "official_date_published_subject_to_change",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "The official 2028 elections calendar lists March 25, 2028 for the Presidential Preference Primary / Party Primary and says dates are subject to change by the legislature. The same calendar lists presidential qualifying for December 15–17, 2027. Recheck against any later revised calendar before publication.",
  },
  {
    abbreviation: "ME",
    jurisdiction: "Maine",
    date: "2028-03-07",
    primaryType: "Presidential primary date set by statute; party contests conditional",
    sourceAuthority: "Maine Legislature — Title 21-A, §441",
    sourceUrl: "https://www.legislature.maine.gov/statutes/21-A/title21-Asec441.html",
    verification: "official_statutory_date_conditional",
    lastReviewed: "2026-12-06",
    publishable: false,
    notes: "Maine law requires each party's state committee to certify by October 1, 2027 whether a presidential nomination contest exists. After certification by one or more parties, the Secretary of State announces which parties will hold a primary, on the first Tuesday after the first Monday in March 2028 (March 7). The date is statutory, but party participation is not yet confirmed.",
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
    notes: "Official page states March 7, 2028; only major parties participate and each has a separate ballot. Party chairs must submit candidate lists by January 4, 2028 (63 days before the primary). Minnesota's separate regular state primary is August 8, 2028.",
  },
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
    notes: "The official page explicitly says dates are subject to changes from the 2027 legislative session. The Texas Secretary of State candidate guide says both the Democratic and Republican parties will hold presidential primaries on this date.",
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
    notes: "Official 2028 page lists the major-party primary for March 7, 2028. Major-party presidential candidate petitions, consent forms and fee are due December 15, 2027 by 5 p.m.; independent candidate deadline is August 1, 2028 and minor-party deadline is August 3, 2028.",
  },
];
export function getPresidentialPrimaryDate(abbreviation: string): PresidentialPrimaryDate | undefined {
  return PRESIDENTIAL_PRIMARY_CALENDAR.find(row => row.abbreviation === abbreviation.toUpperCase());
}
