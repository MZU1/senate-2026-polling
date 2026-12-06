import assert from "node:assert/strict";
import { PRESIDENTIAL_PRIMARY_CALENDAR, getPresidentialPrimaryDate } from "../config/presidential-primary-calendar";
assert.equal(PRESIDENTIAL_PRIMARY_CALENDAR.length, 7);
assert.equal(new Set(PRESIDENTIAL_PRIMARY_CALENDAR.map(row => row.abbreviation)).size, 7);
assert.equal(getPresidentialPrimaryDate("CA")?.date, "2028-03-07");
assert.equal(getPresidentialPrimaryDate("FL")?.date, "2028-03-21");
assert.equal(getPresidentialPrimaryDate("LA")?.date, "2028-03-25");
assert.equal(getPresidentialPrimaryDate("ME")?.date, "2028-03-07");
assert.equal(getPresidentialPrimaryDate("MN")?.date, "2028-03-07");
assert.equal(getPresidentialPrimaryDate("TX")?.date, "2028-03-07");
assert.equal(getPresidentialPrimaryDate("VT")?.date, "2028-03-07");
for (const row of PRESIDENTIAL_PRIMARY_CALENDAR) {
  assert.ok(row.sourceUrl.startsWith("https://"), row.abbreviation + " must have an HTTPS official source");
  assert.equal(row.publishable, false, row.abbreviation + " must remain non-publishable pending broader calendar review");
  assert.equal(row.lastReviewed, "2026-12-06");
  assert.ok(row.notes.length > 30, row.abbreviation + " must retain official participation or date caveats");
}
assert.equal(getPresidentialPrimaryDate("ME")?.verification, "official_statutory_date_conditional");
assert.ok(getPresidentialPrimaryDate("ME")?.notes.includes("October 1, 2027"), "Maine party certification deadline must remain explicit");
assert.ok(getPresidentialPrimaryDate("LA")?.notes.includes("subject to change"), "Louisiana legislative caveat must remain explicit");
assert.equal(getPresidentialPrimaryDate("TX")?.verification, "official_date_published_subject_to_change");
assert.ok(getPresidentialPrimaryDate("VT")?.notes.includes("December 15, 2027"), "Vermont filing deadline must remain distinct from the primary date");
assert.ok(getPresidentialPrimaryDate("MN")?.notes.includes("January 4, 2028"), "Minnesota party-list deadline must remain distinct from candidate filing");
assert.ok(getPresidentialPrimaryDate("FL")?.notes.includes("closed primary"), "Florida closed-primary rule must be retained");
assert.equal(getPresidentialPrimaryDate("AK"), undefined, "unverified states must remain absent, not inferred");
console.log("PASS - seven official or statutory 2028 presidential primary dates are recorded");
console.log("PASS - every entry has official provenance and remains non-publishable");
console.log("PASS - conditional party participation and legislative caveats are retained");
console.log("PASS - unverified states are not inferred");
