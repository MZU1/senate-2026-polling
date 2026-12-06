/**
 * Official-source candidate access checks for the six DNC-approved 2028 early-window states.
 * Party-primary access is kept separate from November general-election ballot access.
 * Unknown 2028 dates/fees remain explicitly unresolved; every row is non-publishable.
 */
export type CandidateAccessStatus =
  | "party_process_pending"
  | "statute_verified_fee_pending"
  | "official_guidance_date_pending"
  | "party_method_and_2028_filing_pending"
  | "statute_verified_admin_details_pending"
  | "statutory_process_verified_date_and_party_method_pending";

export interface PresidentialCandidateAccess2028 {
  abbreviation: string;
  state: string;
  dncApprovedDate: string;
  status: CandidateAccessStatus;
  officialSourceUrl: string;
  additionalSourceUrl?: string;
  accessRoute: string;
  filingWindow: string;
  petitionRequirement: string;
  filingFee: string;
  evidence: string[];
  nextActions: string[];
  lastReviewed: string;
  publishable: false;
}

export const PRESIDENTIAL_CANDIDATE_ACCESS_2028: PresidentialCandidateAccess2028[] = [
  {
    abbreviation: "SC", state: "South Carolina", dncApprovedDate: "2028-01-22",
    status: "party_process_pending",
    officialSourceUrl: "https://scvotes.gov/candidates/",
    accessRoute: "Presidential primary access is administered through the certified political party; the party sets its own process, fee and date. Independent general-election ballot access is a separate petition route.",
    filingWindow: "2028 party-primary filing period not yet published. Independent general-election petition deadline: noon July 15, 2028.",
    petitionRequirement: "Independent presidential general-election petition: 10,000 valid signatures of active registered South Carolina voters.",
    filingFee: "Party-primary fee set by the party; no fixed 2028 presidential-primary fee published by the SEC.",
    evidence: [
      "South Carolina Election Commission presidential guidance describes party-controlled presidential primary filing and a separate independent petition route.",
      "The independent presidential petition requires 10,000 valid signatures and is due by noon July 15 of the general-election year."
    ],
    nextActions: ["Obtain the South Carolina Democratic Party's final 2028 Delegate Selection Plan, primary notice, filing period and fee schedule."],
    lastReviewed: "2026-12-06", publishable: false
  },
  {
    abbreviation: "NV", state: "Nevada", dncApprovedDate: "2028-02-01",
    status: "statute_verified_fee_pending",
    officialSourceUrl: "https://www.leg.state.nv.us/nrs/NRS-298.html",
    accessRoute: "Major-party presidential preference primary is state-administered under NRS Chapter 298. A qualified presidential candidate files a declaration with the Secretary of State.",
    filingWindow: "October 1–15, 2027; declaration due by 5 p.m. October 15, 2027.",
    petitionRequirement: "NRS 298.660 specifies a declaration and filing fee, not a petition-signature threshold for major-party presidential-primary ballot access.",
    filingFee: "Required by NRS 298.660 through the fee schedule in NRS 293.193; exact 2028 presidential fee pending confirmation from SOS filing materials.",
    evidence: [
      "NRS 298.650 sets the primary on the first Tuesday in February in presidential election years: February 1, 2028.",
      "NRS 298.660 sets the candidate declaration window at October 1–15, 2027 and closes at 5 p.m. on October 15.",
      "NRS 298.680 provides for separate party ballots and party affiliation requirements."
    ],
    nextActions: ["Retrieve the 2028 Nevada SOS candidate filing instructions and verify the exact fee and final party implementation."],
    lastReviewed: "2026-12-06", publishable: false
  },
  {
    abbreviation: "NH", state: "New Hampshire", dncApprovedDate: "2028-02-08",
    status: "official_guidance_date_pending",
    officialSourceUrl: "https://www.sos.nh.gov/sites/g/files/ehbemt561/files/inline-documents/sonh/running-for-office-for-web.pdf",
    additionalSourceUrl: "https://gc.nh.gov/rsa/html/LXIII/655/655-14.htm",
    accessRoute: "Presidential-primary candidates file a declaration with the Secretary of State during a special presidential-primary filing period announced by the Secretary. An indigence-based petition alternative is described in the official guide.",
    filingWindow: "2028 presidential-primary filing dates to be announced by the Secretary of State. Do not substitute the ordinary state-primary candidate filing period.",
    petitionRequirement: "Indigent-candidate petition alternative exists; exact 2028 signature count remains unverified.",
    filingFee: "$1,000 presidential-primary declaration fee under RSA 655:48; indigence exception process applies.",
    evidence: [
      "The NH Secretary of State's Running for Office—President guide describes the declaration, $1,000 fee and a presidential-primary filing period announced by the Secretary.",
      "RSA 655:14 has a version effective January 1, 2028 changing the ordinary primary filing period; that is distinct from the special presidential-primary filing period.",
      "RSA 653:9 creates a date-selection issue; the DNC-approved February 8 date is not a state-certified date."
    ],
    nextActions: ["Obtain the new Secretary of State's 2028 presidential-primary filing calendar; verify the indigence petition threshold and the Democratic first-determining-step method."],
    lastReviewed: "2026-12-06", publishable: false
  },
  {
    abbreviation: "NM", state: "New Mexico", dncApprovedDate: "2028-02-15",
    status: "party_method_and_2028_filing_pending",
    officialSourceUrl: "https://www.sos.nm.gov/candidate-and-campaigns/how-to-become-a-candidate/",
    additionalSourceUrl: "https://www.sos.nm.gov/wp-content/uploads/2021/10/NM-Election-Handbook-SOS.pdf",
    accessRoute: "The DNC-approved February 15 early date is not the regular state primary date. A party-run or otherwise approved early process needs documentary confirmation. General-election independent/minor-party access is a separate process.",
    filingWindow: "2028 early-contest method and candidate-access filing window not yet verified. Do not copy 2026 filing dates or forms into 2028.",
    petitionRequirement: "2028 presidential candidate-specific signature thresholds not yet verified from 2028 SOS materials.",
    filingFee: "Not yet verified for 2028 presidential access.",
    evidence: [
      "The SOS Election Handbook cites NMSA 1978 §1-8-11: the regular statewide primary occurs on the first Tuesday after the first Monday in June; in 2028 this is June 6.",
      "The DNC-approved early date is February 15, so a separate party process, legal change or other formally approved implementation must be documented.",
      "The 2026 candidate guide is not treated as 2028 filing evidence."
    ],
    nextActions: ["Obtain the New Mexico Democratic Party's final Delegate Selection Plan and the 2028 SOS candidate guide/proclamation; verify the method and general-election ballot-access rules."],
    lastReviewed: "2026-12-06", publishable: false
  },
  {
    abbreviation: "MI", state: "Michigan", dncApprovedDate: "2028-02-22",
    status: "statute_verified_admin_details_pending",
    officialSourceUrl: "https://legislature.mi.gov/Laws/MCL?objectName=mcl-168-614a",
    additionalSourceUrl: "https://legislature.mi.gov/Laws/MCL?objectName=mcl-168-613a",
    accessRoute: "Statewide presidential primary is scheduled by statute. The Secretary of State issues a potential-candidate list; each participating party chair files its own potential-candidate list.",
    filingWindow: "SOS media list due by 4 p.m. on the second Friday in November 2027 (November 12); party chair lists due by 4 p.m. on the following Tuesday (November 16), under MCL 168.614a.",
    petitionRequirement: "MCL 168.614a uses candidate lists for presidential-primary access; it does not state a petition-signature threshold in that process.",
    filingFee: "Not specified in MCL 168.614a; verify 2028 SOS candidate instructions.",
    evidence: [
      "MCL 168.613a sets the statewide presidential primary on the fourth Tuesday in February after 2024: February 22, 2028. Parties that received 5% or less of the national presidential vote in the preceding election are excluded.",
      "MCL 168.614a requires the SOS public media list by the second Friday in November of the preceding year and party-chair lists by the following Tuesday.",
      "These are potential-candidate list procedures, not final certified ballot status."
    ],
    nextActions: ["Obtain Michigan SOS 2028 presidential-primary candidate instructions and confirm final party lists and ballot certification."],
    lastReviewed: "2026-12-06", publishable: false
  },
  {
    abbreviation: "VA", state: "Virginia", dncApprovedDate: "2028-02-29",
    status: "statutory_process_verified_date_and_party_method_pending",
    officialSourceUrl: "https://law.lis.virginia.gov/vacode/title24.2/chapter5/section24.2-545/",
    additionalSourceUrl: "https://www.elections.virginia.gov/media/grebhandbook/2025-updates/16_Candidate_Processing_2025_en.pdf",
    accessRoute: "The state party may choose a state-administered presidential primary or another nomination method. Candidates seeking a national party nomination through a state presidential primary are subject to a petition requirement.",
    filingWindow: "Party must notify the State Board at least 90 days before a state presidential primary; exact 2028 candidate filing deadline requires the final party/SOS calendar.",
    petitionRequirement: "5,000 signatures, including at least 200 qualified voters from each congressional district, for presidential-primary candidates under the Department of Elections candidate-processing handbook.",
    filingFee: "Not verified for 2028 presidential-primary candidate filing.",
    evidence: [
      "Virginia Code §24.2-545 permits a party to select a primary or alternative method and requires notice to the State Board at least 90 days before a primary date.",
      "The Department of Elections candidate-processing handbook states a 5,000-signature requirement including at least 200 signatures from each congressional district for presidential-primary candidates.",
      "The DNC-approved February 29 party date is not automatically the state-run primary date; §24.2-544 points to March 7, 2028 if a state primary is held."
    ],
    nextActions: ["Obtain the Virginia Democratic Party's final Delegate Selection Plan; confirm primary versus alternative method; obtain the official 2028 filing calendar and recheck the petition threshold."],
    lastReviewed: "2026-12-06", publishable: false
  }
];

export function getPresidentialCandidateAccess2028(abbreviation: string): PresidentialCandidateAccess2028 | undefined {
  return PRESIDENTIAL_CANDIDATE_ACCESS_2028.find(row => row.abbreviation === abbreviation.toUpperCase());
}
