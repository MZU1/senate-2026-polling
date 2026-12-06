// Test-only JWKS stub. It intercepts only the Cloudflare Access cert URL in the
// spawned integration-test process; production code and network settings are untouched.
const originalFetch = global.fetch;
global.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : String(input);
  const expected = `https://${process.env.CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`;
  if (url === expected && process.env.REVIEWER_TEST_JWKS) {
    return {
      ok: true,
      status: 200,
      json: async () => JSON.parse(process.env.REVIEWER_TEST_JWKS),
    };
  }
  return originalFetch(input, init);
};
