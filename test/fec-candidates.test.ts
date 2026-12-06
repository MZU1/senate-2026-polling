import assert from "node:assert/strict";
import { FecApiError, fetchFecSenateCandidates } from "../integrations/fec/candidates";

async function main() {
const fixture = {
  pagination: { pages: 1, per_page: 100, count: 4 },
  results: [
    { candidate_id: "S8AZ00001", name: "Example Candidate", office: "S", state: "AZ", party: "DEM", candidate_status: "C", incumbent_challenge: "C", first_file_date: "2026-10-01", last_file_date: "2026-12-01" },
    { candidate_id: "S8AZ00002", name: "Second Candidate", office: "S", state: "AZ", party: "REP" },
    { candidate_id: "H8AZ00003", name: "House Candidate", office: "H", state: "AZ", party: "REP" },
    { candidate_id: "S8CA00004", name: "Other State Candidate", office: "S", state: "CA", party: "DEM" },
    { name: "Malformed candidate", office: "S", state: "AZ" },
  ],
};

const requested: string[] = [];
const fakeFetch: typeof fetch = async (input) => {
  const url = new URL(String(input));
  requested.push(url.toString());
  assert.equal(url.searchParams.get("cycle"), "2028");
  assert.equal(url.searchParams.get("office"), "S");
  assert.equal(url.searchParams.get("state"), "AZ");
  assert.equal(url.searchParams.get("per_page"), "100");
  assert.equal(url.searchParams.get("api_key"), "test-key");
  return new Response(JSON.stringify(fixture), { status: 200, headers: { "Content-Type": "application/json" } });
};

const rows = await fetchFecSenateCandidates(
  "az",
  "test-key",
  fakeFetch,
  () => new Date("2026-12-06T12:00:00.000Z"),
);
assert.equal(rows.length, 2, "only valid Senate candidates in the requested state are returned");
assert.equal(rows[0].fecCandidateId, "S8AZ00001");
assert.equal(rows[0].electionCycle, 2028);
assert.equal(rows[0].party, "DEM");
assert.equal(rows[0].stateBallotStatus, "unknown");
assert.equal(rows[0].publishable, false);
assert.equal(rows[0].retrievedAt, "2026-12-06T12:00:00.000Z");
assert.ok(rows[0].profileUrl.includes("S8AZ00001"));
assert.equal(requested.length, 1);

await assert.rejects(() => fetchFecSenateCandidates("Arizona", "test-key", fakeFetch), FecApiError);
await assert.rejects(() => fetchFecSenateCandidates("AZ", "", fakeFetch), /FEC_API_KEY is required/);

const rateLimited: typeof fetch = async () => new Response("rate limited", { status: 429 });
await assert.rejects(() => fetchFecSenateCandidates("AZ", "test-key", rateLimited), (error: unknown) =>
  error instanceof FecApiError && error.status === 429);

const malformed: typeof fetch = async () => new Response(JSON.stringify({ pagination: { pages: 1 } }), { status: 200 });
await assert.rejects(() => fetchFecSenateCandidates("AZ", "test-key", malformed), /missing results/);

console.log("PASS - FEC client requests only 2028 U.S. Senate candidates in the requested state");
console.log("PASS - malformed, cross-state and non-Senate rows are excluded");
console.log("PASS - candidate records remain separate from state ballot qualification and non-publishable");
console.log("PASS - missing API key, invalid responses and HTTP 429 fail closed");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
