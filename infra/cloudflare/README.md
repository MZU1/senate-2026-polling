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
   an incorrect header: it must also return 403. Confirm `/health` remains available to the hosting probe. Because this path is
   exempt from the origin gate, assume it is publicly reachable and keep its response
   minimal; do not expose diagnostics or environment details.
7. Only then keep the origin gate enabled. Rotate the secret by updating Worker and
   origin in a coordinated maintenance window.

The Worker removes any client-supplied `x-origin-verify` before setting its own value.
The origin secret is never returned to the browser. Do not put it in Vite variables,
Git, screenshots, logs or issue comments.

## Edge rate limit — current baseline

The prepared Cloudflare WAF rule is scoped to the dedicated API hostname and:
- `POST /api/analysis/election-brief` only
- Characteristics: `ip.src` + `cf.colo.id`
- Threshold: 3 requests per 600 seconds
- Action: block for 600 seconds
- Logging enabled

This is an edge control shared by requests reaching the protected hostname, independent
of how many API instances sit behind it. It is **not a globally atomic quota**: Cloudflare
maintains counters per data centre, and `cf.colo.id` is mandatory for API-created
rate-limit rules. Requests from one client routed through different PoPs can therefore
consume separate counters. The edge rule is useful abuse protection, but must not be
described as a strict global spending cap or an exact request ceiling. Cloudflare notes that counter updates can lag by a few seconds, allowing excess requests to reach the origin before mitigation takes effect.

The exact 600-second period requires a Cloudflare plan that supports a 10-minute
counting period (currently Business or Enterprise; Pro supports periods only up to
one minute and Free only 10 seconds). Confirm the zone's actual entitlement and rule
availability before planning/applying Terraform. Also inspect the zone's existing
`http_ratelimit` entry-point ruleset: Cloudflare allows one zone entry-point ruleset
per phase. Import/manage that existing ruleset before applying this resource; never
apply blindly.

Keep the process-local application limiter as defence in depth. It is not shared
between API instances and is not a reliable global quota. IP-based limits can affect
multiple reviewers behind shared NAT; monitor 429s and tune only after observing
staging traffic. Do not trust arbitrary `X-Forwarded-For` supplied by clients.

### If a strict global budget becomes necessary

Before public or billable use, decide whether the product needs a hard global request
or spend budget across all regions. If yes, add a dedicated Cloudflare Durable Object
(or a shared Redis-backed gateway) as the authoritative counter, keyed by a carefully
defined client/account identity, with atomic increments, expiry windows, fail-closed
behavior for billable requests, and explicit handling for trusted reviewers behind
shared NAT. Keep the WAF rule as an early edge filter, not the source of truth. Add
concurrency, failover, clock/window-boundary, abuse and cost tests before enabling it.
Do not add this complexity to staging until the intended identity, quota semantics,
and acceptable failure mode are specified.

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
