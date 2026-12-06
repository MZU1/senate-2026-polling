/**
 * Secondary statutory baseline for candidate filing in the 34 expected
 * regular 2028 U.S. Senate contests.
 *
 * Source: NCSL Candidate Filing Deadlines (updated 2026-09-01).
 * NCSL states its summary excludes presidential candidates. This dataset
 * concerns U.S. Senate candidates, but each state-specific federal-office
 * rule, party route, petition threshold, fee and exact 2028 date still
 * requires confirmation with the controlling statute and state authority.
 *
 * These are NOT certified 2028 deadlines. Keep every record non-publishable.
 */
export interface Senate2028FilingBaseline {
  state: string;
  stateAbbreviation: string;
  stateElectionAuthorityUrl: string;
  statutoryReference: string;
  baselineRule: string;
  expectedWindow: string;
  sourceUrl: "https://www.ncsl.org/elections-and-campaigns/candidate-filing-deadlines";
  sourceGrade: "secondary_statutory_summary";
  verificationStatus: "state_specific_2028_review_pending";
  publishable: false;
  nextAction: string;
}

const NCSL = "https://www.ncsl.org/elections-and-campaigns/candidate-filing-deadlines";
const nextAction = "Verify the U.S. Senate-specific rule, controlling statute, party and independent routes, petition signature thresholds, fees, filing officer, exact 2028 date and ballot certification with the state election authority.";

