import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import https from "node:https";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";

const port = 20_000 + (process.pid % 25_000);
const baseUrl = `http://127.0.0.1:${port}`;
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "http-test-key", alg: "RS256", use: "sig" };
const audience = "reviewer-http-test-audience";

function makeToken(issuer: string): string {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "RS256", typ: "JWT", kid: "http-test-key" });
  const payload = encode({
    iss: issuer, aud: audience, sub: "test-reviewer-subject",
    email: "reviewer@example.test", iat: now, exp: now + 300,
  });
  const signed = `${header}.${payload}`;
  return `${signed}.${sign("RSA-SHA256", Buffer.from(signed), privateKey).toString("base64url")}`;
}

function startServer(env: NodeJS.ProcessEnv): ChildProcess {
  return spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", "api/server.ts"], {
    env: { ...process.env, ...env, PORT: String(port), DATABASE_URL: "", INGEST_SECRET: "" },
    stdio: ["ignore", "pipe", "pipe"],
  });
}

async function waitForServer(child: ChildProcess, output: () => string): Promise<void> {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (child.exitCode !== null) throw new Error(`API server exited early: ${output()}`);
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch { /* server is still starting */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`API server did not become ready: ${output()}`);
}

async function stopServer(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null) return;
  child.kill("SIGTERM");
  await new Promise<void>(resolve => {
    const killTimer = setTimeout(() => { child.kill("SIGKILL"); resolve(); }, 2_000);
    child.once("exit", () => { clearTimeout(killTimer); resolve(); });
  });
}

async function main(): Promise<void> {
  let output = "";
  const child = startServer({
    ALLOWED_ORIGINS: "",
    CF_ACCESS_TEAM_DOMAIN: "",
    CF_ACCESS_AUDIENCE: "",
    REVIEWER_EMAILS: "",
    REVIEWER_SCHEMA_VERSION: "",
  });
  child.stdout?.on("data", chunk => { output += chunk.toString(); });
  child.stderr?.on("data", chunk => { output += chunk.toString(); });

  try {
    await waitForServer(child, () => output);
    const queue = await fetch(`${baseUrl}/api/admin/review-queue`);
    assert.equal(queue.status, 503, "unconfigured reviewer auth must fail closed before database access");
    assert.deepEqual(await queue.json(), { error: "review authentication unavailable or unauthorized" });

    const decision = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://review.example.test" },
      body: JSON.stringify({ status: "approved", reason: "Verified by integration test reviewer" }),
    });
    assert.equal(decision.status, 503, "review mutation must fail closed when Access and schema config are absent");
    assert.deepEqual(await decision.json(), { error: "review authentication unavailable or unauthorized" });
    console.log("PASS - unconfigured reviewer HTTP routes fail closed before database initialization");
  } finally {
    await stopServer(child);
  }

  const tlsDir = mkdtempSync(join(tmpdir(), "reviewer-jwks-"));
  const certPath = join(tlsDir, "cert.pem");
  const keyPath = join(tlsDir, "key.pem");
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", keyPath, "-out", certPath, "-days", "1", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost"], { stdio: "ignore" });
  const tlsCert = readFileSync(certPath);
  const tlsKey = readFileSync(keyPath);
  const jwksServer = https.createServer({ key: tlsKey, cert: tlsCert }, (req, res) => {
    if (req.url !== "/cdn-cgi/access/certs") {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ keys: [jwk] }));
  });
  await new Promise<void>(resolveListen => jwksServer.listen(0, resolveListen));
  const address = jwksServer.address();
  if (!address || typeof address === "string") throw new Error("test JWKS server did not bind to a TCP port");
  const teamDomain = `localhost:${address.port}`;
  const issuer = `https://${teamDomain}`;

  output = "";
  const authenticatedChild = startServer({
    ALLOWED_ORIGINS: "https://review.example.test",
    CF_ACCESS_TEAM_DOMAIN: teamDomain,
    CF_ACCESS_AUDIENCE: audience,
    REVIEWER_EMAILS: "reviewer@example.test",
    REVIEWER_SCHEMA_VERSION: "007",
    NODE_EXTRA_CA_CERTS: certPath,
  });
  authenticatedChild.stdout?.on("data", chunk => { output += chunk.toString(); });
  authenticatedChild.stderr?.on("data", chunk => { output += chunk.toString(); });

  try {
    await waitForServer(authenticatedChild, () => output);
    const noToken = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://review.example.test" },
      body: JSON.stringify({ status: "approved", reason: "A valid reason for this review" }),
    });
    assert.equal(noToken.status, 401, "configured reviewer route must reject a missing Access assertion");

    const validToken = makeToken(issuer);
    const authenticated = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://review.example.test",
        "cf-access-jwt-assertion": validToken,
      },
      body: JSON.stringify({ status: "approved", reason: "short" }),
    });
    assert.equal(authenticated.status, 400, `valid signed JWT should pass HTTP auth and reach request validation before database access; got ${authenticated.status}; child output: ${output}`);
    assert.deepEqual(await authenticated.json(), { error: "A review reason between 12 and 1000 characters is required" });

    const wrongOrigin = await fetch(`${baseUrl}/api/admin/polls/poll_test/review`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://attacker.example",
        "cf-access-jwt-assertion": validToken,
      },
      body: JSON.stringify({ status: "approved", reason: "A valid reason for this review" }),
    });
    assert.equal(wrongOrigin.status, 403, "valid JWT must not bypass the mutation origin allowlist");
    console.log("PASS - authenticated HTTP reviewer mutation validates a signed Cloudflare Access JWT, then enforces payload and Origin policy");
  } finally {
    await stopServer(authenticatedChild);
    await new Promise<void>(resolveClose => jwksServer.close(() => resolveClose()));
    rmSync(tlsDir, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
