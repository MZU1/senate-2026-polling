import assert from "node:assert/strict";
import { PRESIDENTIAL_PRIMARY_CALENDAR, getPresidentialPrimaryDate } from "../config/presidential-primary-calendar";
assert.equal(PRESIDENTIAL_PRIMARY_CALENDAR.length, 4);
assert.equal(new Set(PRESIDENTIAL_PRIMARY_CALENDAR.map(row => row.abbreviation)).size, 4);
assert.equal(getPresidentialPrimaryDate("tx")?.date, "2028-03-07");
assert.equal(getPresidentialPrimaryDate("FL")?.date, "2028-03-21");
assert.equal(getPresidentialPrimaryDate("VT")?.date, "2028-03-07");
assert.equal(getPresidentialPrimaryDate("MN")?.date, "2028-03-07");
for (const row of PRESIDENTIAL_PRIMARY_CALENDAR) {
  assert.ok(row.sourceUrl.startsWith("https://"), row.abbreviation + " must have an HTTPS official source");
  assert.equal(row.publishable, false, row.abbreviation + " must remain non-publishable pending broader calendar review");
  assert.equal(row.lastReviewed, "2026-12-06");
}
assert.equal(getPresidentialPrimaryDate("CA"), undefined, "unverified states must remain absent, not inferred");
assert.equal(
  getPresidentialPrimaryDate("TX")?.verification,
  "official_date_published_subject_to_change",
  "Texas must retain its legislative-change caveat",
);
console.log("PASS - four official 2028 presidential primary dates are recorded");
console.log("PASS - every entry has official provenance and remains non-publishable");
console.log("PASS - unverified states are not inferred and Texas caveat is retained");
