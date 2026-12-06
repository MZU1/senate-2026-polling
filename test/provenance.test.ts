import { rowToPoll } from "../db/postgres-store";

const baseRow = {
  poll_id: "poll_test",
  pollster_id: "emerson",
  sponsor: null,
  source_url: "https://emersoncollegepolling.com/example",
  race_id: "senate_2026",
  geographic_id: "IA",
  field_start: "2026-08-01",
  field_end: "2026-08-03",
  published_at: "2026-08-04T10:00:00.000Z",
  sample_size: 700,
  population: "LV",
  margin_of_error: "3.7",
  methodology_note: null,
  candidates: [{ name: "Candidate A", party: "D", share: 47 }],
  undecided_share: "5",
  other_share: null,
  raw_excerpt: null,
  ingested_at: "2026-08-04T11:00:00.000Z",
  ingestion_method: "source_page_adapter",
  sample_method: "non_probability",
  sample_frame: "Opt-in online panel",
  human_response_count: 685,
  ai_used: false,
  ai_tasks: null,
  ai_oversight: null,
  weighting_note: "Weighted by age, gender and education",
  data_quality_note: "Duplicate and speed checks reported",
  limitations_note: "Non-probability sample; precision not reported",
};

const modern = rowToPoll({
  ...baseRow,
  provider_id: "polling_forecast",
  provider_record_id: "pf-123",
  provider_source_url: "https://pollingforecast.com/data/123",
  original_source_url: "https://emersoncollegepolling.com/example",
  source_license: "CC-BY-4.0",
  rights_evidence_url: "https://pollingforecast.com/licence",
  rights_evidence_public_url: "https://pollingforecast.com/licence",
  rights_scope: ["internal_storage", "public_display", "model_input"],
  source_grade: "A",
  source_type: "aggregator_record",
  retrieved_at: "2026-08-04T10:30:00.000Z",
  raw_payload_sha256: "a".repeat(64),
  parser_version: "polling-forecast-v1",
  review_status: "approved",
  supersedes_poll_id: null,
});

const legacy = rowToPoll({
  ...baseRow,
  sample_method: null,
  sample_frame: null,
  human_response_count: null,
  ai_used: null,
  ai_tasks: null,
  ai_oversight: null,
  weighting_note: null,
  data_quality_note: null,
  limitations_note: null,
});
const checks: Array<[string, boolean]> = [
  ["provider and original source are mapped separately", modern.provenance?.providerId === "polling_forecast" && modern.provenance?.originalSourceUrl === baseRow.source_url],
  ["licence and source grade survive the database mapping", modern.provenance?.license === "CC-BY-4.0" && modern.provenance?.sourceGrade === "A"],
  ["rights evidence and allowed-use scopes survive the database mapping", modern.provenance?.rightsEvidenceUrl === "https://pollingforecast.com/licence" && modern.provenance?.rightsEvidencePublicUrl === "https://pollingforecast.com/licence" && modern.provenance?.rightsScope?.includes("model_input") === true],
  ["retrieval and parser audit fields survive the mapping", modern.provenance?.retrievedAt === "2026-08-04T10:30:00.000Z" && modern.provenance?.parserVersion === "polling-forecast-v1"],
  ["legacy rows are not silently marked rights-cleared", legacy.provenance?.license === "unknown" && legacy.provenance?.reviewStatus === "legacy_unreviewed"],
  ["sample method and frame survive the database mapping", modern.methodologyDisclosure?.sampleMethod === "non_probability" && modern.methodologyDisclosure?.sampleFrame === "Opt-in online panel"],
  ["human response count and explicit no-AI disclosure survive", modern.methodologyDisclosure?.humanResponseCount === 685 && modern.methodologyDisclosure?.aiUsed === false],
  ["weighting and limitations notes survive the mapping", modern.methodologyDisclosure?.weightingNote?.startsWith("Weighted") === true && modern.methodologyDisclosure?.limitationsNote?.includes("Non-probability") === true],
  ["legacy methodology remains unknown rather than fabricated", legacy.methodologyDisclosure?.sampleMethod === "unknown" && legacy.methodologyDisclosure?.aiUsed === null],
];

let failed = false;
for (const [label, ok] of checks) {
  console.log(ok ? "PASS" : "FAIL", "-", label);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
console.log("\nAll provenance mapping checks passed.");
