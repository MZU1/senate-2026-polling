import assert from "node:assert/strict";
import { STATE_ELECTION_AUTHORITIES } from "../config/state-election-authorities";
import {
  buildSourceTargets,
  classifySourceStatus,
} from "../scripts/check-readiness-sources";

const targets = buildSourceTargets();
assert.ok(targets.length >= 5, "the readiness registry should produce multiple unique source URLs");
assert.equal(new Set(targets.map(target => target.url)).size, targets.length);
assert.ok(targets.every(target => target.authorities.length > 0));
assert.ok(targets.every(target => target.gateIds.length > 0 || target.sourceIds.length > 0));
assert.ok(targets.some(target => target.sourceIds.includes("electionsusa")));
assert.ok(targets.some(target => target.sourceIds.includes("polling-forecast")));
assert.ok(targets.some(target => target.gateIds.length > 0));
assert.equal(STATE_ELECTION_AUTHORITIES.filter(row => row.jurisdictionType === "state").length, 50);
assert.ok(STATE_ELECTION_AUTHORITIES.every(row =>
  targets.some(target => target.sourceIds.includes(`state-authority:${row.abbreviation}`))
));

assert.equal(classifySourceStatus(200), "reachable");
assert.equal(classifySourceStatus(204), "reachable");
assert.equal(classifySourceStatus(403), "restricted");
assert.equal(classifySourceStatus(429), "restricted");
assert.equal(classifySourceStatus(404), "not_found");
assert.equal(classifySourceStatus(503), "server_error");
assert.equal(classifySourceStatus(302), "unexpected_status");

console.log("PASS - official, state-authority and polling source URLs are deduplicated with registry lineage");
console.log("PASS - HTTP outcomes are classified without claiming source-content verification");
