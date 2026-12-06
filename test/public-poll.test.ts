import type { Poll } from "../types/poll";
import { toPublicPollRecord } from "../api/public-poll";

const poll: Poll = {
  pollId: "public-test",
  pollsterId: "emerson",
  sourceUrl: "https://provider.example/record/123",
  race: { raceId: "president_2028", geographicId: null, chamber: "president" },
  fieldStart: "2028-04-01",
  fieldEnd: "2028-04-03",
  publishedAt: "2028-04-04T12:00:00.000Z",
  sampleSize: 900,
  population: "LV",
  marginOfError: 3.3,
  candidates: [{ name: "Candidate A", party: "D", share: 48 }, { name: "Candidate B", party: "R", share: 46 }],
  ingestedAt: "2028-04-04T12:01:00.000Z",
  ingestionMethod: "official_feed",
  rawExcerpt: "PRIVATE RAW EXCERPT",
  provenance: {
    providerId: "private-provider-id",
    providerRecordId: "private-record-id",
    providerSourceUrl: "https://provider.example/private",
    originalSourceUrl: "https://pollster.example/original-release",
    license: "CC-BY-4.0",
    rightsEvidenceUrl: "https://private.example/permission-contract.pdf",
    rightsEvidencePublicUrl: "https://pollster.example/licence",
    rightsScope: ["internal_storage", "public_display"],
    sourceGrade: "A",
    sourceType: "aggregator_record",
    retrievedAt: "2028-04-04T12:00:00.000Z",
    rawPayloadSha256: "private-hash",
    parserVersion: "internal-parser-v3",
    reviewStatus: "approved",
  },
  methodologyDisclosure: {
    sampleMethod: "probability",
    sampleFrame: "Registered voter file",
    humanResponseCount: 900,
    aiUsed: false,
    aiTasks: [],
    aiOversight: null,
    weightingNote: "Weighted by age and region",
    dataQualityNote: null,
    limitationsNote: "Online panel limitations",
  },
};
const result = toPublicPollRecord(poll);
const serialized = JSON.stringify(result);
const checks: Array<[string, boolean]> = [
  ["public output links to original poll release", result.originalSourceUrl === "https://pollster.example/original-release"],
  ["public output preserves discovery record link", result.recordSourceUrl === poll.sourceUrl],
  ["methodology disclosures are retained", result.methodologyDisclosure.sampleMethod === "probability" && result.methodologyDisclosure.humanResponseCount === 900],
  ["license, rights evidence, scope and review status are visible", result.provenance.license === "CC-BY-4.0" && result.provenance.reviewStatus === "approved" && result.provenance.rightsEvidencePublicUrl === "https://pollster.example/licence" && result.provenance.rightsScope?.includes("public_display") === true],
  ["internal provider identifiers are excluded", !serialized.includes("private-provider-id") && !serialized.includes("private-record-id") && !serialized.includes("provider.example/private") && !serialized.includes("private.example/permission-contract.pdf")],
  ["raw excerpts, payload hashes and parser versions are excluded", !serialized.includes("PRIVATE RAW EXCERPT") && !serialized.includes("private-hash") && !serialized.includes("internal-parser-v3")],
  ["candidate shares are preserved", result.candidates[0].share === 48 && result.candidates[1].share === 46],
];
let failed = false;
for (const [label, ok] of checks) {
  console.log(ok ? "PASS" : "FAIL", "-", label);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
