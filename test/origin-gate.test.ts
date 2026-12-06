import assert from "node:assert/strict";
import { checkTrustedOrigin } from "../api/origin-gate";

const secret = "a".repeat(64);
const check = (overrides: Partial<Parameters<typeof checkTrustedOrigin>[0]> = {}) =>
  checkTrustedOrigin({ enabled: true, configuredSecret: secret, suppliedSecret: secret, pathname: "/api/analysis/election-brief", ...overrides });

assert.deepEqual(check(), { allowed: true });
assert.deepEqual(check({ suppliedSecret: undefined }), {
  allowed: false, status: 403, error: "request must pass through the trusted edge",
});
assert.deepEqual(check({ suppliedSecret: "wrong" }), {
  allowed: false, status: 403, error: "request must pass through the trusted edge",
});
assert.deepEqual(check({ configuredSecret: undefined }), {
  allowed: false, status: 503, error: "trusted edge origin gate is not configured",
});
assert.deepEqual(check({ configuredSecret: "too-short" }), {
  allowed: false, status: 503, error: "trusted edge origin gate is not configured",
});
assert.deepEqual(check({ enabled: false, configuredSecret: undefined, suppliedSecret: undefined }), { allowed: true });
assert.deepEqual(check({ pathname: "/health", configuredSecret: undefined, suppliedSecret: undefined }), { allowed: true });
console.log("origin gate tests passed");
