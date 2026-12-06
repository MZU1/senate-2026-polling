import assert from "node:assert/strict";
import { SYNTHETIC_POLL_FIXTURES } from "../web/src/synthetic-poll-fixtures";

const offices = ["president", "senate", "house"] as const;
const ids = new Set<string>();
let total = 0;

for (const office of offices) {
  const fixtures = SYNTHETIC_POLL_FIXTURES[office];
  assert.ok(Array.isArray(fixtures) && fixtures.length > 0, `missing synthetic fixtures for ${office}`);
  for (const poll of fixtures) {
    total += 1;
    assert.match(poll.pollId, /^SYN-POLL-UI-/);
    assert.ok(!ids.has(poll.pollId), `duplicate synthetic poll id: ${poll.pollId}`);
    ids.add(poll.pollId);
    assert.match(poll.pollsterName, /\(fictional\)/i);
    assert.equal(poll.provenance.reviewStatus, "synthetic_fixture");
    assert.equal(poll.provenance.license, "SYNTHETIC_TEST_ONLY");
    assert.deepEqual(poll.provenance.rightsScope, [], "synthetic fixtures must not claim real rights scopes");
    assert.equal(poll.provenance.rightsEvidencePublicUrl, null);
    assert.match(poll.originalSourceUrl, /^https:\/\/[^/]+\.example\//);
    assert.match(poll.recordSourceUrl, /^https:\/\/[^/]+\.example\//);
    assert.match(poll.methodologyNote ?? "", /FICTIONAL DEMO DATA/);
    assert.match(poll.methodologyDisclosure.sampleMethod ?? "", /synthetic/i);
    assert.match(poll.methodologyDisclosure.limitationsNote ?? "", /not a real poll/i);
    assert.ok(poll.candidates.length >= 2);
    for (const candidate of poll.candidates) {
      assert.match(candidate.name, /\(fictional\)/i);
      assert.ok(candidate.share >= 0 && candidate.share <= 100);
    }
  }
}

assert.ok(total >= 4, "keep a useful set of synthetic demo records");
console.log(`Synthetic poll fixture safety checks passed (${total} fictional records across ${offices.length} offices)`);
