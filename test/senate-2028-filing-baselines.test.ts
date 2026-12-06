import assert from "node:assert/strict";
import { SENATE_2028_EXPECTED_REGULAR_CONTESTS } from "../config/senate-2028-regular-contests";
import { SENATE_2028_FILING_BASELINES, getSenate2028FilingBaseline } from "../config/senate-2028-filing-baselines";

assert.equal(SENATE_2028_FILING_BASELINES.length, 34);
assert.equal(new Set(SENATE_2028_FILING_BASELINES.map(row => row.stateAbbreviation)).size, 34);
assert.deepEqual(
  new Set(SENATE_2028_FILING_BASELINES.map(row => row.stateAbbreviation)),
  new Set(SENATE_2028_EXPECTED_REGULAR_CONTESTS.map(row => row.stateAbbreviation)),
);
assert.equal(getSenate2028FilingBaseline("ca")?.state, "California");
assert.equal(getSenate2028FilingBaseline("DC"), undefined);

for (const row of SENATE_2028_FILING_BASELINES) {
  assert.ok(row.stateElectionAuthorityUrl.startsWith("https://"));
  assert.ok(row.statutoryReference.length > 0);
  assert.ok(row.baselineRule.length > 0);
  assert.equal(row.sourceGrade, "secondary_statutory_summary");
  assert.equal(row.verificationStatus, "state_specific_2028_review_pending");
  assert.equal(row.publishable, false);
  assert.ok(row.sourceUrl.includes("ncsl.org"));
  assert.ok(row.nextAction.includes("U.S. Senate-specific rule"));
}
console.log("PASS - filing baselines cover exactly the 34 expected regular Senate contests");
console.log("PASS - each entry carries statutory references, official state authority and a secondary-source caveat");
console.log("PASS - no filing baseline is publishable before state-specific verification");
