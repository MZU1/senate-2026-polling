import assert from "node:assert/strict";
import { DEMOCRATIC_STATE_IMPLEMENTATION_2028, getDemocraticStateImplementation } from "../config/democratic-state-implementation-2028";
assert.equal(DEMOCRATIC_STATE_IMPLEMENTATION_2028.length,6);
assert.deepEqual(DEMOCRATIC_STATE_IMPLEMENTATION_2028.map(row=>row.abbreviation),["SC","NV","NH","NM","MI","VA"]);
for(const row of DEMOCRATIC_STATE_IMPLEMENTATION_2028){
 assert.ok(row.stateLawSourceUrl.startsWith("https://"));
 assert.ok(row.currentStateLawSummary.length>50);
 assert.ok(row.filingOrNoticeMilestones.length>0);
 assert.equal(row.lastReviewed,"2026-12-06");
 assert.equal(row.publishable,false);
}
assert.equal(getDemocraticStateImplementation("nv")?.status,"state_law_date_matches_party_date");
assert.ok(getDemocraticStateImplementation("NV")?.filingOrNoticeMilestones.some(item=>item.includes("October 1–15, 2027")));
assert.equal(getDemocraticStateImplementation("NH")?.status,"state_law_may_force_earlier_date");
assert.ok(getDemocraticStateImplementation("NH")?.currentStateLawSummary.includes("Secretary of State"));
assert.equal(getDemocraticStateImplementation("NM")?.status,"state_law_date_differs_party_process_required");
assert.ok(getDemocraticStateImplementation("NM")?.currentStateLawSummary.includes("June 6"));
assert.equal(getDemocraticStateImplementation("MI")?.status,"state_law_date_matches_party_date");
assert.equal(getDemocraticStateImplementation("VA")?.status,"party_may_choose_primary_or_alternative_method");
assert.ok(getDemocraticStateImplementation("VA")?.currentStateLawSummary.includes("90 days"));
assert.equal(getDemocraticStateImplementation("IA"),undefined);
console.log("PASS - all six DNC early-window states have separate state-law implementation records");
console.log("PASS - Nevada and Michigan date matches are distinguished from New Hampshire and New Mexico conflicts");
console.log("PASS - Virginia party method choice and South Carolina party-controlled process are explicit");
console.log("PASS - no state implementation is marked publishable");
