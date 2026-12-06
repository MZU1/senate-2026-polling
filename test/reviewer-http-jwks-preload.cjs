// Test-only JWKS stub. It intercepts only the Cloudflare Access cert URL in the
// spawned integration-test process; production code and network settings are untouched.
const originalFetch = global.fetch;
global.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : String(input);
  const expected = `https://${process.env.CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`;
  if (url === expected && process.env.REVIEWER_TEST_JWKS) {
    process.stderr.write("[reviewer-http-test] served test JWKS for " + url + "\\n");
    return {
      ok: true,
      status: 200,
      json: async () => JSON.parse(process.env.REVIEWER_TEST_JWKS),
    };
  }
  if (url.includes("/cdn-cgi/access/certs")) process.stderr.write("[reviewer-http-test] JWKS mismatch: " + url + " expected " + expected + " env=" + Boolean(process.env.REVIEWER_TEST_JWKS) + "\\n");
  return originalFetch(input, init);
};
