import assert from "node:assert/strict";
import { createInMemoryRateLimiter } from "../api/rate-limit";

let clock = 1_000;
const limit = createInMemoryRateLimiter({ limit: 2, windowMs: 1_000, maxKeys: 2, now: () => clock });

assert.equal(limit("client-a"), null);
assert.equal(limit("client-a"), null);
assert.equal(limit("client-a"), 1_000);
clock += 400;
assert.equal(limit("client-a"), 600);
clock += 600;
assert.equal(limit("client-a"), null, "window resets at its exact boundary");

// Distinct clients are isolated, and key cardinality remains bounded.
assert.equal(limit("client-b"), null);
assert.equal(limit("client-c"), null);
assert.equal(limit("client-c"), null);
assert.equal(limit("client-c"), 1_000);

clock += 1_000;
assert.equal(limit("client-c"), null, "expired windows are removed");

assert.throws(() => createInMemoryRateLimiter({ limit: 0, windowMs: 1_000 }), /invalid_rate_limit_options/);
console.log("API rate-limit tests passed");