const rows: Omit<Senate2028FilingBaseline, "sourceUrl" | "sourceGrade" | "verificationStatus" | "publishable" | "nextAction">[] = [
  { state:"New Hampshire", stateAbbreviation:"NH", stateElectionAuthorityUrl:"https://sos.nh.gov/", statutoryReference:"N.H. Rev. Stat. § 655:14", baselineRule:"Declaration of candidacy: first Wednesday in June through Friday of the following week.", expectedWindow:"June 2028 statutory window; confirm official dates." },
  { state:"Colorado", stateAbbreviation:"CO", stateElectionAuthorityUrl:"https://www.sos.state.co.us/pubs/elections/main.html", statutoryReference:"Colo. Rev. Stat. § 1-4-801(5)", baselineRule:"Major-party nomination petition: may begin first business day in January; due third Tuesday in March or 75th day after first business day in January, whichever is later.", expectedWindow:"January–March 2028; exact close to calculate and confirm." },
  { state:"Utah", stateAbbreviation:"UT", stateElectionAuthorityUrl:"https://vote.utah.gov/", statutoryReference:"Utah Code § 20A-9-201.5", baselineRule:"Qualified-party declaration: begins 8 a.m. Jan. 2 or next business day; ends 5 p.m. fourth business day after opening.", expectedWindow:"Early January 2028; confirm party status and alternate routes." },
  { state:"Indiana", stateAbbreviation:"IN", stateElectionAuthorityUrl:"https://www.in.gov/sos/elections/", statutoryReference:"Ind. Code § 3-8-2-4(a)", baselineRule:"Primary declaration: no earlier than 118 days and no later than noon 88 days before primary.", expectedWindow:"Relative to official 2028 primary date." },
  { state:"Kentucky", stateAbbreviation:"KY", stateElectionAuthorityUrl:"https://www.sos.ky.gov/Pages/default.aspx", statutoryReference:"Ky. Rev. Stat. § 118.165", baselineRule:"Nomination papers: first Wednesday after first Monday in November 2027 through first Friday after first Monday in January 2028, by 4 p.m.", expectedWindow:"Verify exact filing office and party-specific details." },
  { state:"Alabama", stateAbbreviation:"AL", stateElectionAuthorityUrl:"https://www.sos.alabama.gov/alabama-votes", statutoryReference:"Ala. Code § 17-13-5(a)", baselineRule:"Major-party primary declaration filed with state party chair by 5 p.m. 116 days before primary.", expectedWindow:"Relative to official 2028 primary; confirm federal-office applicability." },
  { state:"Idaho", stateAbbreviation:"ID", stateElectionAuthorityUrl:"https://sos.idaho.gov/elections-division/", statutoryReference:"Idaho Code §§ 34-704(2), 34-708", baselineRule:"Federal party candidate declaration: 8 a.m. 13th Monday before primary through 5 p.m. 12th Friday before primary.", expectedWindow:"Relative to official 2028 primary." },
  { state:"Ohio", stateAbbreviation:"OH", stateElectionAuthorityUrl:"https://www.sos.state.oh.us/elections/", statutoryReference:"Ohio Rev. Code § 3513.05", baselineRule:"Declaration, petition and fee due by 4 p.m. on 90th day before primary.", expectedWindow:"Relative to official 2028 primary; confirm petition form and fee." },
  { state:"Illinois", stateAbbreviation:"IL", stateElectionAuthorityUrl:"https://www.elections.il.gov/", statutoryReference:"10 ILCS 5/7-12(1), 5/1-4", baselineRule:"Congressional nomination petitions filed 141–134 days before primary; filing office open until 5 p.m. final day.", expectedWindow:"Relative to official 2028 primary." },
  { state:"Washington", stateAbbreviation:"WA", stateElectionAuthorityUrl:"https://www.sos.wa.gov/elections/", statutoryReference:"Wash. Rev. Code § 29A.24.050", baselineRule:"Declaration filing: first Monday in May through following Friday, 8 a.m.–5 p.m.", expectedWindow:"2028 filing week; confirm state calendar." },
  { state:"Missouri", stateAbbreviation:"MO", stateElectionAuthorityUrl:"https://www.sos.mo.gov/elections/", statutoryReference:"Mo. Rev. Stat. § 115.349", baselineRule:"Primary declaration opens 8 a.m. last Tuesday in February; closes 5 p.m. last Tuesday in March.", expectedWindow:"Statutory 2028 window; verify filing officer." },
  { state:"Nevada", stateAbbreviation:"NV", stateElectionAuthorityUrl:"https://www.nvsos.gov/sos/elections", statutoryReference:"Nev. Rev. Stat. § 293.177(1)", baselineRule:"Non-judicial primary candidates: first Monday in March through 5 p.m. second Friday after first Monday in March.", expectedWindow:"Verify Senate fee, petition and party nomination rules." },
  { state:"Oklahoma", stateAbbreviation:"OK", stateElectionAuthorityUrl:"https://oklahoma.gov/elections.html", statutoryReference:"26 Okla. Stat. § 5-110", baselineRule:"Declaration: first Wednesday in April 2028 at 8 a.m. through following Friday at 5 p.m.", expectedWindow:"Statutory even-year window; confirm Senate-specific qualifications." },
  { state:"Iowa", stateAbbreviation:"IA", stateElectionAuthorityUrl:"https://sos.iowa.gov/", statutoryReference:"Iowa Code § 43.11", baselineRule:"U.S. Senate candidates: file not earlier than 99 days and no later than 5 p.m. 81st day before primary.", expectedWindow:"Relative to official 2028 primary." },
  { state:"Pennsylvania", stateAbbreviation:"PA", stateElectionAuthorityUrl:"https://www.dos.pa.gov/VotingElections/Pages/default.aspx", statutoryReference:"25 P.S. § 2873(d)", baselineRule:"Nomination petitions due on or before 10th Tuesday before primary.", expectedWindow:"Verify signature and notarization requirements." },
  { state:"Hawaii", stateAbbreviation:"HI", stateElectionAuthorityUrl:"https://elections.hawaii.gov/", statutoryReference:"Haw. Rev. Stat. §§ 12-2.5, 12-6(a)", baselineRule:"Congressional nomination papers available first working day of February; due by 4:30 p.m. first Tuesday in June.", expectedWindow:"2028 dates statutory only; confirm with Chief Election Officer." },
  { state:"Louisiana", stateAbbreviation:"LA", stateElectionAuthorityUrl:"https://www.sos.la.gov/ElectionsAndVoting/Pages/default.aspx", statutoryReference:"La. Rev. Stat. §§ 18:467–468", baselineRule:"Congressional qualifying period opens third Wednesday in July 2028 and closes 4:30 p.m. following Friday (or next non-holiday day).", expectedWindow:"Distinct congressional system; confirm applicability to 2028 Senate contest." },
  { state:"Arkansas", stateAbbreviation:"AR", stateElectionAuthorityUrl:"https://www.sos.arkansas.gov/elections", statutoryReference:"Ark. Code Ann. § 7-7-203(c)", baselineRule:"Party filing period: noon first Monday in November 2027 through noon eighth day thereafter.", expectedWindow:"Verify 2028 primary dates and party rules." },
  { state:"Maryland", stateAbbreviation:"MD", stateElectionAuthorityUrl:"https://www.elections.maryland.gov/", statutoryReference:"Md. Election Law § 5-303(a)", baselineRule:"Certificate due by 9 p.m. 95th day before primary in non-gubernatorial election years.", expectedWindow:"2028 is non-gubernatorial; relative to official primary." },
  { state:"Kansas", stateAbbreviation:"KS", stateElectionAuthorityUrl:"https://www.sos.ks.gov/", statutoryReference:"Kan. Stat. Ann. § 25-205(a)", baselineRule:"Nomination petitions due by noon June 1 before primary; if weekend/holiday, next business day.", expectedWindow:"Verify 2028 primary and party process." },
  { state:"Connecticut", stateAbbreviation:"CT", stateElectionAuthorityUrl:"https://portal.ct.gov/sots", statutoryReference:"Conn. Gen. Stat. § 9-400(a)", baselineRule:"Primary petition due 4 p.m. 63rd day before primary to relevant registrars.", expectedWindow:"Verify signature thresholds." },
  { state:"Alaska", stateAbbreviation:"AK", stateElectionAuthorityUrl:"https://www.elections.alaska.gov/", statutoryReference:"Alaska Stat. § 15.25.040(a)", baselineRule:"Declaration due by 5 p.m. June 1, 2028; electronic copy followed by physical delivery within 15 days.", expectedWindow:"Fixed statutory date; verify filing method and independent route." },
  { state:"Vermont", stateAbbreviation:"VT", stateElectionAuthorityUrl:"https://sos.vermont.gov/elections/", statutoryReference:"17 V.S.A. § 2356", baselineRule:"Major-party primary petitions: fourth Monday in April through 5 p.m. fourth Thursday after first Monday in May.", expectedWindow:"2028 statutory calendar; verify Senate signature and filing details." },
  { state:"California", stateAbbreviation:"CA", stateElectionAuthorityUrl:"https://www.sos.ca.gov/elections", statutoryReference:"Cal. Elec. Code § 8020(b)", baselineRule:"Nomination papers generally available 113 days before direct primary and due 5 p.m. 88 days before primary.", expectedWindow:"Verify Senate signatures and top-two rules." },
  { state:"Florida", stateAbbreviation:"FL", stateElectionAuthorityUrl:"https://dos.myflorida.com/elections/", statutoryReference:"Fla. Stat. § 99.061(1)", baselineRule:"Federal-office qualifying window: noon 120th day before primary through noon 116th day before primary.", expectedWindow:"Fee and petition alternative recalculated each cycle." },
  { state:"Oregon", stateAbbreviation:"OR", stateElectionAuthorityUrl:"https://sos.oregon.gov/voting-elections/Pages/default.aspx", statutoryReference:"Or. Rev. Stat. § 249.037", baselineRule:"Declaration or nominating petition filed not sooner than 250th day and not later than 70th day before nominating election.", expectedWindow:"Verify party and independent routes." },
  { state:"South Carolina", stateAbbreviation:"SC", stateElectionAuthorityUrl:"https://www.scvotes.gov/", statutoryReference:"S.C. Code § 7-11-15(A)", baselineRule:"Party-primary candidates file statement of intention, party pledge and fee during statutory March filing period.", expectedWindow:"NCSL summary has inconsistent closing-day wording; verify directly with SC Election Commission." },
  { state:"North Dakota", stateAbbreviation:"ND", stateElectionAuthorityUrl:"https://sos.nd.gov/elections", statutoryReference:"N.D. Cent. Code §§ 16.1-11-10, 16.1-12-04(3)", baselineRule:"Certificates of nomination due by 4 p.m. 64th day before election.", expectedWindow:"Check whether Senate route is primary or convention and which date controls." },
  { state:"North Carolina", stateAbbreviation:"NC", stateElectionAuthorityUrl:"https://www.ncsbe.gov/", statutoryReference:"N.C. Gen. Stat. § 163-106.2", baselineRule:"Party-primary notice of candidacy: noon first Monday in December 2027 through noon third Friday in December 2027.", expectedWindow:"Confirm federal-office applicability and primary calendar." },
  { state:"Georgia", stateAbbreviation:"GA", stateElectionAuthorityUrl:"https://sos.ga.gov/index.php/elections", statutoryReference:"Ga. Code Ann. § 21-2-153(c)(1)(A)", baselineRule:"Qualifying: 9 a.m. Monday of 11th week before primary through noon Friday immediately following.", expectedWindow:"Relative to official 2028 primary; confirm independent route." },
  { state:"Wisconsin", stateAbbreviation:"WI", stateElectionAuthorityUrl:"https://elections.wi.gov/", statutoryReference:"Wis. Stat. § 8.15(1)", baselineRule:"Nomination papers may circulate from April 15, 2028; due by 5 p.m. June 1, 2028 (subject to statutory exception).", expectedWindow:"Verify Senate signature thresholds." },
  { state:"New York", stateAbbreviation:"NY", stateElectionAuthorityUrl:"https://www.elections.ny.gov/", statutoryReference:"N.Y. Elec. Law §§ 6-158(1), 1-106", baselineRule:"Designating petition filed 13th Monday before primary through 12th Thursday before primary, 9 a.m.–5 p.m.", expectedWindow:"Verify Senate signature formula and independent route." },
  { state:"Arizona", stateAbbreviation:"AZ", stateElectionAuthorityUrl:"https://azsos.gov/elections", statutoryReference:"A.R.S. § 16-311(A)", baselineRule:"Major-party primary filing window is 150–120 days before primary; party elector qualification applies.", expectedWindow:"Verify federal-office petition signatures and fee." },
  { state:"South Dakota", stateAbbreviation:"SD", stateElectionAuthorityUrl:"https://sdsos.gov/elections-voting/default.aspx", statutoryReference:"S.D. Codified Laws § 12-6-4", baselineRule:"Primary nomination petition may be filed after Dec. 31, 2027 and before 5 p.m. third Tuesday in March 2028.", expectedWindow:"Statute excludes presidential election; confirm Senate-specific rules." }
];

export const SENATE_2028_FILING_BASELINES: Senate2028FilingBaseline[] = rows.map(row => ({
  ...row,
  sourceUrl: NCSL,
  sourceGrade: "secondary_statutory_summary",
  verificationStatus: "state_specific_2028_review_pending",
  publishable: false,
  nextAction,
}));

export function getSenate2028FilingBaseline(abbreviation: string): Senate2028FilingBaseline | undefined {
  return SENATE_2028_FILING_BASELINES.find(row => row.stateAbbreviation.toUpperCase() === abbreviation.toUpperCase());
}
