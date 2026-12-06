import assert from "node:assert/strict";
import {
  POLLING_SOURCES_2028,
  getPollingSource,
  isProductionPollingSourceApproved,
} from "../config/polling-sources";

assert.ok(POLLING_SOURCES_2028.length >= 8);
assert.equal(new Set(POLLING_SOURCES_2028.map(source => source.id)).size, POLLING_SOURCES_2028.length);

for (const source of POLLING_SOURCES_2028) {
  assert.ok(source.url.startsWith("https://"), `${source.id} must have an HTTPS source URL`);
  assert.equal(source.productionAdapterApproved, false, "discovery records cannot auto-approve production ingestion");
  assert.ok(source.requiredChecks.length > 0, `${source.id} must have explicit acceptance checks`);
  assert.ok(source.notes.length > 0, `${source.id} must document scope and limitations`);
}

assert.equal(getPollingSource("fec")?.status, "official_reference");
assert.equal(getPollingSource("eac-state-directory")?.status, "official_reference");
assert.equal(getPollingSource("census-congressional-districts")?.status, "awaiting_official_release");
assert.equal(getPollingSource("electionsusa")?.status, "discovery_only");
assert.equal(getPollingSource("polling-forecast")?.status, "blocked_cycle_mismatch");
assert.equal(getPollingSource("fivethirtyeight")?.status, "research_only");
assert.equal(isProductionPollingSourceApproved("electionsusa"), false);
assert.equal(isProductionPollingSourceApproved("polling-forecast"), false);
assert.equal(isProductionPollingSourceApproved("fivethirtyeight"), false);
assert.equal(isProductionPollingSourceApproved("unknown"), false);

console.log("PASS - source register is unique, HTTPS-backed and carries explicit acceptance checks");
console.log("PASS - official reference sources are separated from polling feeds");
console.log("PASS - no third-party source is implicitly approved for production ingestion");
console.log("PASS - Census 121st Congress release and aggregator cycle/licence gates remain explicit");
