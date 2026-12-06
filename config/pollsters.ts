import type { PollsterConfig } from "../types/poll";

// ============================================================================
// Source-quality whitelist and independent automated-ingestion permission gate.
// `approved` is NOT a copyright/reuse licence. Scheduled fetches additionally require
// `automatedIngestionAllowed: true`, which stays false until source rights are documented.
// Publication still requires an explicitly allowed record-level licence and human review.
//
// Emerson's WordPress REST/RSS endpoints were verified as discovery endpoints, but that
// does not grant permission to extract/store poll values. Its existing 2026 parser is
// therefore not enabled for scheduled ingestion. Other sources remain manual/unwired.
// historicalLeanD is populated only where a named, specific source is documented.
// ============================================================================

export const POLLSTERS: PollsterConfig[] = [
  {
    id: "emerson",
    name: "Emerson College Polling",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["emersoncollegepolling.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: "emerson",
    qualityNotes: "AAPOR Transparency Initiative charter member; publishes full crosstabs via linked Google Sheets.",
    sourceUrl: "https://emersoncollegepolling.com",
  },
  {
    id: "siena",
    name: "Siena Research Institute",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: Siena-hosted and NYT-hosted material require release-specific reuse review
    officialDomains: ["siena.edu", "nytimes.com"],
    ingestionMethod: "manual",
    adapterId: null,
    qualityNotes: "Current official identity is Siena Research Institute. 2026 strategic integration with ReconMR adds release-specific fieldwork lineage; record Siena, any named data-collection provider, NYT/publisher and sponsor separately. NYT-hosted content is blocked from automated extraction absent written permission.",
    sourceUrl: "https://sri.siena.edu/about-us/",
  },
  {
    id: "yougov",
    name: "YouGov",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["today.yougov.com", "yougov.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null, // interface reserved; not implemented — see README "Not yet implemented"
    qualityNotes: "Online panel; frequently commissioned by third parties (e.g. YouGov Blue is D-affiliated — tag by sponsor, not just pollster).",
    sourceUrl: "https://today.yougov.com",
  },
  {
    id: "fox_news",
    name: "Fox News (Beacon Research/Shaw & Co.)",
    approved: false, // Hold: Fox Terms of Use prohibit scraping/extracting/reusing site content without express permission.
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["foxnews.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    qualityNotes: "Bipartisan pairing (Beacon Research (D) / Shaw & Co. Research (R)). Historical D+1.9 house lean per PollingSource tracking. Ingestion blocked pending written reuse permission; Fox Terms of Use prohibit scraping, extraction and redistribution.",
    historicalLeanD: 1.9,
    sourceUrl: "https://www.foxnews.com/politics",
  },
  {
    id: "surveyusa",
    name: "SurveyUSA",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["surveyusa.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    sourceUrl: "https://www.surveyusa.com",
  },
  {
    id: "susquehanna",
    name: "Susquehanna Polling & Research",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["susquehannapolling.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    qualityNotes: "Historical average error ~3.7pts, D+2.2 house lean per PollingSource pollster tracking.",
    historicalLeanD: 2.2,
    sourceUrl: "https://susquehannapolling.com",
  },
  {
    id: "data_for_progress",
    name: "Data for Progress",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["dataforprogress.org"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    qualityNotes: "Progressive/Democratic-aligned research firm — always surface this alongside the poll, never hide it.",
    sourceUrl: "https://www.dataforprogress.org",
  },
  {
    id: "tipp",
    name: "TIPP Insights",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["tippinsights.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    qualityNotes: "Historical average error ~2.5pts, D+2.5 house lean per PollingSource pollster tracking.",
    historicalLeanD: 2.5,
    sourceUrl: "https://tippinsights.com",
  },
  {
    id: "insider_advantage",
    name: "InsiderAdvantage",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["insideradvantage.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    qualityNotes: "Historical average error ~1.9pts, D+1.2 house lean per PollingSource pollster tracking.",
    historicalLeanD: 1.2,
    sourceUrl: "https://www.insideradvantage.com",
  },
  {
    id: "st_anselm",
    name: "St. Anselm College Survey Center",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["anselm.edu"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    sourceUrl: "https://www.anselm.edu/center-ethics-society-public-life/survey-center",
  },
  {
    id: "high_point",
    name: "High Point University Survey Research Center",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["highpoint.edu"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    sourceUrl: "https://www.highpoint.edu/src/",
  },
  {
    id: "epic_mra",
    name: "EPIC-MRA",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["epicmra.com"],
    ingestionMethod: "source_page_adapter",
    adapterId: null,
    sourceUrl: "https://www.epicmra.com",
  },
  {
    id: "fabrizio_anzalone",
    name: "Fabrizio Ward / Impact Research (bipartisan, incl. AARP surveys)",
    approved: true,
    automatedIngestionAllowed: false, // rights gate: no documented permission for scheduled extraction/republication
    officialDomains: ["fabrizioward.com", "impact-research.com"],
    ingestionMethod: "manual",
    adapterId: null,
    qualityNotes: "Bipartisan R/D pairing, often commissioned by AARP. Historical D+1.9 house lean per PollingSource tracking.",
    historicalLeanD: 1.9,
    sourceUrl: "https://fabrizioward.com",
  },
];

export function getPollster(id: string): PollsterConfig | undefined {
  return POLLSTERS.find(p => p.id === id);
}
export function isApproved(id: string): boolean {
  return getPollster(id)?.approved === true;
}
export function isAutomatedIngestionAllowed(id: string): boolean {
  return getPollster(id)?.automatedIngestionAllowed === true;
}
/** Domain check tolerates subdomains (e.g. "today.yougov.com" matches domain "yougov.com"). */
export function isOfficialDomain(pollsterId: string, url: string): boolean {
  const pollster = getPollster(pollsterId);
  if (!pollster) return false;
  let host: string;
  try { host = new URL(url).hostname.toLowerCase(); } catch { return false; }
  return pollster.officialDomains.some(d => host === d || host.endsWith("." + d));
}
