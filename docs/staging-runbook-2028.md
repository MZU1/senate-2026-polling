# U.S. Election Center 2028 — controlled staging runbook

**Status:** preparation only; no staging service, DNS, Cloudflare Access application, secrets, or database have been provisioned by this runbook.  
**Working branch:** `improve/polling-map-quality`  
**Release boundary:** staging activation, secret entry, DNS changes, external access, and any deployment require explicit user approval.

## Operator execution sheet\n\nUse the [staging preflight and acceptance execution sheet](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-preflight-execution-sheet-2028.md) as the step-by-step operator checklist. It defines ordered activation stages, expected outcomes, browser acceptance scenarios, stop conditions, rollback and the required evidence bundle. This runbook remains preparation only; it does not authorize or perform staging activation.\n\n## 1. Staging objective

Demonstrate the end-to-end election research and human-review workflow without exposing unfinished functionality to the public or changing production data.

Staging must use:
- A separate staging frontend origin and API origin.
- A dedicated disposable PostgreSQL database; never reuse production credentials or data.
- Synthetic or explicitly cleared sample polling records only.
- A separate Cloudflare Access application and audience for the reviewer surface/API.
- A small named reviewer allowlist controlled by the project owner.
- No automatic publication of Grok-generated claims or poll records.

## 2. Required environment configuration

Configure values only in the hosting provider's secret manager after the owner approves staging activation. Never commit values to Git.

| Variable | Staging requirement |
|---|---|
| `DATABASE_URL` | Dedicated staging PostgreSQL URL; least-privilege application role |
| `PORT` | Host-assigned API port |
| `INGEST_SECRET` | Unique staging-only random secret; separate from scheduler secret |
| `ALLOWED_ORIGINS` | Exact HTTPS frontend origin(s), comma-separated; no wildcard or path |
| `CF_ACCESS_TEAM_DOMAIN` | Staging Cloudflare Access team domain |
| `CF_ACCESS_AUDIENCE` | Audience tag belonging only to staging Access application |
| `REVIEWER_EMAILS` | Explicitly approved reviewer identities; minimum necessary set |
| `REVIEWER_SCHEMA_VERSION` | Set to `008` only after staging migrations 004, 006, 007 and 008 are verified |
| `XAI_API_KEY` | Optional; only if live Grok staging calls are approved; server-side secret only |
| `XAI_MODEL` | Explicitly selected supported model; never rely on a guessed default |
| `ORIGIN_GATE_ENABLED` | Set to `true` only after Worker route and matching secret are verified |
| `ORIGIN_GATE_SECRET` | Random 32+ byte secret; same value stored as Worker `ORIGIN_SHARED_SECRET`, never in frontend variables |

Do not copy production secrets, tokens, cookies, or database dumps into staging.

## 3. Cloudflare Access policy checklist

Before enabling access:
1. Create a distinct Access application for the staging reviewer host/path.
2. Default-deny all identities.
3. Allow only the owner-approved reviewer email identities or an owner-controlled identity group.
4. Require the intended identity provider and MFA where available.
5. Ensure the application issues the expected audience tag and team issuer.
6. Protect the reviewer UI and every private reviewer API route; UI hiding is not authorization.
7. Protect `POST /api/analysis/election-brief` at the Cloudflare Access edge in staging and retain the independent application-level JWT check. The API now validates the signed Access assertion, issuer, audience, expiry and reviewer email allowlist before reading the request body, opening PostgreSQL, or invoking xAI. CORS is not authentication.
8. Verify the reviewer API itself validates JWT signature, issuer, audience, expiry/not-before, and email allowlist server-side. For the Grok analysis route, the staging Access policy must be applied at the edge and direct-origin bypass must be blocked independently.
9. Keep the staging audience and allowlist separate from any future production application.
10. Do not configure public bypass rules, service-token bypasses, or broad email-domain rules.

## 4. Origin and direct-origin bypass tests

Run from an external test client after staging is explicitly activated:
- Allowed HTTPS origin + valid Access identity + JSON content type: expected to reach route authorization.
- Missing Access assertion: 401 when configuration is complete.
- Invalid, expired, wrong-issuer, wrong-audience or non-allowlisted identity: 401.
- Missing or unapproved Origin on mutation: 403.
- HTTP origin, wildcard origin, or origin containing a path: configuration rejected / mutation denied.
- Non-JSON mutation: 403.
- Direct request to the API host bypassing the frontend: reviewer routes and Grok analysis must still require a valid Access identity at the application layer.
- `POST /api/analysis/election-brief` without a valid Access assertion must be denied by the application before request-body parsing, PostgreSQL access or an xAI request; the edge policy must also deny unauthenticated sessions.
- Direct Render-origin requests without the Worker-injected secret must return 403; requests with an incorrect secret must also return 403. The Worker must overwrite client-supplied `X-Origin-Verify`. The origin gate is a shared-secret application check, not a network firewall; add provider-level private networking/IP restriction where supported. Application JWT validation remains mandatory.
- Unauthenticated reviewer queue and decision requests must not initialize a database pool.
- Cloudflare WAF rule: `POST /api/analysis/election-brief`, 3 requests per 600 seconds, characteristics `ip.src` + `cf.colo.id`, block for 600 seconds. This is a per-datacentre counter, not a globally atomic quota. Cloudflare also documents a delay of up to a few seconds before counter updates and mitigation, so excess requests may reach the origin. A strict global budget requires a Durable Object or shared Redis gateway. The 600-second period requires Cloudflare Business or Enterprise; verify actual zone entitlement before Terraform planning/apply. Keep the process-local limiter as defence in depth, not as a shared quota.

Do not assume CORS or a hidden UI is an access-control boundary.

