import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";

const port = 20_000 + (process.pid % 30_000);
const baseUrl = `http://127.0.0.1:${port}`;
const child: ChildProcess = spawn(
  process.execPath,
  ["node_modules/tsx/dist/cli.mjs", "api/server.ts"],
  {
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_URL: "",
      INGEST_SECRET: "",
      ALLOWED_ORIGINS: "",
      CF_ACCESS_TEAM_DOMAIN: "",
      CF_ACCESS_AUDIENCE: "",
      REVIEWER_EMAILS: "",
      REVIEWER_SCHEMA_VERSION: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let output = "";
child.stdout?.on("data", chunk => { output += chunk.toString(); });
child.stderr?.on("data", chunk => { output += chunk.toString(); });

async function waitForServer(): Promise<void> {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (child.exitCode !== null) throw new Error(`API server exited early: ${output}`);
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch { /* server is still starting */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`API server did not become ready: ${output}`);
}

async function main(): Promise<void> {
  try {
    await waitForServer();

    const queue = await fetch(`${baseUrl}/api/admin/review-queue`);
    assert.equal(queue.status, 503, "unconfigured reviewer auth must fail closed before any database access");
    assert.deepEqual(await queue.json(), { error: "review authentication unavailable or unauthorized" });

    const decision = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://review.example.test" },
      body: JSON.stringify({ status: "approved", reason: "Verified by integration test reviewer" }),
    });
    assert.equal(decision.status, 503, "review mutation must fail closed when Access and schema config are absent");
    assert.deepEqual(await decision.json(), { error: "review authentication unavailable or unauthorized" });

    console.log("PASS - HTTP reviewer queue and mutation fail closed before database initialization when reviewer auth is unconfigured");
  } finally {
    child.kill("SIGTERM");
    await new Promise<void>(resolve => {
      if (child.exitCode !== null) return resolve();
      child.once("exit", () => resolve());
      const killTimer = setTimeout(() => { child.kill("SIGKILL"); resolve(); }, 2_000);
      child.once("exit", () => clearTimeout(killTimer));
    });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
