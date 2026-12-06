import assert from "node:assert/strict";
import {
  ELECTION_2028_READINESS,
  getElectionReadiness,
  isElectionReadyForPublication,
} from "../config/election-readiness";

const electionIds = ["president_2028", "senate_2028", "house_2028"] as const;
assert.ok(ELECTION_2028_READINESS.length >= 8);
assert.equal(new Set(ELECTION_2028_READINESS.map(item => item.id)).size, ELECTION_2028_READINESS.length);

for (const electionId of electionIds) {
  const items = getElectionReadiness(electionId);
  assert.ok(items.length >= 2, `${electionId} must have explicit readiness gates`);
  assert.ok(items.every(item => item.publishable === false), "readiness gates never auto-authorize publication");
  assert.ok(items.every(item => item.reviewedAt === "2026-12-06"));
  assert.ok(items.every(item => item.requiredEvidence.length > 0));
  assert.ok(items.every(item => item.authorities.length > 0));
  assert.equal(isElectionReadyForPublication(electionId), false);
}

const senateRoster = getElectionReadiness("senate_2028").find(item => item.area === "contest_roster");
assert.ok(senateRoster?.authorities.some(authority => authority.url === "https://www.senate.gov/senators/Class_III.htm"));
assert.match(senateRoster?.note ?? "", /34 expected regular seats/);

const houseBoundaries = getElectionReadiness("house_2028").find(item => item.area === "district_boundaries");
assert.equal(houseBoundaries?.status, "awaiting_official_release");
assert.match(houseBoundaries?.note ?? "", /CD120/);

const pollingGates = ELECTION_2028_READINESS.filter(item => item.area === "polling");
assert.equal(pollingGates.length, 3);
assert.ok(pollingGates.every(item => item.note.includes("row-level")));

console.log("PASS - all three 2028 offices have explicit source-readiness gates");
console.log("PASS - every gate remains non-publishable until independently reviewed");
console.log("PASS - House geography explicitly blocks CD120 as definitive 2028 geography");
console.log("PASS - polling sources require row-level provenance and licence review");
