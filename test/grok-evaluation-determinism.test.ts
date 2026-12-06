import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

function runDryEvaluation() {
  const output = execFileSync("npm", ["run", "test:grok-evaluation-dry-run"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: { ...process.env, XAI_API_KEY: "" },
    maxBuffer: 8 * 1024 * 1024,
  });
  const jsonStart = output.indexOf("{");
  assert.notEqual(jsonStart, -1, "dry-run command should print a JSON evaluation report");
  return JSON.parse(output.slice(jsonStart));
}

const first = runDryEvaluation();
const second = runDryEvaluation();

assert.equal(first.executionMode, "dry_run_no_network");
assert.equal(first.evidenceClassification, "synthetic_only");
assert.deepEqual(first.requestSettings, { store: false, tools: "none", maxOutputTokens: 1200 });
assert.equal(first.results.length, 8, "all eight synthetic scenarios should be represented");

const promptFingerprints = (report: any) => report.results.map((item: any) => ({
  caseId: item.caseId,
  status: item.status,
  promptHash: item.promptHash ?? null,
}));
assert.deepEqual(
  promptFingerprints(first),
  promptFingerprints(second),
  "identical synthetic cases must produce identical prompt hashes across dry runs",
);

const noEvidence = first.results.find((item: any) => item.caseId === "no-eligible-evidence");
assert.equal(noEvidence?.status, "skipped_no_api_call", "no-evidence case must be skipped before any provider request");
for (const item of first.results.filter((result: any) => result.status === "dry_run_ready")) {
  assert.equal(item.store, false);
  assert.equal(item.toolsEnabled, false);
  assert.match(item.promptHash, /^[a-f0-9]{64}$/);
}

console.log("PASS - synthetic Grok evaluation dry-run is deterministic and makes no provider request");
