import assert from "node:assert/strict";
import { parseReviewDecisionInput } from "../api/review-decision-input";

assert.deepEqual(parseReviewDecisionInput({ status: "approved", reason: "  Source directly supports the reported result.  " }), {
  ok: true, decision: { status: "approved", reason: "Source directly supports the reported result." },
});
assert.deepEqual(parseReviewDecisionInput({ status: "rejected", reason: "The cited source contradicts the claim." }), {
  ok: true, decision: { status: "rejected", reason: "The cited source contradicts the claim." },
});
for (const value of [null, undefined, [], "approved", {}, { status: "pending", reason: "A sufficiently long reason." },
  { status: "approved", reason: 123456789012 }, { status: "approved", reason: "           " },
  { status: "approved", reason: "Too short" }, { status: "approved", reason: "x".repeat(1001) }]) {
  assert.equal(parseReviewDecisionInput(value).ok, false);
}
assert.equal(parseReviewDecisionInput({ status: "approved", reason: "x".repeat(1000) }).ok, true);
assert.equal(parseReviewDecisionInput({ status: "rejected", reason: "x".repeat(1001) }).ok, false);
console.log("Review decision input tests passed");
