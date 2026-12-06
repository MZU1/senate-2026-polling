import assert from "node:assert/strict";
import { REPUBLICAN_EARLY_WINDOW_2028, REPUBLICAN_RULE_16_2028_FRAMEWORK, getRepublicanEarlyState } from "../config/republican-early-window-2028";
assert.deepEqual(REPUBLICAN_EARLY_WINDOW_2028.map(row => [row.abbreviation,row.sequence]), [["IA",1],["NH",2],["NV",3],["SC",4]]);
for (const row of REPUBLICAN_EARLY_WINDOW_2028) {
  assert.equal(row.orderApprovedOn,"2026-09-10");
  assert.equal(row.exactContestDate,null,"no contest date may be inferred");
  assert.equal(row.status,"order_approved_date_unannounced");
  assert.equal(row.earliestPermittedDate,"2028-01-01");
  assert.equal(row.publishable,false);
  assert.ok(row.orderSourceUrl.startsWith("https://iowagop.org/"));
  assert.ok(row.governingRulesUrl.startsWith("https://prod-static.gop.com/"));
}
assert.deepEqual(REPUBLICAN_RULE_16_2028_FRAMEWORK.carveOutStates,["IA","NH","NV","SC"]);
assert.equal(REPUBLICAN_RULE_16_2028_FRAMEWORK.otherStatesEarliestDate,"2028-03-01");
assert.equal(REPUBLICAN_RULE_16_2028_FRAMEWORK.proportionalAllocationBefore,"2028-03-15");
assert.equal(REPUBLICAN_RULE_16_2028_FRAMEWORK.statePartyRulesFilingDeadline,"2027-10-01");
assert.ok(REPUBLICAN_RULE_16_2028_FRAMEWORK.caveat.includes("2024 convention"));
assert.equal(getRepublicanEarlyState("nh")?.sequence,2);
assert.equal(getRepublicanEarlyState("ME"),undefined);
console.log("PASS - RNC-approved four-state order is captured without inventing exact dates");
console.log("PASS - Rule 16 timing, allocation and state-party filing rules are captured");
console.log("PASS - current RNC rulebook adoption date and recheck caveat are explicit");
