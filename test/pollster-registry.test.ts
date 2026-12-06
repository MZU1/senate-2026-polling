import assert from "node:assert/strict";
import { POLLSTERS, getPollster, isOfficialDomain, isAutomatedIngestionAllowed } from "../config/pollsters";
import { ADAPTERS } from "../adapters";

const ids = POLLSTERS.map(p => p.id);
assert.equal(new Set(ids).size, ids.length, "pollster ids must be unique");

for (const pollster of POLLSTERS) {
  assert.ok(pollster.id.trim(), "pollster id must not be empty");
  assert.ok(pollster.name.trim(), `${pollster.id}: name must not be empty`);
  assert.ok(pollster.officialDomains.length > 0, `${pollster.id}: at least one official domain is required`);
  assert.ok(pollster.sourceUrl.startsWith("https://"), `${pollster.id}: source URL must use HTTPS`);
  assert.equal(pollster.automatedIngestionAllowed, false, `${pollster.id}: automated ingestion remains disabled until source rights are documented`);

  for (const domain of pollster.officialDomains) {
    assert.ok(!domain.includes("/") && !domain.includes(":"), `${pollster.id}: official domain must be a hostname, not a URL`);
  }

  if (pollster.adapterId) {
    assert.ok(ADAPTERS[pollster.adapterId], `${pollster.id}: adapter "${pollster.adapterId}" is configured but not registered`);
  }
}

for (const [adapterId] of Object.entries(ADAPTERS)) {
  assert.ok(POLLSTERS.some(p => p.adapterId === adapterId), `adapter "${adapterId}" is registered but no pollster points to it`);
}

assert.equal(getPollster("emerson")?.adapterId, "emerson");
assert.equal(isAutomatedIngestionAllowed("emerson"), false, "Emerson remains blocked from automated extraction without written permission");
assert.equal(isAutomatedIngestionAllowed("unknown-pollster"), false, "unknown pollsters fail closed");
assert.equal(getPollster("fox_news")?.approved, false, "Fox News ingestion stays blocked until written reuse permission is obtained");
assert.equal(isOfficialDomain("emerson", "https://emersoncollegepolling.com/iowa-2026-poll/"), true);
assert.equal(isOfficialDomain("emerson", "https://www.emersoncollegepolling.com/poll/"), true);
assert.equal(isOfficialDomain("emerson", "https://emersoncollegepolling.com.attacker.example/poll/"), false);
assert.equal(isOfficialDomain("emerson", "not a URL"), false);
assert.equal(isOfficialDomain("unknown-pollster", "https://emersoncollegepolling.com/"), false);

console.log(`PASS - ${POLLSTERS.length} pollster registry entries are structurally valid`);
console.log(`PASS - ${Object.keys(ADAPTERS).length} registered adapters match the pollster registry`);
console.log("PASS - official-domain validation rejects spoofed and malformed URLs");
