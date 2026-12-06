/**
 * State-law implementation checks for the DNC-approved 2028 early window.
 * This data deliberately separates party-approved dates from state-administered primaries.
 * Statuses describe the relationship between the party calendar and current state law,
 * not a final state election-office certification.
 */
export type DemocraticStateImplementationStatus =
  | "party_process_not_yet_certified"
  | "state_law_date_matches_party_date"
  | "state_law_may_force_earlier_date"
  | "state_law_date_differs_party_process_required"
  | "party_may_choose_primary_or_alternative_method";
export interface DemocraticStateImplementation {
  abbreviation: string;
  state: string;
  dncApprovedDate: string;
  status: DemocraticStateImplementationStatus;
  stateLawSourceUrl: string;
  stateAuthority: string;
  currentStateLawSummary: string;
  filingOrNoticeMilestones: string[];
  lastReviewed: string;
  publishable: false;
}
export const DEMOCRATIC_STATE_IMPLEMENTATION_2028: DemocraticStateImplementation[] = [
  {
    abbreviation:"SC", state:"South Carolina", dncApprovedDate:"2028-01-22",
    status:"party_process_not_yet_certified",
    stateLawSourceUrl:"https://scvotes.gov/candidates/",
    stateAuthority:"South Carolina Election Commission",
    currentStateLawSummary:"The state election commission says presidential preference primary processes, dates and filing fees are set by the relevant party and may differ by party and year. The DNC date is a party-approved date; the state page does not itself certify a 2028 state-administered election.",
    filingOrNoticeMilestones:["Obtain the South Carolina Democratic Party's final 2028 delegate-selection plan and primary notice","Verify any candidate filing process and fees directly with the party"],
    lastReviewed:"2026-12-06", publishable:false
  },
  {
    abbreviation:"NV", state:"Nevada", dncApprovedDate:"2028-02-01",
    status:"state_law_date_matches_party_date",
    stateLawSourceUrl:"https://www.leg.state.nv.us/nrs/nrs-298.html",
    stateAuthority:"Nevada Legislature — NRS 298.650, 298.660 and 298.680",
    currentStateLawSummary:"NRS 298.650 sets the state-run presidential preference primary on the first Tuesday in February in presidential election years, which is February 1, 2028. A party primary is not held if one or no qualified candidates file. NRS 298.680 requires separate party ballots and limits voting to voters registered with that party.",
    filingOrNoticeMilestones:["Presidential candidate declaration window: October 1–15, 2027; filing closes at 5 p.m. October 15 under NRS 298.660","Recheck whether the Democratic Party will use the state-run primary for its DNC-approved first determining step and confirm any later statutory amendments"],
    lastReviewed:"2026-12-06", publishable:false
  },
  {
    abbreviation:"NH", state:"New Hampshire", dncApprovedDate:"2028-02-08",
    status:"state_law_may_force_earlier_date",
    stateLawSourceUrl:"https://gc.nh.gov/rsa/html/LXIII/653/653-9.htm",
    stateAuthority:"New Hampshire General Court — RSA 653:9",
    currentStateLawSummary:"RSA 653:9 directs the presidential primary to occur on the second Tuesday in March or on a date selected by the Secretary of State at least seven days before any similar election held by another state, whichever is earlier. The DNC-approved February 8 party date is not a state-certified date. The Secretary of State's eventual state-primary proclamation and the state party's approved plan must be checked separately.",
    filingOrNoticeMilestones:["Monitor the Secretary of State's date determination and any state-law challenge","Verify whether the Democratic first determining step will be a state-run primary or a separate party-run process"],
    lastReviewed:"2026-12-06", publishable:false
  },
  {
    abbreviation:"NM", state:"New Mexico", dncApprovedDate:"2028-02-15",
    status:"state_law_date_differs_party_process_required",
    stateLawSourceUrl:"https://www.sos.nm.gov/wp-content/uploads/2021/10/NM-Election-Handbook-SOS.pdf",
    stateAuthority:"New Mexico Secretary of State — Election Handbook, NMSA 1978 §1-8-11",
    currentStateLawSummary:"The Secretary of State's election handbook states that the statewide primary is held on the first Tuesday after the first Monday in June of even-numbered years. In 2028 that statutory state primary date is June 6, not the DNC-approved February 15 early-window date. A party-run first determining step, legislative change or other formally approved implementation must be documented; do not overwrite the statutory state primary date with the DNC party date.",
    filingOrNoticeMilestones:["Obtain the New Mexico Democratic Party's final DNC-approved Delegate Selection Plan","Verify the Secretary of State's 2028 election proclamation and any statutory amendment affecting the June primary"],
    lastReviewed:"2026-12-06", publishable:false
  },
  {
    abbreviation:"MI", state:"Michigan", dncApprovedDate:"2028-02-22",
    status:"state_law_date_matches_party_date",
    stateLawSourceUrl:"https://legislature.mi.gov/Laws/MCL?objectName=mcl-168-613a",
    stateAuthority:"Michigan Legislature — MCL 168.613a",
    currentStateLawSummary:"MCL 168.613a sets the statewide presidential primary on the fourth Tuesday in February in presidential election years after 2024, which is February 22, 2028. The statute also excludes a party that received 5% or less of the national presidential vote in the preceding election.",
    filingOrNoticeMilestones:["Confirm the Michigan Democratic Party's final DNC-approved Delegate Selection Plan and any party-specific participation procedures","Recheck MCL 168.613a for amendments before publication"],
    lastReviewed:"2026-12-06", publishable:false
  },
  {
    abbreviation:"VA", state:"Virginia", dncApprovedDate:"2028-02-29",
    status:"party_may_choose_primary_or_alternative_method",
    stateLawSourceUrl:"https://law.lis.virginia.gov/vacode/title24.2/chapter5/section24.2-545/",
    stateAuthority:"Code of Virginia — §§24.2-544 and 24.2-545",
    currentStateLawSummary:"Section 24.2-544 sets a state-administered presidential primary on the first Tuesday in March, which is March 7, 2028, if held. Section 24.2-545 allows the state political party to choose a presidential primary or another delegate-selection method and requires notice to the State Board at least 90 days before a primary date. The DNC-approved February 29 date is therefore not automatically the state-run primary date.",
    filingOrNoticeMilestones:["The state party must notify the State Board at least 90 days before a presidential primary date","Obtain the Virginia Democratic Party's final DNC-approved Delegate Selection Plan and confirm whether it will use a state-run primary or another method"],
    lastReviewed:"2026-12-06", publishable:false
  }
];
export function getDemocraticStateImplementation(abbreviation: string): DemocraticStateImplementation | undefined {
  return DEMOCRATIC_STATE_IMPLEMENTATION_2028.find(row => row.abbreviation === abbreviation.toUpperCase());
}
