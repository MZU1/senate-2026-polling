import assert from "node:assert/strict";
import { PRESIDENTIAL_CANDIDATE_ACCESS_2028, getPresidentialCandidateAccess2028 } from "../config/presidential-candidate-access-2028";

assert.equal(PRESIDENTIAL_CANDIDATE_ACCESS_2028.length, 6);
assert.deepEqual(PRESIDENTIAL_CANDIDATE_ACCESS_2028.map(row => row.abbreviation), ["SC", "NV", "NH", "NM", "MI", "VA"]);
for (const row of PRESIDENTIAL_CANDIDATE_ACCESS_2028) {
  assert.ok(row.officialSourceUrl.startsWith("https://"));
  assert.ok(row.accessRoute.length > 30);
  assert.ok(row.evidence.length > 0);
  assert.ok(row.nextActions.length > 0);
  assert.equal(row.lastReviewed, "2026-12-06");
  assert.equal(row.publishable, false);
}
assert.ok(getPresidentialCandidateAccess2028("SC")?.petitionRequirement.includes("10,000"));
assert.ok(getPresidentialCandidateAccess2028("NV")?.filingWindow.includes("October 1–15, 2027"));
assert.ok(getPresidentialCandidateAccess2028("NV")?.filingFee.includes("293.193"));
assert.ok(getPresidentialCandidateAccess2028("NH")?.filingFee.includes("$1,000"));
assert.ok(getPresidentialCandidateAccess2028("NH")?.filingWindow.includes("announced"));
assert.ok(getPresidentialCandidateAccess2028("NM")?.filingWindow.includes("not yet verified"));
assert.ok(getPresidentialCandidateAccess2028("MI")?.filingWindow.includes("November 12"));
assert.ok(getPresidentialCandidateAccess2028("VA")?.petitionRequirement.includes("5,000"));
assert.equal(getPresidentialCandidateAccess2028("ia"), undefined);
console.log("PASS - six DNC early states have separate presidential candidate-access records");
console.log("PASS - state-specific filing windows, petition thresholds and fees are explicit where verified");
console.log("PASS - unannounced or unverified 2028 details remain unresolved rather than inferred");
console.log("PASS - no candidate-access record is marked publishable");
