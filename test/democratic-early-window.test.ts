import assert from "node:assert/strict";
import { DEMOCRATIC_EARLY_WINDOW_2028, getDemocraticEarlyContest } from "../config/democratic-early-window-2028";
const expected = [
  ["SC","2028-01-22"],["NV","2028-02-01"],["NH","2028-02-08"],
  ["NM","2028-02-15"],["MI","2028-02-22"],["VA","2028-02-29"],
] as const;
assert.equal(DEMOCRATIC_EARLY_WINDOW_2028.length, 6);
assert.deepEqual(DEMOCRATIC_EARLY_WINDOW_2028.map(row => [row.abbreviation,row.date]), expected);
assert.deepEqual(DEMOCRATIC_EARLY_WINDOW_2028.map(row => row.sequence), [1,2,3,4,5,6]);
for (const row of DEMOCRATIC_EARLY_WINDOW_2028) {
  assert.equal(row.contestType, "party_nominating_contest");
  assert.equal(row.approvingAuthority, "Democratic National Committee");
  assert.equal(row.approvedOn, "2026-08-15");
  assert.equal(row.status, "dnc_approved_early_window");
  assert.equal(row.publishable, false);
  assert.ok(row.sourceUrl.startsWith("https://democrats.org/"));
  assert.ok(row.notes.includes("state") || row.notes.includes("State"), "party/state calendar distinction must remain explicit");
}
assert.equal(getDemocraticEarlyContest("va")?.date, "2028-02-29");
assert.equal(getDemocraticEarlyContest("IA"), undefined);
console.log("PASS - all six DNC-approved early-window contests and dates are recorded in sequence");
console.log("PASS - party calendar is explicitly separate from state election calendars");
console.log("PASS - all entries remain non-publishable pending state-level implementation checks");
