import assert from "node:assert/strict";
import { STATE_ELECTION_AUTHORITIES, getStateElectionAuthority } from "../config/state-election-authorities";
const states = STATE_ELECTION_AUTHORITIES.filter(row => row.jurisdictionType === "state");
const dc = STATE_ELECTION_AUTHORITIES.filter(row => row.jurisdictionType === "district_of_columbia");
assert.equal(states.length, 50, "directory must contain all 50 states");
assert.equal(dc.length, 1, "DC is tracked separately");
assert.equal(new Set(STATE_ELECTION_AUTHORITIES.map(row => row.abbreviation)).size, 51);
assert.equal(getStateElectionAuthority("ca")?.jurisdiction, "California");
assert.equal(getStateElectionAuthority("DC")?.jurisdictionType, "district_of_columbia");
const calendarVerified = ["CA", "FL", "LA", "MN", "TX", "VT"];
for (const authority of STATE_ELECTION_AUTHORITIES) {
  assert.ok(authority.url.startsWith("https://"), authority.abbreviation + " URL must use HTTPS");
  assert.ok(authority.directorySourceUrl.includes("fec.gov"));
  assert.equal(authority.lastReviewed, "2026-12-06");
  if (calendarVerified.includes(authority.abbreviation)) {
    assert.equal(authority.reviewStatus, "2028_calendar_verified", authority.abbreviation + " must have an individually verified 2028 source");
  } else if (authority.abbreviation === "ME") {
    assert.equal(authority.reviewStatus, "page_verified", "Maine statute is verified but party contests are conditional");
  } else {
    assert.equal(authority.reviewStatus, "not_reviewed", authority.abbreviation + " must not be marked reviewed without page-level evidence");
  }
}
console.log("PASS - all 50 states are represented");
console.log("PASS - DC is represented separately from the 50 states");
console.log("PASS - abbreviations are unique and lookup is case-insensitive");
console.log("PASS - all entries retain FEC directory provenance");
console.log("PASS - six states have individually verified 2028 calendar sources; Maine's statutory source is separately page-verified");
