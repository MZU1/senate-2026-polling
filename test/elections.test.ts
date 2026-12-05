import assert from "node:assert/strict";
import { ELECTIONS_2028, HISTORICAL_ELECTION_IDS, getElection } from "../config/elections";

const ids = ELECTIONS_2028.map(election => election.id);
assert.equal(new Set(ids).size, ids.length, "election ids must be unique");
assert.deepEqual(ids, ["president_2028", "senate_2028", "house_2028"]);

for (const election of ELECTIONS_2028) {
  assert.equal(election.year, 2028);
  assert.equal(election.electionDay, "2028-11-07");
  assert.equal(election.nationalGeographyId, "US");
  assert.ok(election.label.trim());
  assert.equal(election.status, "setup", "2028 must not appear active before sourced data is loaded");
}

assert.equal(getElection("president_2028")?.office, "president");
assert.equal(getElection("senate_2028")?.geography, "state");
assert.equal(getElection("house_2028")?.geography, "congressional_district");
assert.equal(getElection("senate_2026"), undefined);
assert.deepEqual(HISTORICAL_ELECTION_IDS, ["senate_2026"]);

console.log("PASS - the 2028 catalogue contains presidential, Senate and House elections");
console.log("PASS - election geography is explicit and national records use the US key");
console.log("PASS - the 2026 Senate cycle is identified as historical, not an active 2028 election");
