import { validatePoll } from "../validation/validatePoll";
import type { RawPollRecord } from "../types/poll";

const raceExists = (raceId: string, geo: string | null) => raceId === "senate_2026" && geo === "IA";

const goodPoll: RawPollRecord = {
  pollsterId: "emerson",
  sourceUrl: "https://emersoncollegepolling.com/iowa-2026-poll/",
  race: { raceId: "senate_2026", geographicId: "IA", chamber: "senate" },
  fieldStart: "2026-08-02", fieldEnd: "2026-08-04", publishedAt: "2026-08-06T10:01:56+00:00",
  sampleSize: 712, population: "LV", marginOfError: 3.7,
  candidates: [{ name: "Ashley Hinson", party: "R", share: 48 }, { name: "Josh Turek", party: "D", share: 45 }],
  undecidedShare: 6, otherShare: null,
};

const cases: Array<[string, RawPollRecord, boolean]> = [
  ["valid poll passes", goodPoll, true],
  ["synthetic-only responses are not accepted as a human poll", {
    ...goodPoll,
    methodologyDisclosure: { sampleMethod: "ai_generated", aiUsed: true, aiTasks: ["generated survey responses"] },
  }, false],
  ["mixed human and AI sample requires and accepts explicit disclosure", {
    ...goodPoll,
    methodologyDisclosure: { sampleMethod: "mixed", aiUsed: true, humanResponseCount: 650, aiTasks: ["generated responses"], aiOversight: "Reviewed by research team" },
  }, true],
  ["aggregator record with cleared licence and full lineage passes", {
    ...goodPoll,
    provenance: {
      providerId: "polling_forecast",
      providerRecordId: "pf-123",
      providerSourceUrl: "https://pollingforecast.com/us/data/records/123",
      originalSourceUrl: goodPoll.sourceUrl,
      license: "CC-BY-4.0",
      rightsEvidenceUrl: "https://pollingforecast.com/terms",
      rightsScope: ["internal_storage", "public_display", "model_input"],
      sourceGrade: "A",
      sourceType: "aggregator_record",
      retrievedAt: "2026-12-06T08:00:00Z",
      reviewStatus: "approved",
    },
  }, true],
  ["aggregator record with unknown licence rejected", {
    ...goodPoll,
    provenance: {
      providerId: "polling_forecast",
      providerRecordId: "pf-124",
      providerSourceUrl: "https://pollingforecast.com/us/data/records/124",
      originalSourceUrl: goodPoll.sourceUrl,
      license: "unknown",
      sourceGrade: "A",
      sourceType: "aggregator_record",
      retrievedAt: "2026-12-06T08:00:00Z",
      reviewStatus: "pending",
    },
  }, false],
  ["Wikipedia-derived row cannot be mislabeled CC BY", {
    ...goodPoll,
    provenance: {
      providerId: "example_aggregator",
      providerRecordId: "wiki-1",
      providerSourceUrl: "https://data.example.com/wiki-1",
      originalSourceUrl: goodPoll.sourceUrl,
      license: "CC-BY-4.0",
      sourceGrade: "C",
      sourceType: "wikipedia_derived",
      retrievedAt: "2026-12-06T08:00:00Z",
      reviewStatus: "pending",
    },
  }, false],
  ["CC BY-SA row is quarantined from the current averaging layer", {
    ...goodPoll,
    provenance: {
      providerId: "example_aggregator",
      providerRecordId: "wiki-2",
      providerSourceUrl: "https://data.example.com/wiki-2",
      originalSourceUrl: goodPoll.sourceUrl,
      license: "CC-BY-SA-4.0",
      sourceGrade: "C",
      sourceType: "wikipedia_derived",
      retrievedAt: "2026-12-06T08:00:00Z",
      reviewStatus: "pending",
    },
  }, false],
  ["unapproved pollster rejected", { ...goodPoll, pollsterId: "some_random_blog" }, false],
  ["wrong domain rejected (spoofed source)", { ...goodPoll, sourceUrl: "https://totally-not-emerson.example.com/poll" }, false],
  ["unknown race rejected", { ...goodPoll, race: { raceId: "senate_2026", geographicId: "ZZ", chamber: "senate" } }, false],
  ["single candidate rejected", { ...goodPoll, candidates: [goodPoll.candidates[0]] }, false],
  ["share out of range rejected", { ...goodPoll, candidates: [{ name: "A", party: "R", share: 140 }, { name: "B", party: "D", share: 45 }] }, false],
  ["shares don't sum reasonably (garbled extraction)", { ...goodPoll, candidates: [{ name: "A", party: "R", share: 5 }, { name: "B", party: "D", share: 3 }] }, false],
  ["implausible sample size rejected", { ...goodPoll, sampleSize: 3 }, false],
];

let allPass = true;
for (const [label, poll, expectOk] of cases) {
  const result = validatePoll(poll, raceExists);
  const pass = result.ok === expectOk;
  console.log(pass ? "PASS" : "FAIL", "-", label, result.ok ? "" : `(rejected: ${result.failure?.reason})`);
  if (!pass) allPass = false;
}
if (!allPass) { console.error("\nSOME CHECKS FAILED"); process.exit(1); }
console.log("\nAll checks passed.");
