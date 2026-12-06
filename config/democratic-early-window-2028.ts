/**
 * DNC-approved early window for the 2028 Democratic presidential nomination.
 * This is a national party calendar, NOT a list of state-administered election dates.
 * State parties and election authorities may still need to implement or align with it.
 */
export interface DemocraticEarlyContest {
  abbreviation: string;
  state: string;
  date: string;
  sequence: number;
  contestType: "party_nominating_contest";
  approvingAuthority: "Democratic National Committee";
  sourceUrl: string;
  approvedOn: string;
  status: "dnc_approved_early_window";
  publishable: false;
  notes: string;
}
const sourceUrl = "https://democrats.org/dnc-votes-to-officially-select-early-states-for-2028-democratic-presidential-nominating-calendar/";
export const DEMOCRATIC_EARLY_WINDOW_2028: DemocraticEarlyContest[] = [
  { abbreviation:"SC", state:"South Carolina", date:"2028-01-22", sequence:1, contestType:"party_nominating_contest", approvingAuthority:"Democratic National Committee", sourceUrl, approvedOn:"2026-08-15", status:"dnc_approved_early_window", publishable:false, notes:"The full DNC approved South Carolina as the first state in the Democratic early window. This is the party's approved nominating-contest date, not a substitute for state election-office certification." },
  { abbreviation:"NV", state:"Nevada", date:"2028-02-01", sequence:2, contestType:"party_nominating_contest", approvingAuthority:"Democratic National Committee", sourceUrl, approvedOn:"2026-08-15", status:"dnc_approved_early_window", publishable:false, notes:"Second contest in the DNC-approved Democratic early window. Do not treat this as proof of the state-administered Republican or general state primary date." },
  { abbreviation:"NH", state:"New Hampshire", date:"2028-02-08", sequence:3, contestType:"party_nominating_contest", approvingAuthority:"Democratic National Committee", sourceUrl, approvedOn:"2026-08-15", status:"dnc_approved_early_window", publishable:false, notes:"Third contest in the DNC-approved Democratic early window. State-law implementation and any calendar conflict require separate verification." },
  { abbreviation:"NM", state:"New Mexico", date:"2028-02-15", sequence:4, contestType:"party_nominating_contest", approvingAuthority:"Democratic National Committee", sourceUrl, approvedOn:"2026-08-15", status:"dnc_approved_early_window", publishable:false, notes:"Fourth contest in the DNC-approved Democratic early window. This party calendar does not establish a state-run Republican primary date." },
  { abbreviation:"MI", state:"Michigan", date:"2028-02-22", sequence:5, contestType:"party_nominating_contest", approvingAuthority:"Democratic National Committee", sourceUrl, approvedOn:"2026-08-15", status:"dnc_approved_early_window", publishable:false, notes:"Fifth contest in the DNC-approved Democratic early window. State election-office calendar and implementation remain a separate verification task." },
  { abbreviation:"VA", state:"Virginia", date:"2028-02-29", sequence:6, contestType:"party_nominating_contest", approvingAuthority:"Democratic National Committee", sourceUrl, approvedOn:"2026-08-15", status:"dnc_approved_early_window", publishable:false, notes:"Sixth contest in the DNC-approved Democratic early window. February 29 is valid in leap year 2028. State implementation remains separately verifiable." },
];
export function getDemocraticEarlyContest(abbreviation: string): DemocraticEarlyContest | undefined {
  return DEMOCRATIC_EARLY_WINDOW_2028.find(row => row.abbreviation === abbreviation.toUpperCase());
}
