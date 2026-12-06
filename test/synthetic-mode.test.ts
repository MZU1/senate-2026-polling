import assert from "node:assert/strict";
import {
  canSubmitAnalystQuestion,
  isSyntheticReviewMode,
  shouldFetchPollingApi,
} from "../web/src/synthetic-mode";

assert.equal(isSyntheticReviewMode("true"), true);
assert.equal(isSyntheticReviewMode("TRUE"), true);
assert.equal(isSyntheticReviewMode(true), true);
assert.equal(isSyntheticReviewMode("false"), false);
assert.equal(isSyntheticReviewMode(undefined), false);
assert.equal(isSyntheticReviewMode(null), false);

assert.equal(shouldFetchPollingApi(true, "https://api.example.test"), false);
assert.equal(shouldFetchPollingApi(false, ""), false);
assert.equal(shouldFetchPollingApi(false, "https://api.example.test"), true);

assert.equal(canSubmitAnalystQuestion(true, "https://api.example.test", "ready", 4), false);
assert.equal(canSubmitAnalystQuestion(false, "", "ready", 4), false);
assert.equal(canSubmitAnalystQuestion(false, "https://api.example.test", "loading", 4), false);
assert.equal(canSubmitAnalystQuestion(false, "https://api.example.test", "ready", 0), false);
assert.equal(canSubmitAnalystQuestion(false, "https://api.example.test", "ready", 4), true);

console.log("Synthetic mode isolation tests passed");
