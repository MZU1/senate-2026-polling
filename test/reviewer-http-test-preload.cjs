// Test-only JWKS stub for the real HTTP integration test process.
// It is loaded only by reviewer-http-auth.integration.test.ts; production code has no bypass.
const originalFetch = globalThis.fetch;
process.stderr.write("[review-http-test] JWKS preload active\\n");
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url === "https://review-http-test.cloudflareaccess.com/cdn-cgi/access/certs") {
    process.stderr.write("[review-http-test] intercepted JWKS request\\n");
    const jwks = process.env.TEST_ACCESS_JWKS_JSON;
    if (!jwks) throw new Error("test_jwks_not_configured");
    return new Response(jwks, {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }
  return originalFetch(input, init);
};
