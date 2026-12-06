/**
 * Explicit 2028 readiness gates. This is a checklist of evidence still required,
 * not a populated race roster or a claim that the linked authorities have published
 * all cycle-specific data. Keep records non-publishable until each gate is reviewed.
 */
export type ReadinessStatus =
  | "authority_identified"
  | "cycle_data_pending"
  | "awaiting_official_release";

export interface ElectionReadinessItem {
  id: string;
  electionId: "president_2028" | "senate_2028" | "house_2028";
  area: "candidate_roster" | "contest_roster" | "primary_calendar" | "district_boundaries" | "polling";
  status: ReadinessStatus;
  requiredEvidence: string[];
  authorities: Array<{ name: string; url: string; role: string }>;
  reviewedAt: string;
  publishable: false;
  note: string;
}

const REVIEWED_AT = "2026-12-06";

/**
 * These entries deliberately describe missing evidence. They must not be used to
 * synthesize candidates, races, calendars, boundaries, poll records or ratings.
 */
export const ELECTION_2028_READINESS: ElectionReadinessItem[] = [
  {
    id: "president-2028-candidate-roster",
    electionId: "president_2028",
    area: "candidate_roster",
    status: "cycle_data_pending",
    requiredEvidence: [
      "Official state ballot-access or certified ballot evidence for each jurisdiction",
      "FEC registration is corroborating campaign-finance evidence, not a complete ballot list",
    ],
    authorities: [
      { name: "Federal Election Commission", url: "https://www.fec.gov/data/elections/president/2028/", role: "Registered presidential campaign committees; not a complete ballot roster" },
      { name: "State election authorities", url: "https://www.usa.gov/voting", role: "Official state ballot access and certified election information" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false,
    note: "No candidate names or ballot status are inferred from campaign announcements or FEC registration alone.",
  },
  {
    id: "president-2028-primary-calendar",
    electionId: "president_2028",
    area: "primary_calendar",
    status: "cycle_data_pending",
    requiredEvidence: ["Official 2028 state primary dates and deadlines, verified state by state"],
    authorities: [
      { name: "Federal Election Commission election dates", url: "https://www.fec.gov/introduction-campaign-finance/how-to-research-public-records/election-dates/", role: "Federal election-date reference; prior-cycle material is not a complete 2028 calendar" },
      { name: "State election authorities", url: "https://www.usa.gov/voting", role: "Official state calendars and ballot-access deadlines" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false,
    note: "No state primary date is populated until the relevant 2028 authority publishes and confirms it.",
  },
  {
    id: "senate-2028-contest-roster",
    electionId: "senate_2028",
    area: "contest_roster",
    status: "cycle_data_pending",
    requiredEvidence: [
      "Official U.S. Senate Class III roster for seats with terms expiring January 3, 2029",
      "State-level confirmation of each expected regular 2028 contest",
      "Separately verified special-election designations and dates",
      "Official state election authority confirmation for each contest",
    ],
    authorities: [
      { name: "U.S. Senate Class III roster", url: "https://www.senate.gov/senators/Class_III.htm", role: "Official Senate class and term-expiration reference; identifies expected regular seat cycle, not state-certified ballot contests" },
      { name: "Federal Election Commission election dates", url: "https://www.fec.gov/introduction-campaign-finance/how-to-research-public-records/election-dates/", role: "Federal and state election-date reference" },
      { name: "State election authorities", url: "https://www.usa.gov/voting", role: "Official state contest, filing and ballot information" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false,
    note: "The official Senate Class III roster identifies 34 expected regular seats with terms expiring January 3, 2029. Each state must still confirm its 2028 contest, primary calendar, filing deadlines and ballot certification. Possible special elections in other classes remain separate and unconfirmed."
  },
  {
    id: "senate-2028-primary-calendar",
    electionId: "senate_2028",
    area: "primary_calendar",
    status: "cycle_data_pending",
    requiredEvidence: ["Official 2028 primary dates and candidate filing deadlines for each contest state"],
    authorities: [
      { name: "State election authorities", url: "https://www.usa.gov/voting", role: "Official state calendars and filing deadlines" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false,
    note: "No prior-cycle calendar is copied forward as a 2028 date.",
  },
  {
    id: "house-2028-district-boundaries",
    electionId: "house_2028",
    area: "district_boundaries",
    status: "awaiting_official_release",
    requiredEvidence: [
      "Census Bureau 121st Congress district geography products",
      "State-submitted plans and intervening legal changes checked",
      "Exact source vintage, download URL, retrieval time and checksum",
    ],
    authorities: [
      { name: "U.S. Census Bureau congressional districts", url: "https://www.census.gov/programs-surveys/decennial-census/about/rdo/congressional-districts.html", role: "Official congressional-district geography by Congress" },
      { name: "U.S. Census Bureau TIGER/Line", url: "https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html", role: "Boundary files and geographic identifiers" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false,
    note: "CD120 / 2026 geometry is not treated as definitive 2028 House geography; wait for 121st Congress products.",
  },
  {
    id: "house-2028-district-roster",
    electionId: "house_2028",
    area: "contest_roster",
    status: "awaiting_official_release",
    requiredEvidence: [
      "Verified 121st Congress district identifiers",
      "State plan changes and litigation outcomes reviewed",
      "Official state election authority confirmation for district contests",
    ],
    authorities: [
      { name: "U.S. Census Bureau congressional districts", url: "https://www.census.gov/programs-surveys/decennial-census/about/rdo/congressional-districts.html", role: "Official district geography for the relevant Congress" },
      { name: "State election authorities", url: "https://www.usa.gov/voting", role: "Official state contest and ballot information" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false,
    note: "No district-level race rows are generated from the 120th Congress map.",
  },
  ...(["president_2028", "senate_2028", "house_2028"] as const).map(electionId => ({
    id: `${electionId}-polling-source`,
    electionId,
    area: "polling" as const,
    status: "cycle_data_pending" as const,
    requiredEvidence: [
      "A pollster or commissioning organization's original release",
      "Verified reuse terms, source attribution and complete poll methodology",
      "Correct office and geography, field dates, sample and candidate results",
    ],
    authorities: [
      { name: "AAPOR Standards and Ethics", url: "https://aapor.org/standards-and-ethics/", role: "Methodology and disclosure standards; not a polling-data feed" },
    ],
    reviewedAt: REVIEWED_AT,
    publishable: false as const,
    note: "No 2028 poll source is approved by this checklist alone; poll records still require row-level source and licence review.",
  })),
];

export function getElectionReadiness(electionId: string): ElectionReadinessItem[] {
  return ELECTION_2028_READINESS.filter(item => item.electionId === electionId);
}

export function isElectionReadyForPublication(electionId: string): boolean {
  const items = getElectionReadiness(electionId);
  return items.length > 0 && items.every(item => item.publishable && item.status === "authority_identified");
}
