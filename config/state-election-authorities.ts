/**
 * Official state election authority directory for the 2028 Election Center.
 * Seeded from the FEC State Election Offices directory. Directory membership
 * is not a page-level verification and does not confirm 2028 calendar publication.
 */
export type StateAuthorityReviewStatus = "not_reviewed" | "page_verified" | "2028_calendar_verified";
export interface StateElectionAuthority {
  abbreviation: string;
  jurisdiction: string;
  jurisdictionType: "state" | "district_of_columbia";
  office: string;
  url: string;
  directorySourceUrl: string;
  reviewStatus: StateAuthorityReviewStatus;
  lastReviewed: string;
  notes: string;
}
const FEC_DIRECTORY_URL = "https://www.fec.gov/introduction-campaign-finance/how-to-research-public-records/state-election-offices/";
const STATE_ROWS: Array<[string, string, string, string]> = [
  [
    "AL",
    "Alabama",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.alabama.gov/alabama-votes"
  ],
  [
    "AK",
    "Alaska",
    "Division of Elections, Office of the Lieutenant Governor",
    "https://www.elections.alaska.gov/"
  ],
  [
    "AZ",
    "Arizona",
    "Elections Division, Office of the Secretary of State",
    "https://azsos.gov/elections"
  ],
  [
    "AR",
    "Arkansas",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.arkansas.gov/elections"
  ],
  [
    "CA",
    "California",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.ca.gov/elections/political-parties/political-party-qualification/"
  ],
  [
    "CO",
    "Colorado",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.state.co.us/pubs/elections/main.html"
  ],
  [
    "CT",
    "Connecticut",
    "Legislation and Election Administration Division, Office of the Secretary of the State",
    "https://portal.ct.gov/en/SOTS/Common-Elements/V5-Template---Redesign/Elections--Voting--Home-Page"
  ],
  [
    "DE",
    "Delaware",
    "Office of the State Election Commissioner",
    "https://elections.delaware.gov/"
  ],
  [
    "FL",
    "Florida",
    "Division of Elections, Office of the Secretary of State",
    "https://dos.fl.gov/elections/for-voters/presidential-election-year/"
  ],
  [
    "GA",
    "Georgia",
    "Elections Division, Office of the Secretary of State",
    "https://sos.ga.gov/index.php/elections"
  ],
  [
    "HI",
    "Hawaii",
    "Office of Elections",
    "https://elections.hawaii.gov/"
  ],
  [
    "ID",
    "Idaho",
    "Elections Division, Office of the Secretary of State",
    "https://sos.idaho.gov/elections-division/"
  ],
  [
    "IL",
    "Illinois",
    "Illinois State Board of Elections",
    "https://www.elections.il.gov/"
  ],
  [
    "IN",
    "Indiana",
    "Indiana Election Division, Office of the Secretary of State",
    "https://www.in.gov/sos/elections/"
  ],
  [
    "IA",
    "Iowa",
    "Office of the Secretary of State",
    "https://sos.iowa.gov/"
  ],
  [
    "KS",
    "Kansas",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.ks.gov/"
  ],
  [
    "KY",
    "Kentucky",
    "Office of the Secretary of State (candidate information); State Board of Elections (results)",
    "https://www.sos.ky.gov/Pages/default.aspx"
  ],
  [
    "LA",
    "Louisiana",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.la.gov/ElectionsAndVoting/PublishedDocuments/ElectionsCalendar2028.pdf"
  ],
  [
    "ME",
    "Maine",
    "Bureau of Corporations, Elections and Commissions, Office of the Secretary of State",
    "https://www.legislature.maine.gov/statutes/21-A/title21-Asec441.html"
  ],
  [
    "MD",
    "Maryland",
    "State Board of Elections",
    "https://www.elections.maryland.gov/"
  ],
  [
    "MA",
    "Massachusetts",
    "Elections Division, Office of the Secretary of the Commonwealth",
    "https://www.sec.state.ma.us/ele/eleidx.htm"
  ],
  [
    "MI",
    "Michigan",
    "Elections Bureau, Office of the Secretary of State",
    "https://www.michigan.gov/sos/0,4670,7-127-1633---,00.html"
  ],
  [
    "MN",
    "Minnesota",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.mn.gov/elections-voting/how-elections-work/presidential-primary/"
  ],
  [
    "MS",
    "Mississippi",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.ms.gov/index.php/elections-voting"
  ],
  [
    "MO",
    "Missouri",
    "Office of the Secretary of State",
    "https://www.sos.mo.gov/elections/"
  ],
  [
    "MT",
    "Montana",
    "Office of the Secretary of State",
    "https://sosmt.gov/elections/"
  ],
  [
    "NE",
    "Nebraska",
    "Office of the Secretary of State",
    "https://sos.nebraska.gov/index"
  ],
  [
    "NV",
    "Nevada",
    "Office of the Secretary of State",
    "https://www.nvsos.gov/sos/elections"
  ],
  [
    "NH",
    "New Hampshire",
    "Office of the Secretary of State",
    "https://sos.nh.gov/"
  ],
  [
    "NJ",
    "New Jersey",
    "Division of Elections, Office of the Secretary of State",
    "https://www.state.nj.us/state/elections/index.shtml"
  ],
  [
    "NM",
    "New Mexico",
    "Office of the Secretary of State",
    "https://www.sos.state.nm.us/"
  ],
  [
    "NY",
    "New York",
    "New York State Board of Elections",
    "https://www.elections.ny.gov/"
  ],
  [
    "NC",
    "North Carolina",
    "State Board of Elections",
    "https://www.ncsbe.gov/"
  ],
  [
    "ND",
    "North Dakota",
    "Office of the Secretary of State",
    "https://sos.nd.gov/elections"
  ],
  [
    "OH",
    "Ohio",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.state.oh.us/elections/"
  ],
  [
    "OK",
    "Oklahoma",
    "Oklahoma State Election Board",
    "https://oklahoma.gov/elections.html"
  ],
  [
    "OR",
    "Oregon",
    "Elections Division, Office of the Secretary of State",
    "https://sos.oregon.gov/voting-elections/Pages/default.aspx"
  ],
  [
    "PA",
    "Pennsylvania",
    "Bureau of Commissions, Elections and Legislation, Department of State",
    "https://www.dos.pa.gov/VotingElections/Pages/default.aspx"
  ],
  [
    "RI",
    "Rhode Island",
    "Elections Division, Office of the Secretary of State (candidate information); Board of Elections (results)",
    "https://vote.sos.ri.gov/"
  ],
  [
    "SC",
    "South Carolina",
    "State Election Commission",
    "https://www.scvotes.gov/"
  ],
  [
    "SD",
    "South Dakota",
    "Office of the Secretary of State",
    "https://sdsos.gov/elections-voting/default.aspx"
  ],
  [
    "TN",
    "Tennessee",
    "Elections Division, Office of the Secretary of State",
    "https://sos.tn.gov/elections"
  ],
  [
    "TX",
    "Texas",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.texas.gov/elections/important-election-dates"
  ],
  [
    "UT",
    "Utah",
    "Elections Office, Office of the Lieutenant Governor",
    "https://vote.utah.gov/"
  ],
  [
    "VT",
    "Vermont",
    "Office of the Secretary of State",
    "https://sos.vermont.gov/elections/election-info-resources/candidates/presidential-candidates/"
  ],
  [
    "VA",
    "Virginia",
    "State Board of Elections",
    "https://www.elections.virginia.gov/"
  ],
  [
    "WA",
    "Washington",
    "Elections Division, Office of the Secretary of State",
    "https://www.sos.wa.gov/elections/"
  ],
  [
    "WV",
    "West Virginia",
    "Office of the Secretary of State",
    "https://sos.wv.gov/elections/Pages/default.aspx"
  ],
  [
    "WI",
    "Wisconsin",
    "Wisconsin Elections Commission",
    "https://elections.wi.gov/"
  ],
  [
    "WY",
    "Wyoming",
    "Office of the Secretary of State",
    "https://sos.wyo.gov/Elections/Default.aspx"
  ]
];
export const STATE_ELECTION_AUTHORITIES: StateElectionAuthority[] = [
  ...STATE_ROWS.map(([abbreviation, jurisdiction, office, url]) => {
    const verified2028 = ["TX", "FL", "VT", "MN", "CA", "LA"].includes(abbreviation);
    const pageVerified = verified2028 || abbreviation === "ME";
    return {
      abbreviation, jurisdiction, jurisdictionType: "state" as const, office, url,
      directorySourceUrl: FEC_DIRECTORY_URL,
      reviewStatus: verified2028 ? "2028_calendar_verified" as const : pageVerified ? "page_verified" as const : "not_reviewed" as const,
      lastReviewed: "2026-12-06",
      notes: verified2028
        ? "Individual official 2028 presidential-primary source reviewed. See config/presidential-primary-calendar.ts for the date, exact source and caveats; link and calendar require pre-publication recheck."
        : abbreviation === "ME"
          ? "Official Maine statute reviewed. It sets the March 2028 date only for parties that certify a contested nomination by October 1, 2027; party participation remains conditional."
          : "Listed in the FEC directory; destination page and 2028 calendar not yet individually verified.",
    };
  }),
  {
    abbreviation: "DC", jurisdiction: "District of Columbia",
    jurisdictionType: "district_of_columbia", office: "District of Columbia Board of Elections",
    url: "https://www.dcboe.org/", directorySourceUrl: FEC_DIRECTORY_URL,
    reviewStatus: "not_reviewed", lastReviewed: "2026-12-06",
    notes: "Presidential election authority. DC's non-voting House delegate is separate from the 435 voting House districts; DC has no U.S. Senate contest.",
  },
];
export function getStateElectionAuthority(abbreviation: string): StateElectionAuthority | undefined {
  return STATE_ELECTION_AUTHORITIES.find(row => row.abbreviation.toUpperCase() === abbreviation.toUpperCase());
}
export function getStateElectionAuthorities(): StateElectionAuthority[] {
  return [...STATE_ELECTION_AUTHORITIES];
}
