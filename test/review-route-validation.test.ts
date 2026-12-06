import assert from "node:assert/strict";
import { isValidGrokClaimReviewId, isValidPollReviewId } from "../api/review-route-validation";

for (const value of ["poll_12345678", "poll-123", "A_1"]) assert.equal(isValidPollReviewId(value), true);
for (const value of ["", "../admin", "poll/1", "x".repeat(129), "id?x=1"]) assert.equal(isValidPollReviewId(value), false);
for (const value of ["1", "12", "123456789012"]) assert.equal(isValidGrokClaimReviewId(value), true);
for (const value of ["", "0", "-1", "1.5", "1e2", "1234567890123", "\\d", "abc"]) assert.equal(isValidGrokClaimReviewId(value), false);
console.log("Review route identifier validation tests passed");
