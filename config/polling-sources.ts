/**
 * Source acceptance register for the 2028 data foundation.
 *
 * Discovery is not approval: a public endpoint, a provider's licence summary,
 * or a source-health check never authorizes production ingestion by itself.
 */
export type PollingSourceStatus =
  | "official_reference"
  | "methodology_standard"
  | "discovery_only"
  | "research_only"
  | "blocked_cycle_mismatch"
  | "awaiting_official_release"
  | "manual_review_required";

export interface PollingSource {
  id: string;
  name: string;
  url: string;
  dataScope: string;
  status: PollingSourceStatus;
  productionAdapterApproved: boolean;
  licence: string;
  requiredChecks: string[];
  notes: string;
}

export const POLLING_SOURCES_2028: PollingSource[] = [
  {
    id: "fec",
    name: "Federal Election Commission",
    url: "https://api.open.fec.gov/developers/",
    dataScope: "Federal candidate registration and committee campaign-finance filings, including the 2028 Senate cycle",
    status: "official_reference",
    productionAdapterApproved: false,
    licence: "Government public records; verify terms and restrictions for each endpoint and field.",
    requiredChecks: [
      "Distinguish registered federal candidates/committees from state-certified ballot access",
      "Confirm cycle filters and filing freshness",
      "Do not infer candidate ballot status from FEC registration alone",
      "Keep FEC candidate records separate from polling records and state ballot certification",
      "Keep FEC_API_KEY server-side; respect API rate limits and stop on HTTP 429",
    ],
    notes: "Official OpenFEC candidate-search client is fixture-tested in integrations/fec/candidates.ts. It is not a polling feed or a complete list of people considering a campaign; FEC registration does not establish state ballot qualification. Production sync remains disabled pending server-side key and operational review.",
  },
  {
    id: "eac-state-directory",
    name: "U.S. Election Assistance Commission — state election office directory",
    url: "https://www.eac.gov/voters/register-and-vote-in-your-state",
    dataScope: "Directory linking to state and local election offices",
    status: "official_reference",
    productionAdapterApproved: false,
    licence: "Government information; verify specific source and third-party rights before reuse.",
    requiredChecks: [
      "Follow each link to the responsible state election authority",
      "Verify 2028 filing, primary, ballot and certification information at state level",
      "Record source-specific update date and jurisdiction",
    ],
    notes: "Use as a directory only. The EAC says its state summaries are drawn from state websites and should be checked against linked state/local sources.",
  },
  {
    id: "nass-state-directory",
    name: "National Association of Secretaries of State — Can I Vote",
    url: "https://www.nass.org/can-I-vote",
    dataScope: "Directory linking voters to official state election websites",
    status: "official_reference",
    productionAdapterApproved: false,
    licence: "Directory/reference; follow and cite the official state authority for substantive election facts.",
    requiredChecks: [
      "Resolve each state to its official election office",
      "Verify state-specific contest and calendar information directly",
    ],
    notes: "A useful state-authority discovery index, not a canonical 2028 contest roster or polling source.",
  },
  {
    id: "census-congressional-districts",
    name: "U.S. Census Bureau — Congressional Districts",
    url: "https://www.census.gov/programs-surveys/decennial-census/about/rdo/congressional-districts.html",
    dataScope: "Congress-specific congressional district geography",
    status: "awaiting_official_release",
    productionAdapterApproved: false,
    licence: "U.S. government data; retain vintage, file provenance and any product-specific terms.",
    requiredChecks: [
      "Verify the 121st Congress geography product and exact vintage",
      "Cross-check state-submitted plans and intervening litigation or legal changes",
      "Store download URL, retrieval timestamp and SHA-256 checksum",
    ],
    notes: "Do not use CD120 / 2026 geography as the definitive 2028 House district layer. Wait for 121st Congress products and verify state plans.",
  },
  {
    id: "aapor",
    name: "AAPOR — Standards and Ethics",
    url: "https://aapor.org/standards-and-ethics/",
    dataScope: "Professional standards for survey transparency and AI disclosure",
    status: "methodology_standard",
    productionAdapterApproved: false,
    licence: "Professional code; not a polling-data licence, statute or poll-quality certification.",
    requiredChecks: [
      "Capture sample method and frame",
      "Capture human response count and study limitations where reported",
      "Disclose AI tasks and human oversight where AI is used",
    ],
    notes: "Use as a methodology/disclosure standard, never as a data feed or automatic quality score.",
  },
  {
    id: "electionsusa",
    name: "ElectionsUSA — Open polling data",
    url: "https://electionsusa.org/data/",
    dataScope: "Limited 2028 presidential matchup/primary datasets and broader poll compilation",
    status: "discovery_only",
    productionAdapterApproved: false,
    licence: "Publisher states compilation CC BY 4.0; Wikipedia-derived rows CC BY-SA 4.0. Preserve row-level source_type and obligations.",
    requiredChecks: [
      "Inspect actual 2028 rows and exact source_type values",
      "Verify each poll against its original pollster/commissioning release",
      "Preserve row-level licence and attribution; segregate or exclude CC BY-SA rows",
      "Never ingest provider averages/trends as individual polls",
      "Verify matchup/candidate IDs, field dates, sample/population and correction lineage",
    ],
    notes: "Discovery lead only. The data page documents both raw poll arrays and computed averages; the two must remain separate. Do not mix share-alike rows into a CC BY-only output.",
  },
  {
    id: "polling-forecast",
    name: "Polling Forecast — US data downloads and API",
    url: "https://www.pollingforecast.com/us/data",
    dataScope: "Documented 2026-cycle poll API plus a separate 2028 Electoral College early projection",
    status: "blocked_cycle_mismatch",
    productionAdapterApproved: false,
    licence: "Row-level licences; publisher describes own output as CC BY 4.0 and Wikipedia-derived Grade C rows as CC BY-SA 4.0.",
    requiredChecks: [
      "Locate and verify a distinct raw 2028 poll endpoint, if one exists",
      "Obtain actual 2028 poll records and original release links",
      "Preserve per-row grade and licence",
      "Never ingest the 2028 early projection as poll observations",
    ],
    notes: "The documented /api/us/polls endpoint is labelled as polls of the 2026 cycle. The 2028 Electoral College early projection is not a poll feed.",
  },
  {
    id: "fivethirtyeight",
    name: "FiveThirtyEight — Polls dataset README",
    url: "https://github.com/fivethirtyeight/data/blob/master/polls/README.md",
    dataScope: "Current-cycle and historical CSVs for presidential, Senate and House polls",
    status: "research_only",
    productionAdapterApproved: false,
    licence: "The repository identifies CC BY 4.0; verify dataset content, attribution and provenance before reuse.",
    requiredChecks: [
      "Inspect actual CSV rows and current data vintage",
      "Confirm any 2028 coverage rather than assuming current means 2028",
      "Preserve pollster, sponsor, original release and correction lineage",
      "Fixture-test the schema and cycle mapping",
    ],
    notes: "Useful schema and historical research candidate. The README says current files cover the period since the most recent election; it does not by itself prove a complete 2028 feed.",
  },
];

export function getPollingSource(id: string): PollingSource | undefined {
  return POLLING_SOURCES_2028.find(source => source.id === id);
}

export function isProductionPollingSourceApproved(id: string): boolean {
  return getPollingSource(id)?.productionAdapterApproved === true;
}
