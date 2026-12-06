// ============================================================================
// Normalized poll/pollster/race schema.
// Every adapter, regardless of source, must produce a RawPollRecord. Validation
// promotes a RawPollRecord to a Poll (assigns pollId, verifies it, timestamps it).
// The map/UI layer only ever reads Poll[] — it never knows where a poll came from.
// ============================================================================

/** Election type + year, e.g. "senate_2026", "house_2026", "governor_2026", "president_2028".
 *  Free-form but conventionally `${officeType}_${electionYear}` so new race types/years
 *  never require touching this file or the map layer. */
export type RaceId = string;

export type Chamber = "senate" | "house" | "governor" | "president";

/** A single contested race within a RaceId's election (e.g. the NC seat in senate_2026). */
export interface RaceRef {
  raceId: RaceId;
  /** USPS state abbreviation, or for House, state+district e.g. "NC-13". Null for president. */
  geographicId: string | null;
  chamber: Chamber;
}

export type PopulationType = "LV" | "RV" | "A" | "V" | "unknown"; // likely/registered/all-adult/voters

/** How a pollster's data is actually obtained. Ordered by preference — see config/pollsters.ts. */
export type IngestionMethod =
  | "official_api"        // pollster or sponsor publishes a real API
  | "official_feed"       // RSS/JSON feed, e.g. a CMS's built-in REST endpoint
  | "source_page_adapter" // we parse the pollster's own press-release page
  | "manual";             // no automated path yet; a human enters/verifies it

export interface PollsterConfig {
  id: string;                    // stable slug, e.g. "emerson"
  name: string;                  // display name
  approved: boolean;             // source-quality whitelist; not a data-reuse licence
  automatedIngestionAllowed: boolean; // separate rights/permission gate; must be true before scheduled fetches
  officialDomains: string[];     // only polls whose source URL matches one of these are trusted
  ingestionMethod: IngestionMethod;
  /** Which adapters/index.ts key implements this pollster. Null if ingestionMethod is "manual". */
  adapterId: string | null;
  /** Free-text notes on quality/lean, e.g. AAPOR membership, historical house lean if known.
   *  Informational only — never silently used to alter a reported number, only to weight averages
   *  or to display alongside a poll (see polling-average/weighting.ts). */
  qualityNotes?: string;
  /** Historical D-lean in points, if we have a verified track record. Used only by the OPTIONAL
   *  house-lean adjustment in polling-average/weighting.ts, never applied silently. */
  historicalLeanD?: number;
  sourceUrl: string; // pollster's own homepage, for attribution
}

/** What an adapter hands back before validation. Deliberately permissive — validation is a
 *  separate, explicit step (see validation/validatePoll.ts), never skipped. */
export type SourceLicense = "CC-BY-4.0" | "CC-BY-SA-4.0" | "public-domain" | "permission" | "unknown" | "restricted";
export type SourceGrade = "A" | "B" | "C" | "unknown";
export type SourceType = "direct_pollster_release" | "aggregator_record" | "wikipedia_derived" | "manual_entry";
export type RightsScope = "automated_retrieval" | "internal_storage" | "public_display" | "model_input" | "commercial_use" | "crosstab_use" | "questionnaire_use";
export type ReviewStatus = "pending" | "approved" | "rejected" | "legacy_unreviewed";

/** Immutable lineage for a poll record. Provider = where we retrieved the row;
 *  original pollster/source = who conducted/published the underlying survey. */
export interface PollProvenance {
  providerId: string;
  providerRecordId?: string | null;
  providerSourceUrl: string;
  originalSourceUrl: string;
  license: SourceLicense;
  sourceGrade: SourceGrade;
  sourceType: SourceType;
  retrievedAt: string;
  rawPayloadSha256?: string | null;
  parserVersion?: string | null;
  reviewStatus: ReviewStatus;
  /** HTTPS link to the exact licence terms or written permission record supporting this use. */
  rightsEvidenceUrl?: string | null;
  /** Optional public-facing licence/permission URL; never expose the internal evidence link by default. */
  rightsEvidencePublicUrl?: string | null;
  /** Explicit permitted uses; empty/unknown scopes fail closed for publication and model input. */
  rightsScope?: RightsScope[];
  /** Required when license is permission; ISO date/time the written permission was granted. */
  permissionGrantedAt?: string | null;
  supersedesPollId?: string | null;
}

export type SampleMethod = "probability" | "non_probability" | "ai_generated" | "mixed" | "unknown";

/** Methodology disclosures copied from the original pollster's published materials.
 *  Null/unknown means not disclosed or not yet verified; never infer these values. */
export interface MethodologyDisclosure {
  sampleMethod?: SampleMethod;
  sampleFrame?: string | null;
  humanResponseCount?: number | null;
  aiUsed?: boolean | null;
  aiTasks?: string[] | null;
  aiOversight?: string | null;
  weightingNote?: string | null;
  dataQualityNote?: string | null;
  limitationsNote?: string | null;
}

export interface RawPollRecord {
  pollsterId: string;         // must match a PollsterConfig.id
  sponsor?: string;           // e.g. "Nexstar Media" — who commissioned it, if not the pollster itself
  sourceUrl: string;          // the exact page/document this record was parsed from
  race: RaceRef;
  fieldStart: string | null;  // ISO date, start of polling
  fieldEnd: string | null;    // ISO date, end of polling
  publishedAt: string | null; // ISO datetime, when the pollster published it
  sampleSize: number | null;
  population: PopulationType;
  marginOfError: number | null; // points
  methodologyNote?: string;
  candidates: Array<{
    name: string;
    party: "D" | "R" | "I" | "O";
    /** Percentage share, 0-100. Never inferred — must come from the source. */
    share: number;
  }>;
  undecidedShare?: number | null;
  otherShare?: number | null;
  /** Free-text — the parser's raw evidence, kept for audit/debugging even after normalization. */
  rawExcerpt?: string;
  /** Required for third-party aggregator imports; omitted legacy/direct adapters are marked explicitly. */
  provenance?: PollProvenance;
  methodologyDisclosure?: MethodologyDisclosure;
}

/** A validated, stored poll. Adds identity + provenance the raw record didn't have. */
export interface Poll extends RawPollRecord {
  pollId: string;              // deterministic hash — see validation/dedupe.ts
  ingestedAt: string;          // ISO datetime we accepted it
  ingestionMethod: IngestionMethod;
}

export interface IngestionFailure {
  pollsterId: string;
  sourceUrl?: string;
  reason: string;
  detail?: string;
  occurredAt: string;
}

export interface IngestionRunResult {
  pollsterId: string;
  raceId: RaceId;
  runAt: string;
  fetched: number;
  accepted: number;
  duplicates: number;
  rejected: number;
  failures: IngestionFailure[];
}
