import type { Poll } from "../types/poll";
import { reviewDecisionError } from "../api/review-policy";

const base: Poll = {
  pollId: "review-test",
  pollsterId: "emerson",
  sourceUrl: "https://emersoncollegepolling.com/example",
  race: { raceId: "senate_2026", geographicId: "IA", chamber: "senate" },
  fieldStart: "2026-08-01",
  fieldEnd: "2026-08-02",
  publishedAt: null,
  sampleSize: 700,
  population: "LV",
  marginOfError: 3.7,
  candidates: [{ name: "Candidate D", party: "D", share: 47 }, { name: "Candidate R", party: "R", share: 48 }],
  ingestedAt: "2026-08-03T00:00:00.000Z",
  ingestionMethod: "source_page_adapter",
  provenance: {
    providerId: "polling_forecast",
    providerRecordId: "pf-1",
    providerSourceUrl: "https://pollingforecast.com/record/pf-1",
    originalSourceUrl: "https://emersoncollegepolling.com/example",
    license: "CC-BY-4.0",
    rightsEvidenceUrl: "https://emersoncollegepolling.com/terms",
    rightsScope: ["internal_storage", "public_display", "model_input"],
    sourceGrade: "A",
    sourceType: "aggregator_record",
    retrievedAt: "2026-08-03T00:00:00.000Z",
    reviewStatus: "pending",
  },
};
const valid = { status: "approved", reason: "Verified against the original pollster release and licence terms." } as const;
const checks: Array<[string, boolean]> = [
  ["complete Grade A aggregator record can be approved", reviewDecisionError(base, valid) === null],
  ["short review reason is refused", reviewDecisionError(base, { ...valid, reason: "looks good" }) !== null],
  ["unknown licence cannot be approved", reviewDecisionError({ ...base, provenance: { ...base.provenance!, license: "unknown" } }, valid) !== null],
  ["missing rights evidence cannot be approved", reviewDecisionError({ ...base, provenance: { ...base.provenance!, rightsEvidenceUrl: null } }, valid) !== null],
  ["verified record can be reviewed without public-display rights", reviewDecisionError({ ...base, provenance: { ...base.provenance!, rightsScope: ["internal_storage"] } }, valid) === null],
  ["permission licence without grant date cannot be approved", reviewDecisionError({ ...base, provenance: { ...base.provenance!, license: "permission", permissionGrantedAt: null } }, valid) !== null],
  ["Grade C aggregator cannot be approved", reviewDecisionError({ ...base, provenance: { ...base.provenance!, sourceGrade: "C" } }, valid) !== null],
  ["aggregator without original record ID cannot be approved", reviewDecisionError({ ...base, provenance: { ...base.provenance!, providerRecordId: null } }, valid) !== null],
  ["synthetic AI-only sample cannot be approved as a poll", reviewDecisionError({ ...base, methodologyDisclosure: { sampleMethod: "ai_generated" } }, valid) !== null],
  ["already reviewed record cannot be reviewed again", reviewDecisionError({ ...base, provenance: { ...base.provenance!, reviewStatus: "approved" } }, valid) !== null],
  ["rejection is allowed for pending records with a reason", reviewDecisionError(base, { status: "rejected", reason: "Source does not support the extracted candidate shares." }) === null],
];
let failed = false;
for (const [label, ok] of checks) {
  console.log(ok ? "PASS" : "FAIL", "-", label);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
