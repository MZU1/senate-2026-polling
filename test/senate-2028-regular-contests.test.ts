import assert from "node:assert/strict";
import { getStateElectionAuthority } from "../config/state-election-authorities";
import {
  SENATE_2028_EXPECTED_REGULAR_CONTESTS,
  getExpectedSenateContest,
} from "../config/senate-2028-regular-contests";

assert.equal(SENATE_2028_EXPECTED_REGULAR_CONTESTS.length, 34);
assert.equal(new Set(SENATE_2028_EXPECTED_REGULAR_CONTESTS.map(row => row.stateAbbreviation)).size, 34);
assert.equal(getExpectedSenateContest("co")?.state, "Colorado");
assert.equal(getExpectedSenateContest("DC"), undefined);

for (const contest of SENATE_2028_EXPECTED_REGULAR_CONTESTS) {
  assert.equal(contest.senateClass, 3);
  assert.equal(contest.termExpiration, "2029-01-03");
  assert.equal(contest.expectedGeneralElectionDate, "2028-11-07");
  assert.equal(contest.status, "expected_state_confirmation_pending");
  assert.equal(contest.publishable, false);
  assert.ok(contest.senateClassSourceUrl.includes("senate.gov"));
  assert.ok(contest.stateAuthorityUrl.startsWith("https://"));
  const stateAuthority = getStateElectionAuthority(contest.stateAbbreviation);
  assert.ok(stateAuthority, `${contest.stateAbbreviation} must exist in the state authority registry`);
  assert.equal(contest.stateAuthorityUrl, stateAuthority?.url, `${contest.stateAbbreviation} authority URL must match the central registry`);
}
console.log("PASS - all 34 expected regular Class III Senate seats are represented");
console.log("PASS - state lookup is case-insensitive and DC is not misclassified as a Senate state");
console.log("PASS - every expected seat remains non-publishable pending state-level confirmation");