### Worker/origin rollout sequence

1. Configure the dedicated staging API hostname and the Worker `API_ORIGIN` as a bare HTTPS origin (no path, credentials, query or fragment).
2. Generate a random secret of at least 32 bytes. Store it in the API host as `ORIGIN_GATE_SECRET` and in Cloudflare Workers as `ORIGIN_SHARED_SECRET`; do not commit it.
3. Deploy the Worker and attach its route only to the dedicated staging API hostname. Protect that hostname with the staging Cloudflare Access application.
4. Verify Worker-to-origin traffic succeeds while direct Render requests without the secret return 403. Confirm client-supplied forged `X-Origin-Verify` is overwritten.
5. Only after these checks set `ORIGIN_GATE_ENABLED=true` on the API service. Verify `/health` remains available to the hosting probe.
6. Inspect/import the existing zone `http_ratelimit` ruleset before applying the Terraform resource. Never overwrite an existing zone entry-point ruleset blindly. Review the plan and verify the plan supports a 600-second counting period.
7. Test edge throttling and Access denial from an external staging client. Keep deployment and DNS changes behind explicit owner approval.

## 5. Database migration and rollback checklist

Only in the dedicated staging database:
1. Take a staging-only backup/snapshot.
2. Confirm database identity, host, and schema before migration.
3. Apply migrations 004, 006, 007 and 008 in order using a migration role.
4. Verify tables, indexes, constraints and append-only triggers.
5. Verify the application role cannot alter/drop audit triggers or rewrite audit rows.
6. Run PostgreSQL integration tests against the staged schema.
7. Test a poll decision and its audit event in one transaction.
8. Test Grok claim approval with same-race, approved, licence-cleared cited polls with explicit `model_input` rights scope.
9. Test stale/revoked/wrong-race citation rejection and concurrent poll revocation.
10. Verify no poll or claim is automatically published.
11. Record migration versions and backup identifier.

Rollback must follow a reviewed forward-fix or restore plan. Do not drop audit tables or rewrite history as a rollback strategy. Do not run destructive rollback scripts without explicit owner approval.

## 6. Reviewer acceptance walkthrough

- Reviewer signs in through Cloudflare Access.
- Reviewer sees only pending poll records and pending Grok claims.
- Evidence snapshot, pollster, race, source URL, field dates, methodology and rights status are visible.
- Reviewer can reject with a reason.
- Reviewer can approve only if poll provenance and reuse licence gates pass.
- Grok claim approval rechecks current same-race cited poll eligibility under database locks.
- Every decision records verified reviewer subject/email and an append-only event.
- A second reviewer cannot silently overwrite a completed decision.
- Public poll endpoints expose only approved records with HTTPS rights evidence and explicit `internal_storage` + `public_display` scope. Grok claim approval separately requires `model_input` scope.
- Grok output remains explicitly unapproved until human review.

## 7. Secrets, logs and privacy

- Keep API keys, Access JWTs, cookies, database URLs and reviewer tokens out of logs, screenshots, issue comments and application materials.
- Redact request headers and sensitive query parameters.
- Do not expose reviewer emails in public endpoints.
- Restrict log access and define retention before inviting external testers.
- Use synthetic reviewer identities and synthetic poll records for screenshots unless real information is explicitly approved for disclosure.
- Rotate any staging secret suspected of exposure.

## 8. Go/no-go checklist

Staging can be activated only when:
- [ ] Phase 5 PostgreSQL and HTTP test suites pass on the same commit.
- [ ] The migration set is reviewed and tested on a disposable database.
- [ ] The exact staging frontend/API origins are known.
- [ ] Cloudflare Access policies and audience are independently checked.
- [ ] Worker route, Access policy and shared origin secret are configured; direct Render-origin requests without the Worker header return 403.
- [ ] Existing Cloudflare `http_ratelimit` ruleset is inspected/imported; Terraform plan is reviewed before applying the endpoint rate limit.
- [ ] Secrets and least-privilege database roles are prepared.
- [ ] Backup and rollback plan is rehearsed.
- [ ] Reviewer acceptance walkthrough passes.
- [ ] Owner explicitly approves deployment and external access.

## 9. Current known limitations

- The HTTP integration suite starts the actual API server in unconfigured and configured modes. It now also checks that the Grok endpoint fails closed when Access configuration is absent (503), rejects a missing token (401), rejects an unapproved Origin even with a valid token (403), and reaches the safe `XAI_API_KEY`-missing response (503) only after valid authentication. The configured path uses a test-signed RS256 token and isolated local HTTPS JWKS server. In CI, a disposable PostgreSQL schema is created for reviewer queue/decision tests. This is automated integration evidence, not a live Cloudflare Access tenant or browser-to-API staging acceptance test.
- Reviewer auth adapter tests cover injected valid/invalid identity, origin, content type and verifier failure.
- The Grok analysis endpoint now independently validates the Cloudflare Access JWT using the configured team issuer, audience, expiry/signature checks and reviewer email allowlist. Authentication occurs before body parsing, database access and xAI. The same exact HTTPS Origin and JSON mutation checks are enforced. The Cloudflare edge policy and origin lockdown remain required defence in depth. Production exposure still requires a separately reviewed public-user authentication and abuse-control design.
- The app limiter remains process-local defence in depth. The prepared Cloudflare WAF rule uses `ip.src` + `cf.colo.id`, so counters are data-centre scoped rather than one globally atomic counter; evaluate a Durable Object/Redis gateway if a strict global cap is required. The 600-second rule requires a Business or Enterprise plan.
- No staging deployment, Access application, DNS change, live migration or secret configuration has been performed. Cloudflare Worker and WAF Terraform are prepared but not deployed.
