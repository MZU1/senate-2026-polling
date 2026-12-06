import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "crypto";
import { createCloudflareAccessVerifier } from "../api/cloudflare-access";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig" };
const now = 1_798_000_000_000;
const config = { teamDomain: "election-team.cloudflareaccess.com", audience: "reviewer-app-aud", allowedEmails: ["reviewer@example.com"] };
let fetchCount = 0;
const verifier = createCloudflareAccessVerifier(config, {
  now: () => now,
  fetchJwks: async url => {
    fetchCount++;
    assert.equal(url, "https://election-team.cloudflareaccess.com/cdn-cgi/access/certs");
    return { keys: [jwk] };
  },
});

function token(payload: Record<string, unknown>, alg = "RS256", key = privateKey): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg, typ: "JWT", kid: "test-key" });
  const body = encode(payload);
  const input = `${header}.${body}`;
  return `${input}.${sign("RSA-SHA256", Buffer.from(input), key).toString("base64url")}`;
}
const base = {
  iss: "https://election-team.cloudflareaccess.com",
  aud: ["other-audience", "reviewer-app-aud"],
  sub: "auth0|reviewer-123",
  email: "reviewer@example.com",
  iat: Math.floor(now / 1000) - 30,
  exp: Math.floor(now / 1000) + 300,
  nbf: Math.floor(now / 1000) - 30,
};

async function main() {
  const valid = await verifier(token(base));
  assert.deepEqual(valid, { subject: "auth0|reviewer-123", email: "reviewer@example.com", issuer: base.iss });
  assert.equal(fetchCount, 1, "JWKS should be fetched once and cached");

  assert.equal(await verifier(token({ ...base, iss: "https://attacker.example" })), null, "wrong issuer rejected");
  assert.equal(await verifier(token({ ...base, aud: "wrong-audience" })), null, "wrong audience rejected");
  assert.equal(await verifier(token({ ...base, email: "other@example.com" })), null, "non-allowlisted reviewer rejected");
  assert.equal(await verifier(token({ ...base, exp: Math.floor(now / 1000) - 1 })), null, "expired token rejected");
  assert.equal(await verifier(token({ ...base, iat: Math.floor(now / 1000) + 61 })), null, "future-issued token rejected");
  assert.equal(await verifier(token({ ...base, nbf: Math.floor(now / 1000) + 1 })), null, "not-yet-valid token rejected");
  assert.equal(await verifier(token({ ...base, nbf: "tomorrow" })), null, "malformed not-before claim rejected");
  assert.equal((await verifier(token({ ...base, email: " REVIEWER@example.com " })))?.email, "REVIEWER@example.com", "allowlist matching trims and normalizes email");
  assert.equal(await verifier(token(base, "HS256")), null, "non-RS256 algorithm rejected");
  assert.equal(await verifier("not-a-jwt"), null, "malformed token rejected");

  const other = generateKeyPairSync("rsa", { modulusLength: 2048 });
  assert.equal(await verifier(token(base, "RS256", other.privateKey)), null, "invalid signature rejected");
  assert.equal(fetchCount, 1, "cached signing key reused");
  const unavailable = createCloudflareAccessVerifier({ ...config, allowedEmails: [] }, { now: () => now });
  assert.equal(await unavailable(token(base)), null, "empty allowlist fails closed");
  console.log("PASS - Cloudflare Access JWT verification and fail-closed cases");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
