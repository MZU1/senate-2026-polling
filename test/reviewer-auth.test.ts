import assert from "node:assert/strict";
import { createServer } from "http";
import { createConfiguredReviewerAuthenticator, reviewerAuthFailureStatus } from "../api/reviewer-auth";

const auth = createConfiguredReviewerAuthenticator({
  teamDomain: "team.cloudflareaccess.com", audience: "aud", allowedEmails: ["reviewer@example.com"],
  allowedOrigins: ["https://review.example.com"], schemaReady: true,
});
const server = createServer();
const req = (headers: Record<string, string>) => Object.assign(server, { headers }) as any;

async function main() {
  assert.equal(auth.configured, true);
  const validAuth = createConfiguredReviewerAuthenticator({
    teamDomain: "team.cloudflareaccess.com", audience: "aud", allowedEmails: ["reviewer@example.com"],
    allowedOrigins: ["https://review.example.com"], schemaReady: true,
  }, { verifyAccessToken: async token => token === "valid-access-token"
    ? { subject: "reviewer-subject-1", email: "reviewer@example.com", issuer: "https://team.cloudflareaccess.com" }
    : null });
  assert.deepEqual(await validAuth.authenticate(req({ "cf-access-jwt-assertion": "valid-access-token" }), false), {
    subject: "reviewer-subject-1", email: "reviewer@example.com", issuer: "https://team.cloudflareaccess.com",
  }, "verified identity passes the auth adapter");
  assert.deepEqual(await validAuth.authenticate(req({
    "cf-access-jwt-assertion": "valid-access-token", origin: "https://review.example.com", "content-type": "application/json; charset=utf-8",
  }), true), {
    subject: "reviewer-subject-1", email: "reviewer@example.com", issuer: "https://team.cloudflareaccess.com",
  }, "allowlisted same-origin JSON mutation passes the auth adapter");
  assert.equal(await auth.authenticate(req({}), false), null, "missing Access assertion rejected");
  assert.equal(await auth.authenticate(req({ "cf-access-jwt-assertion": "bad.jwt.token" }), false), null, "invalid assertion rejected");
  const verifierFailure = createConfiguredReviewerAuthenticator({
    teamDomain: "team.cloudflareaccess.com", audience: "aud", allowedEmails: ["reviewer@example.com"],
    allowedOrigins: ["https://review.example.com"], schemaReady: true,
  }, { verifyAccessToken: async () => { throw new Error("JWKS temporarily unavailable"); } });
  assert.equal(await verifierFailure.authenticate(req({ "cf-access-jwt-assertion": "valid-looking-token" }), false), null,
    "verification infrastructure errors fail closed instead of escaping as server errors");
  assert.equal(await auth.authenticate(req({ "cf-access-jwt-assertion": "bad.jwt.token", origin: "https://evil.example", "content-type": "application/json" }), true), null, "unexpected origin rejected");
  assert.equal(await auth.authenticate(req({ "cf-access-jwt-assertion": "bad.jwt.token", origin: "https://review.example.com", "content-type": "text/plain" }), true), null, "non-JSON mutation rejected");
  assert.equal(reviewerAuthFailureStatus(false, req({}), false, []), 503);
  assert.equal(reviewerAuthFailureStatus(true, req({ origin: "https://evil.example", "content-type": "application/json" }), true, ["https://review.example.com"]), 403);
  assert.equal(reviewerAuthFailureStatus(true, req({}), false, []), 401);
  const disabled = createConfiguredReviewerAuthenticator({
    teamDomain: "", audience: "", allowedEmails: [], allowedOrigins: [], schemaReady: false,
  });
  assert.equal(disabled.configured, false, "missing config and migration gate fail closed");
  assert.equal(await disabled.authenticate(req({}), false), null);
  const insecureOrigin = createConfiguredReviewerAuthenticator({
    teamDomain: "team.cloudflareaccess.com", audience: "aud", allowedEmails: ["reviewer@example.com"],
    allowedOrigins: ["http://review.example.com"], schemaReady: true,
  });
  assert.equal(insecureOrigin.configured, false, "insecure HTTP reviewer origins fail closed");
  const pathOrigin = createConfiguredReviewerAuthenticator({
    teamDomain: "team.cloudflareaccess.com", audience: "aud", allowedEmails: ["reviewer@example.com"],
    allowedOrigins: ["https://review.example.com/path"], schemaReady: true,
  });
  assert.equal(pathOrigin.configured, false, "origin allowlist entries cannot contain paths");
  console.log("Reviewer auth adapter tests passed");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
