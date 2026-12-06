import assert from "node:assert/strict";
import worker from "./worker";

async function main(): Promise<void> {
  const originalFetch = globalThis.fetch;
  let captured: Request | undefined;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    captured = input instanceof Request ? input : new Request(input);
    return new Response("upstream-ok", { status: 200, headers: { "content-type": "text/plain", server: "private-origin" } });
  }) as typeof fetch;

  try {
    const secret = "s".repeat(64);
    const request = new Request("https://api-staging.example.test/api/analysis/election-brief?x=1", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-origin-verify": "attacker-forged-value",
        "x-forwarded-host": "attacker.example",
        "connection": "keep-alive, x-private-hop",
        "x-private-hop": "must-not-reach-origin",
        "proxy-connection": "keep-alive",
      },
    });
    const response = await worker.fetch(request, {
      API_ORIGIN: "https://private-origin.example.test",
      ORIGIN_SHARED_SECRET: secret,
    });
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "upstream-ok");
    assert.ok(captured);
    assert.equal(new URL(captured.url).origin, "https://private-origin.example.test");
    assert.equal(new URL(captured.url).pathname, "/api/analysis/election-brief");
    assert.equal(new URL(captured.url).search, "?x=1");
    assert.equal(captured.headers.get("x-origin-verify"), secret, "Worker must overwrite forged client header");
    assert.equal(captured.headers.get("x-forwarded-host"), "api-staging.example.test");
    assert.equal(captured.headers.get("x-private-hop"), null, "Connection-nominated headers must be stripped");
    assert.equal(captured.headers.get("proxy-connection"), null, "proxy hop-by-hop headers must be stripped");
    assert.equal(captured.headers.get("connection"), null, "Connection must not reach the origin");
    assert.equal(captured.headers.get("server"), null, "Worker must not expose upstream server header");

    const httpOrigin = await worker.fetch(new Request("https://api-staging.example.test/health"), {
      API_ORIGIN: "http://private-origin.example.test",
      ORIGIN_SHARED_SECRET: secret,
    });
    assert.equal(httpOrigin.status, 503, "non-HTTPS origin must fail closed");

    const pathOrigin = await worker.fetch(new Request("https://api-staging.example.test/health"), {
      API_ORIGIN: "https://private-origin.example.test/untrusted-prefix",
      ORIGIN_SHARED_SECRET: secret,
    });
    assert.equal(pathOrigin.status, 503, "API_ORIGIN must be a bare origin, not a path");

    const malformedOrigin = await worker.fetch(new Request("https://api-staging.example.test/health"), {
      API_ORIGIN: "not-a-url",
      ORIGIN_SHARED_SECRET: secret,
    });
    assert.equal(malformedOrigin.status, 503, "malformed origin must fail closed");

    const missingSecret = await worker.fetch(new Request("https://api-staging.example.test/health"), {
      API_ORIGIN: "https://private-origin.example.test",
      ORIGIN_SHARED_SECRET: "",
    });
    assert.equal(missingSecret.status, 503, "missing secret must fail closed");
    console.log("Cloudflare Worker proxy tests passed");
  } finally {
    globalThis.fetch = originalFetch;
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
