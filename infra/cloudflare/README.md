# Cloudflare API gateway — staging design

**Status: code/configuration prepared; not deployed.** No DNS, Worker route, WAF rule,
Render environment variable, secret, Access application, or origin firewall has been changed.

## Request path

Browser → Cloudflare Access → Cloudflare edge rate-limit rule → Worker gateway
→ Render API origin. The Worker overwrites `X-Origin-Verify`; the API rejects every
non-health request without the shared secret. The application still independently
validates Cloudflare Access JWTs for reviewer and Grok endpoints.

## Origin gate rollout (must be staged in this order)

1. Generate a random secret of at least 32 bytes (64 hex characters).
2. Set `ORIGIN_GATE_ENABLED=true` and `ORIGIN_GATE_SECRET` on the API origin.
   Do not enable this until the Worker is ready, otherwise all non-health traffic fails.
3. Set the same value as Worker secret `ORIGIN_SHARED_SECRET`; set `API_ORIGIN` to
   the HTTPS Render API origin.
4. Configure the Worker route for the dedicated API hostname.
5. Test normal browser/API traffic through Cloudflare.
6. Test the Render origin directly without the header: it must return 403. Test with
   an incorrect header: it must also return 403. Confirm `/health` remains available
   only for the hosting health probe.
7. Only then keep the origin gate enabled. Rotate the secret by updating Worker and
   origin in a coordinated maintenance window.

The Worker removes any client-supplied `x-origin-verify` before setting its own value.
The origin secret is never returned to the browser. Do not put it in Vite variables,
Git, screenshots, logs or issue comments.

## Shared edge rate limiting

Configure a Cloudflare WAF rate-limiting rule on the zone for:
- Expression: `http.request.method eq "POST" and http.request.uri.path eq "/api/analysis/election-brief"`
- Characteristics: source IP (`ip.src`)
- Threshold: 3 requests per 600 seconds
- Action: block for 600 seconds
- Scope: only the Grok analysis endpoint; do not rate-limit public read-only map traffic.

This edge rule applies before the Worker/origin and therefore covers all API instances
behind the hostname. Keep the existing process-local application limiter as defence in
depth. Edge limits are IP-based and can affect multiple reviewers behind shared NAT;
monitor 429s and tune only after observing staging traffic. Do not trust arbitrary
`X-Forwarded-For` supplied by clients.

## Security boundary

- Cloudflare Access must protect the staging API hostname and the Grok endpoint.
- App-level JWT validation remains mandatory; the Worker is not a replacement for it.
- Origin shared secret blocks direct Render-origin bypass even if the Render hostname
  is discovered. It is defence in depth, not a substitute for private networking.
- The Render health probe is exempted from the origin gate. Do not expose diagnostic
  details from `/health`.
- CORS is not authentication.
- Public deployment still requires separate end-user auth/abuse review.

## Acceptance matrix

| Test | Expected |
|---|---|
| Request through Worker with valid Access identity | reaches application auth |
| Direct Render request without origin header | 403 |
| Direct Render request with wrong header | 403 |
| Client sends forged header to Worker | Worker overwrites it; request succeeds only with Worker secret |
| Worker missing/short secret or non-HTTPS origin | 503 |
| Origin gate enabled but origin secret absent | non-health request 503 |
| `/health` hosting probe | 200 |
| Grok request without Access assertion | 401/503 before body parsing, DB or xAI |
| Grok request over edge threshold | 429 at Cloudflare before origin |
| Multiple API instances | shared edge policy applies independently of process-local counters |

The automated unit tests cover origin-gate allow/deny and configuration failures. A real
Cloudflare WAF rule, Worker route, Access tenant and direct-origin network test remain
deployment acceptance items; none is claimed as completed.
