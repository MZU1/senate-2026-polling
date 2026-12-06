import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { resolve } from "node:path";

// Create a real RS256 Access-style assertion. The child process receives only the
// public JWK through a test-only JWKS stub; production authentication is unchanged.
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "review-http-test-key", alg: "RS256", use: "sig" };
const now = Math.floor(Date.now() / 1000);
function makeAccessToken(audience = "review-http-test-audience"): string {
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT", kid: "review-http-test-key" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    iss: "https://review-http-test.cloudflareaccess.com",
    aud: audience,
    sub: "reviewer-http-test-subject",
    email: "reviewer@example.test",
    iat: now,
    nbf: now - 1,
    exp: now + 300,
  })).toString("base64url");
  const signed = `${header}.${payload}`;
  return `${signed}.${sign("RSA-SHA256", Buffer.from(signed), privateKey).toString("base64url")}`;
}
const validToken = makeAccessToken();

const port = 20_000 + (process.pid % 30_000);
const baseUrl = `http://127.0.0.1:${port}`;
const child: ChildProcess = spawn(
  process.execPath,
  ["-r", resolve("test/reviewer-http-test-preload.cjs"), "node_modules/tsx/dist/cli.mjs", "api/server.ts"],
  {
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_URL: "",
      TEST_ACCESS_JWKS_JSON: JSON.stringify({ keys: [jwk] }),
      INGEST_SECRET: "",
      ALLOWED_ORIGINS: "https://review.example.test",
      CF_ACCESS_TEAM_DOMAIN: "review-http-test.cloudflareaccess.com",
      CF_ACCESS_AUDIENCE: "review-http-test-audience",
      REVIEWER_EMAILS: "reviewer@example.test",
      REVIEWER_SCHEMA_VERSION: "007",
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

    const missingIdentity = await fetch(`${baseUrl}/api/admin/review-queue`);
    assert.equal(missingIdentity.status, 401, "missing Access assertion must be rejected before database access");
    assert.deepEqual(await missingIdentity.json(), { error: "review authentication unavailable or unauthorized" });

    const wrongAudience = await fetch(`${baseUrl}/api/admin/review-queue`, {
      headers: { "cf-access-jwt-assertion": makeAccessToken("wrong-audience") },
    });
    assert.equal(wrongAudience.status, 401, "a correctly signed JWT with the wrong audience must be rejected");

    const validIdentity = await fetch(`${baseUrl}/api/admin/review-queue`, {
      headers: { "cf-access-jwt-assertion": validToken },
    });
    assert.equal(validIdentity.status, 500, `valid signed identity must pass auth and reach the intentionally unconfigured database boundary; server output: ${output}`);
    assert.deepEqual(await validIdentity.json(), { error: "internal error" });

    const hostileOrigin = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: {
        "cf-access-jwt-assertion": validToken,
        "content-type": "application/json",
        origin: "https://evil.example.test",
      },
      body: JSON.stringify({ status: "approved", reason: "Verified by integration test reviewer" }),
    });
    assert.equal(hostileOrigin.status, 403, "mutation from a non-allowlisted origin must be rejected");

    const validMutation = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: {
        "cf-access-jwt-assertion": validToken,
        "content-type": "application/json",
        origin: "https://review.example.test",
      },
      body: JSON.stringify({ status: "approved", reason: "Verified by integration test reviewer" }),
    });
    assert.equal(validMutation.status, 500, "signed identity and allowlisted same-origin JSON must pass auth and reach the database boundary");
    assert.deepEqual(await validMutation.json(), { error: "internal error" });

    console.log("PASS - HTTP reviewer routes validate signed RS256 Access JWTs, audience, allowlisted origin and JSON mutation requirements");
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
