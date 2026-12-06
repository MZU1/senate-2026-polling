import assert from "node:assert/strict";
import { corsHeadersForOrigin, validateGrokBriefRequest } from "../api/grok-request";

const valid = validateGrokBriefRequest({
  question: "What do these polls suggest?",
  raceId: "senate_2028",
  geographicId: "AZ",
});
assert.deepEqual(valid, {
  ok: true,
  value: { question: "What do these polls suggest?", raceId: "senate_2028", geographicId: "AZ" },
});
assert.equal(validateGrokBriefRequest({
  question: "Compare district polling trends",
  raceId: "house_2028",
  geographicId: "CA-12",
}).ok, true);
assert.equal(validateGrokBriefRequest({
  question: "Summarize national polling",
  raceId: "president_2028",
  geographicId: "US",
}).ok, true);
assert.deepEqual(validateGrokBriefRequest({ question: "  ", raceId: "senate_2028" }), {
  ok: false, error: "question_must_be_8_to_600_characters",
});
assert.deepEqual(validateGrokBriefRequest({ question: "What do these polls suggest?", raceId: "../admin" }), {
  ok: false, error: "invalid_race_id",
});
assert.deepEqual(validateGrokBriefRequest({ question: "What do these polls suggest?", raceId: "senate_2028", geographicId: "Arizona" }), {
  ok: false, error: "invalid geographicId",
});
assert.deepEqual(validateGrokBriefRequest({ question: "What do these polls suggest?", raceId: "senate_2028", geographicId: 7 }), {
  ok: false, error: "invalid geographicId",
});
assert.deepEqual(validateGrokBriefRequest({ question: "What do these polls suggest?", raceId: "senate_2028", geographicId: "Arizona-12" }), {
  ok: false, error: "invalid geographicId",
});
assert.deepEqual(validateGrokBriefRequest({ question: "x".repeat(601), raceId: "senate_2028" }), {
  ok: false, error: "question_must_be_8_to_600_characters",
});
assert.deepEqual(validateGrokBriefRequest(null), {
  ok: false, error: "question and raceId are required",
});
assert.deepEqual(validateGrokBriefRequest([]), {
  ok: false, error: "question and raceId are required",
});

const allowed = corsHeadersForOrigin("https://election.example", ["https://election.example"]);
assert.equal(allowed["Access-Control-Allow-Origin"], "https://election.example");
assert.equal(allowed["Access-Control-Allow-Methods"], "GET, POST, OPTIONS");
assert.equal(allowed["Access-Control-Allow-Credentials"], "true");
assert.equal(allowed["Access-Control-Allow-Headers"], "Content-Type, Authorization");
assert.equal(allowed.Vary, "Origin");
assert.deepEqual(corsHeadersForOrigin("https://attacker.example", ["https://election.example"]), {});
assert.deepEqual(corsHeadersForOrigin(undefined, ["https://election.example"]), {});
assert.deepEqual(corsHeadersForOrigin("*", ["https://election.example"]), {});

console.log("Grok request validation and CORS tests passed");
