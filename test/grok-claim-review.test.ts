import assert from "node:assert/strict";
import { extractGrokClaimReviewItems, grokClaimReviewDecisionError } from "../api/grok-claim-review";

const answer = [
  "# Summary",
  "The Arizona survey reports Candidate A at 48 percent and Candidate B at 45 percent [poll_a1b2c3d4].",
  "The results suggest a narrow contest, but the available evidence is limited and should not be treated as a forecast.",
  "Sources:",
  "- https://pollster.example/release",
].join("\n");
const items = extractGrokClaimReviewItems(answer, ["poll_a1b2c3d4"]);
assert.equal(items.length, 2);
assert.deepEqual(items[0].citedPollIds, ["poll_a1b2c3d4"]);
assert.deepEqual(items[0].eligibleCitedPollIds, ["poll_a1b2c3d4"]);
assert.equal(items[0].hasInvalidCitation, false);
assert.deepEqual(items[1].citedPollIds, []);
assert.equal(items[1].hasInvalidCitation, false);

const invalid = extractGrokClaimReviewItems(
  "The statewide survey found a clear difference between the two candidates [poll_deadbeef].",
  ["poll_a1b2c3d4"],
);
assert.equal(invalid[0].hasInvalidCitation, true);
assert.equal(invalid[0].eligibleCitedPollIds.length, 0);

const pending = { status: "pending", citedPollIds: ["poll_a1b2c3d4"], eligibleCitedPollIds: ["poll_a1b2c3d4"] };
assert.equal(grokClaimReviewDecisionError(pending, { status: "approved", reason: "The cited poll release directly supports this numerical result." }), null);
assert.match(grokClaimReviewDecisionError({ ...pending, citedPollIds: [], eligibleCitedPollIds: [] }, { status: "approved", reason: "Reviewed carefully and approved." }) ?? "", /without a poll citation/);
assert.match(grokClaimReviewDecisionError({ ...pending, eligibleCitedPollIds: [] }, { status: "approved", reason: "Reviewed carefully and approved." }) ?? "", /approved evidence set/);
assert.match(grokClaimReviewDecisionError(pending, { status: "rejected", reason: "No" }) ?? "", /12 and 1000/);
assert.match(grokClaimReviewDecisionError({ ...pending, status: "approved" }, { status: "rejected", reason: "The claim is contradicted by the source release." }) ?? "", /Only pending/);

console.log("Grok claim review tests passed");
