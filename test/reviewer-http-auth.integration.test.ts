import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes, sign } from "node:crypto";
import https from "node:https";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { Pool } from "pg";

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
    env: { ...process.env, ...env, PORT: String(port), DATABASE_URL: env.DATABASE_URL ?? "", INGEST_SECRET: "", XAI_API_KEY: env.XAI_API_KEY ?? "" },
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
  // Exercise the real HTTP middleware with the trusted-origin gate enabled.
  const originSecret = randomBytes(32).toString("hex");
  let originOutput = "";
  const originChild = startServer({
    ALLOWED_ORIGINS: "",
    CF_ACCESS_TEAM_DOMAIN: "",
    CF_ACCESS_AUDIENCE: "",
    REVIEWER_EMAILS: "",
    REVIEWER_SCHEMA_VERSION: "",
    XAI_API_KEY: "",
    ORIGIN_GATE_ENABLED: "true",
    ORIGIN_GATE_SECRET: originSecret,
  });
  originChild.stdout?.on("data", chunk => { originOutput += chunk.toString(); });
  originChild.stderr?.on("data", chunk => { originOutput += chunk.toString(); });
  try {
    await waitForServer(originChild, () => originOutput);
    const health = await fetch(`${baseUrl}/health`);
    assert.equal(health.status, 200, "hosting health probe must remain available with origin gate enabled");

    const direct = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "not-json",
    });
    assert.equal(direct.status, 403, "direct-origin Grok request without Worker secret must be rejected before auth/body parsing");

    const forged = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-origin-verify": "attacker-controlled" },
      body: "not-json",
    });
    assert.equal(forged.status, 403, "incorrect origin secret must be rejected");

    const proxied = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-origin-verify": originSecret },
      body: "not-json",
    });
    assert.equal(proxied.status, 503,
      "correct Worker secret must pass origin gate and continue to the independently enforced application Access gate");
    assert.deepEqual(await proxied.json(), {
      error: "Grok analysis authentication unavailable or unauthorized",
    });
    console.log("PASS - live HTTP middleware rejects direct/forged origin requests and allows only the configured edge secret");
  } finally {
    await stopServer(originChild);
  }

  let output = "";
  const child = startServer({
    ALLOWED_ORIGINS: "",
    CF_ACCESS_TEAM_DOMAIN: "",
    CF_ACCESS_AUDIENCE: "",
    REVIEWER_EMAILS: "",
    REVIEWER_SCHEMA_VERSION: "",
    XAI_API_KEY: "",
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

    const unauthenticatedGrok = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://review.example.test" },
      body: JSON.stringify({ question: "Summarize the synthetic evidence", raceId: "senate_2028", geographicId: "AZ" }),
    });
    assert.equal(unauthenticatedGrok.status, 503,
      "Grok analysis must fail closed when application-level Access configuration is absent");
    assert.deepEqual(await unauthenticatedGrok.json(), {
      error: "Grok analysis authentication unavailable or unauthorized",
    });
    console.log("PASS - unconfigured reviewer and Grok HTTP routes fail closed before database initialization");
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

  const testDatabaseUrl = process.env.TEST_DATABASE_URL;
  let databasePool: Pool | null = null;
  let adminPool: Pool | null = null;
  let scopedDatabaseUrl: string | undefined;
  let schema: string | undefined;
  if (testDatabaseUrl) {
    schema = `review_http_${randomBytes(6).toString("hex")}`;
    adminPool = new Pool({ connectionString: testDatabaseUrl, max: 2 });
    const schemaAdmin = await adminPool.connect();
    try { await schemaAdmin.query(`CREATE SCHEMA ${schema}`); }
    finally { schemaAdmin.release(); }
    const scopedUrl = new URL(testDatabaseUrl);
    scopedUrl.searchParams.set("options", `-c search_path=${schema}`);
    scopedDatabaseUrl = scopedUrl.toString();
    databasePool = new Pool({ connectionString: scopedDatabaseUrl, max: 2 });
    await databasePool.query(`
      CREATE TABLE polls (
        poll_id TEXT PRIMARY KEY, pollster_id TEXT NOT NULL, sponsor TEXT,
        source_url TEXT NOT NULL, race_id TEXT NOT NULL, geographic_id TEXT NOT NULL,
        field_start DATE, field_end DATE, published_at TIMESTAMPTZ,
        sample_size INTEGER, population TEXT, margin_of_error NUMERIC,
        methodology_note TEXT, undecided_share NUMERIC, other_share NUMERIC,
        raw_excerpt TEXT, ingested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        ingestion_method TEXT, sample_method TEXT, sample_frame TEXT,
        human_response_count INTEGER, ai_used BOOLEAN, ai_tasks TEXT, ai_oversight TEXT,
        weighting_note TEXT, data_quality_note TEXT, limitations_note TEXT,
        provider_id TEXT, provider_record_id TEXT, provider_source_url TEXT,
        original_source_url TEXT, source_license TEXT, source_grade TEXT,
        source_type TEXT, retrieved_at TIMESTAMPTZ, raw_payload_sha256 TEXT,
        parser_version TEXT, review_status TEXT NOT NULL DEFAULT 'pending',
        supersedes_poll_id TEXT,
        rights_evidence_url TEXT, rights_scope TEXT[] NOT NULL DEFAULT '{}', permission_granted_at TIMESTAMPTZ
      );
      CREATE TABLE races (race_id TEXT NOT NULL, geographic_id TEXT NOT NULL, chamber TEXT NOT NULL,
        PRIMARY KEY (race_id, geographic_id));
      CREATE TABLE pollsters (id TEXT PRIMARY KEY, name TEXT NOT NULL);
      CREATE TABLE poll_candidates (poll_id TEXT NOT NULL REFERENCES polls(poll_id),
        candidate_name TEXT NOT NULL, party TEXT NOT NULL, share NUMERIC NOT NULL);
    `);
    for (const migration of [
      "db/migrations/004_poll_review_audit.sql",
      "db/migrations/006_grok_claim_review.sql",
      "db/migrations/007_verified_reviewer_identity.sql",
      "db/migrations/008_source_rights_scope.sql",
    ]) {
      await databasePool.query(readFileSync(migration, "utf8"));
    }
    await databasePool.query("INSERT INTO races (race_id, geographic_id, chamber) VALUES ('senate_2028_AZ','AZ','senate')");
    await databasePool.query("INSERT INTO pollsters (id, name) VALUES ('synthetic_pollster','Synthetic Test Pollster')");
    await databasePool.query(`
      INSERT INTO polls
        (poll_id,pollster_id,source_url,race_id,geographic_id,field_start,field_end,
         published_at,sample_size,population,margin_of_error,methodology_note,
         ingestion_method,sample_method,source_license,source_grade,source_type,review_status,
         rights_evidence_url,rights_scope,permission_granted_at)
      VALUES
        ('poll_http_fixture','synthetic_pollster','https://source.example/poll',
         'senate_2028_AZ','AZ','2028-01-02','2028-01-04','2028-01-05T12:00:00Z',
         800,'likely_voters',3.5,'Synthetic HTTP reviewer integration fixture',
         'manual','live_telephone','permission','A','direct_pollster_release','pending',
         'https://source.example/permission-record',ARRAY['internal_storage'],now())
    `);
    await databasePool.query(`
      INSERT INTO poll_candidates (poll_id,candidate_name,party,share) VALUES
        ('poll_http_fixture','Fictional Democratic Candidate','D',48),
        ('poll_http_fixture','Fictional Republican Candidate','R',46)
    `);
  }

  output = "";
  const authenticatedChild = startServer({
    ALLOWED_ORIGINS: "https://review.example.test",
    CF_ACCESS_TEAM_DOMAIN: teamDomain,
    CF_ACCESS_AUDIENCE: audience,
    REVIEWER_EMAILS: "reviewer@example.test",
    REVIEWER_SCHEMA_VERSION: "008",
    NODE_EXTRA_CA_CERTS: certPath,
    ...(scopedDatabaseUrl ? { DATABASE_URL: scopedDatabaseUrl } : {}),
  });
  authenticatedChild.stdout?.on("data", chunk => { output += chunk.toString(); });
  authenticatedChild.stderr?.on("data", chunk => { output += chunk.toString(); });

  try {
    await waitForServer(authenticatedChild, () => output);
    const noToken = await fetch(`${baseUrl}/api/admin/polls/poll_http_fixture/review`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://review.example.test" },
      body: JSON.stringify({ status: "approved", reason: "A valid reason for this review" }),
    });
    assert.equal(noToken.status, 401, "configured reviewer route must reject a missing Access assertion");

    const unauthenticatedGrok = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://review.example.test" },
      body: "not-json",
    });
    assert.equal(unauthenticatedGrok.status, 401,
      "configured Grok endpoint must reject a missing Access assertion before attempting to parse the body");

    const validToken = makeToken(issuer);
    if (databasePool) {
      const queue = await fetch(`${baseUrl}/api/admin/review-queue`, {
        headers: { "cf-access-jwt-assertion": validToken },
      });
      assert.equal(queue.status, 200, `valid Access identity should read the private queue; child output: ${output}`);
      const queueBody = await queue.json() as { reviewer: { email: string }; pending: Array<{ pollId: string }> };
      assert.equal(queueBody.reviewer.email, "reviewer@example.test");
      assert.deepEqual(queueBody.pending.map(row => row.pollId), ["poll_http_fixture"]);
    }
    const authenticated = await fetch(`${baseUrl}/api/admin/polls/poll_http_fixture/review`, {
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

    const wrongOrigin = await fetch(`${baseUrl}/api/admin/polls/poll_http_fixture/review`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://attacker.example",
        "cf-access-jwt-assertion": validToken,
      },
      body: JSON.stringify({ status: "approved", reason: "A valid reason for this review" }),
    });
    assert.equal(wrongOrigin.status, 403, "valid JWT must not bypass the mutation origin allowlist");

    const grokWrongOrigin = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://attacker.example",
        "cf-access-jwt-assertion": validToken,
      },
      body: JSON.stringify({ question: "Summarize the synthetic evidence", raceId: "senate_2028", geographicId: "AZ" }),
    });
    assert.equal(grokWrongOrigin.status, 403,
      "valid Access JWT must not bypass the Grok endpoint mutation Origin allowlist");

    const authenticatedGrokWithoutProviderKey = await fetch(`${baseUrl}/api/analysis/election-brief`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://review.example.test",
        "cf-access-jwt-assertion": validToken,
      },
      body: JSON.stringify({ question: "Summarize the synthetic evidence", raceId: "senate_2028", geographicId: "AZ" }),
    });
    assert.equal(authenticatedGrokWithoutProviderKey.status, 503,
      "valid Access identity reaches the route, which safely reports that no xAI key is configured");
    assert.deepEqual(await authenticatedGrokWithoutProviderKey.json(), {
      error: "Grok analysis is not configured",
    });

    if (databasePool && scopedDatabaseUrl) {
      const approved = await fetch(`${baseUrl}/api/admin/polls/poll_http_fixture/review`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://review.example.test",
          "cf-access-jwt-assertion": validToken,
        },
        body: JSON.stringify({ status: "approved", reason: "Verified synthetic source, methodology and rights for HTTP test." }),
      });
      assert.equal(approved.status, 200, `valid reviewer should complete a DB-backed decision; child output: ${output}`);
      assert.deepEqual(await approved.json(), {
        pollId: "poll_http_fixture", status: "approved", reviewedBy: "reviewer@example.test",
      });
      const stored = await databasePool.query(
        `SELECT p.review_status, e.reviewer_subject, e.reviewer_email, e.reason
         FROM polls p JOIN poll_review_events e USING (poll_id) WHERE p.poll_id='poll_http_fixture'`
      );
      assert.equal(stored.rows[0].review_status, "approved");
      assert.equal(stored.rows[0].reviewer_subject, "test-reviewer-subject");
      assert.equal(stored.rows[0].reviewer_email, "reviewer@example.test");
      assert.equal(stored.rows[0].reason, "Verified synthetic source, methodology and rights for HTTP test.");
      console.log("PASS - authenticated reviewer HTTP decision persists poll status and verified reviewer audit identity in isolated PostgreSQL");
    }
    console.log("PASS - authenticated HTTP reviewer mutation validates a signed Cloudflare Access JWT, then enforces payload and Origin policy");
  } finally {
    await stopServer(authenticatedChild);
    await new Promise<void>(resolveClose => jwksServer.close(() => resolveClose()));
    if (databasePool) await databasePool.end();
    if (adminPool && schema) {
      await adminPool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      await adminPool.end();
    }
    rmSync(tlsDir, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
