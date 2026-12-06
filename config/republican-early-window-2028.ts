/**
 * RNC-approved 2028 Republican early-state sequence.
 * The September 10, 2026 RNC action fixed the order, not specific contest dates.
 * Do not derive dates from prior cycles or polling forecasts.
 */
export interface RepublicanEarlyState {
  abbreviation: string;
  state: string;
  sequence: number;
  contestType: "party_nominating_contest";
  approvingAuthority: "Republican National Committee";
  orderSourceUrl: string;
  governingRulesUrl: string;
  orderApprovedOn: string;
  earliestPermittedDate: "2028-01-01";
  exactContestDate: null;
  status: "order_approved_date_unannounced";
  publishable: false;
  notes: string;
}
const orderSourceUrl = "https://iowagop.org/national-republicans-double-down-on-iowas-first-in-the-nation-status/";
const governingRulesUrl = "https://prod-static.gop.com/media/Rules_Of_The_Republican_Party.pdf";
export const REPUBLICAN_EARLY_WINDOW_2028: RepublicanEarlyState[] = [
  { abbreviation:"IA", state:"Iowa", sequence:1, contestType:"party_nominating_contest", approvingAuthority:"Republican National Committee", orderSourceUrl, governingRulesUrl, orderApprovedOn:"2026-09-10", earliestPermittedDate:"2028-01-01", exactContestDate:null, status:"order_approved_date_unannounced", publishable:false, notes:"The Iowa GOP reports that the RNC approved the carve-out sequence with Iowa first. The exact 2028 caucus date has not been announced in the cited source. The current RNC Rule 16(c)(1)(i) allows the four carve-out states to conduct delegate processes no earlier than January 1, 2028." },
  { abbreviation:"NH", state:"New Hampshire", sequence:2, contestType:"party_nominating_contest", approvingAuthority:"Republican National Committee", orderSourceUrl, governingRulesUrl, orderApprovedOn:"2026-09-10", earliestPermittedDate:"2028-01-01", exactContestDate:null, status:"order_approved_date_unannounced", publishable:false, notes:"Second in the RNC-approved carve-out sequence reported by the Iowa GOP. Exact 2028 Republican contest date remains unannounced; do not infer it from New Hampshire's state-run primary law or another party's calendar." },
  { abbreviation:"NV", state:"Nevada", sequence:3, contestType:"party_nominating_contest", approvingAuthority:"Republican National Committee", orderSourceUrl, governingRulesUrl, orderApprovedOn:"2026-09-10", earliestPermittedDate:"2028-01-01", exactContestDate:null, status:"order_approved_date_unannounced", publishable:false, notes:"Third in the RNC-approved carve-out sequence reported by the Iowa GOP. Exact 2028 Republican contest date remains unannounced; state-run primary and party delegate process must be tracked separately." },
  { abbreviation:"SC", state:"South Carolina", sequence:4, contestType:"party_nominating_contest", approvingAuthority:"Republican National Committee", orderSourceUrl, governingRulesUrl, orderApprovedOn:"2026-09-10", earliestPermittedDate:"2028-01-01", exactContestDate:null, status:"order_approved_date_unannounced", publishable:false, notes:"Fourth in the RNC-approved carve-out sequence reported by the Iowa GOP. Exact 2028 Republican contest date remains unannounced." },
];
export const REPUBLICAN_RULE_16_2028_FRAMEWORK = {
  sourceUrl: governingRulesUrl,
  adoptedOn: "2024-07-15",
  rule: "16(c)",
  carveOutStates: ["IA", "NH", "NV", "SC"] as const,
  carveOutEarliestDate: "2028-01-01",
  otherStatesEarliestDate: "2028-03-01",
  latestDateRule: "Second Saturday in June 2028 or 45 days before the convention, whichever is earlier",
  proportionalAllocationBefore: "2028-03-15",
  statePartyRulesFilingDeadline: "2027-10-01",
  caveat: "This is the current Rules of the Republican Party adopted at the 2024 convention. Recheck for amendments or superseding 2028 convention rules before publication.",
} as const;
export function getRepublicanEarlyState(abbreviation: string): RepublicanEarlyState | undefined {
  return REPUBLICAN_EARLY_WINDOW_2028.find(row => row.abbreviation === abbreviation.toUpperCase());
}
