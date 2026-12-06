import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import type { Poll } from "../types/poll";
import { handleGrokBriefRoute } from "../api/grok-route";

async function main() {
const validBody = { question: "What do these polls suggest?", raceId: "senate_2028", geographicId: "AZ" };
const fixturePolls: Poll[] = [] as unknown as Poll[];
let reads = 0, generated = 0, limited = false;
const deps = {
  body: validBody, apiKeyConfigured: true, clientKey: "127.0.0.1",
  origin: "https://election.example", allowedOrigins: ["https://election.example"],
  checkRateLimit: (_key: string) => limited ? 12_000 : null,
  getPublishedPolls: async (raceId: string, geographicId: string | null, all: boolean) => {
    reads++; assert.equal(raceId, "senate_2028"); assert.equal(geographicId, "AZ"); assert.equal(all, false); return fixturePolls;
  },
  generate: async ({ question, raceId, polls }: { question: string; raceId: string; polls: Poll[] }) => {
    generated++; assert.equal(question, validBody.question); assert.equal(raceId, "senate_2028"); assert.equal(polls, fixturePolls);
    return { answer: "A fixture-backed answer." };
  },
};
const invalid = await handleGrokBriefRoute({ ...deps, body: { ...validBody, raceId: "../admin" } });
assert.equal(invalid.status, 400); assert.equal(reads, 0); assert.equal(generated, 0);
const noKey = await handleGrokBriefRoute({ ...deps, apiKeyConfigured: false });
assert.equal(noKey.status, 503); assert.equal(reads, 0);
limited = true;
const throttled = await handleGrokBriefRoute(deps);
assert.equal(throttled.status, 429); assert.equal((throttled.body as { retryAfterMs: number }).retryAfterMs, 12_000); assert.equal(reads, 0);
limited = false;
const noEvidence = await handleGrokBriefRoute({ ...deps, generate: async () => { throw new Error("no_approved_model_eligible_polls_for_race"); } });
assert.equal(noEvidence.status, 422); assert.match((noEvidence.body as { error: string }).error, /No approved, licence-cleared polls/); assert.equal(reads, 1);
const ok = await handleGrokBriefRoute(deps);
assert.equal(ok.status, 200); assert.deepEqual(ok.body, { answer: "A fixture-backed answer." }); assert.equal(reads, 2); assert.equal(generated, 1);
assert.equal(ok.headers["Access-Control-Allow-Origin"], "https://election.example");
let persisted = 0;
const persistedResult = await handleGrokBriefRoute({
  ...deps,
  persistClaims: async ({ raceId, polls, result }) => {
    persisted++;
    assert.equal(raceId, "senate_2028");
    assert.equal(polls, fixturePolls);
    assert.deepEqual(result, { answer: "A fixture-backed answer." });
    return { analysisId: "fixture-analysis-id", queuedClaimCount: 1 };
  },
});
assert.equal(persisted, 1);
assert.deepEqual((persistedResult.body as any).humanReview, {
  analysisId: "fixture-analysis-id", queuedClaimCount: 1,
});
const ledgerUnavailable = await handleGrokBriefRoute({
  ...deps,
  persistClaims: async () => { throw new Error("claim_review_persistence_failed"); },
});
assert.equal(ledgerUnavailable.status, 503);
assert.match((ledgerUnavailable.body as any).error, /review ledger is unavailable/);
const deniedOrigin = await handleGrokBriefRoute({ ...deps, origin: "https://attacker.example" });
assert.equal(deniedOrigin.status, 200); assert.equal(deniedOrigin.headers["Access-Control-Allow-Origin"], undefined);
const server = createServer(async (req, res) => {
  const result = await handleGrokBriefRoute({ ...deps, origin: req.headers.origin });
  res.writeHead(result.status, result.headers); res.end(JSON.stringify(result.body));
});
server.listen(0, "127.0.0.1"); await once(server, "listening");
const address = server.address(); assert.ok(address && typeof address === "object");
try {
  const response = await fetch(`http://127.0.0.1:${address.port}/api/analysis/election-brief`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: "https://election.example" }, body: JSON.stringify(validBody),
  });
  assert.equal(response.status, 200); assert.equal(response.headers.get("access-control-allow-origin"), "https://election.example");
  assert.deepEqual(await response.json(), { answer: "A fixture-backed answer." });
} finally { server.close(); await once(server, "close"); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
