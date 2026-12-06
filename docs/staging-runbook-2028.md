# U.S. Election Center 2028 — controlled staging runbook

**Status:** preparation only; no staging service, DNS, Cloudflare Access application, secrets, or database have been provisioned by this runbook.  
**Working branch:** `improve/polling-map-quality`  
**Release boundary:** staging activation, secret entry, DNS changes, external access, and any deployment require explicit user approval.

## 1. Staging objective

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

Do not copy production secrets, tokens, cookies, or database dumps into staging.

## 3. Cloudflare Access policy checklist

Before enabling access:
1. Create a distinct Access application for the staging reviewer host/path.
2. Default-deny all identities.
3. Allow only the owner-approved reviewer email identities or an owner-controlled identity group.
4. Require the intended identity provider and MFA where available.
5. Ensure the application issues the expected audience tag and team issuer.
6. Protect the reviewer UI and every private reviewer API route; UI hiding is not authorization.
7. Protect `POST /api/analysis/election-brief` at the Cloudflare Access edge in staging as well. This endpoint can trigger billable xAI requests and currently does not perform application-level Access JWT validation; do not assume its CORS allowlist authenticates callers.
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
- Direct request to the API host bypassing the frontend: still requires valid Access identity for reviewer routes and the Grok analysis route.
- `POST /api/analysis/election-brief` without a valid staging Access session must be denied at the Cloudflare edge before reaching the application or incurring an xAI request.
- Direct origin IP/host bypassing Cloudflare: network-level restriction must block it. The reviewer routes additionally validate JWTs in the application; the Grok analysis route currently relies on the staging edge policy, so origin lockdown is mandatory.
- Unauthenticated reviewer queue and decision requests must not initialize a database pool.
- Rate-limit responses must be observed and logged without leaking tokens or claims. Add a shared edge/API-gateway limit for Grok requests; the current process-local limiter is not sufficient across multiple instances.

Do not assume CORS or a hidden UI is an access-control boundary.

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
- [ ] Direct-origin access is blocked or independently authenticated.
- [ ] Secrets and least-privilege database roles are prepared.
- [ ] Backup and rollback plan is rehearsed.
- [ ] Reviewer acceptance walkthrough passes.
- [ ] Owner explicitly approves deployment and external access.

## 9. Current known limitations

- The HTTP integration suite starts the actual API server in two modes: unconfigured reviewer authentication fails closed before database initialization; configured authentication is exercised with a test-signed RS256 token and an isolated local HTTPS JWKS server. In CI, it creates a random disposable PostgreSQL schema, applies migrations 004/006/007/008, seeds a clearly synthetic pending poll, reads it through the authenticated private queue, approves it through the HTTP route, and verifies the poll status plus verified reviewer subject/email/reason in the audit row. It also checks missing-token rejection (401), payload validation (400) and mutation Origin rejection (403). This is automated integration evidence, not a live Cloudflare Access tenant or browser-to-API staging acceptance test.
- Reviewer auth adapter tests cover injected valid/invalid identity, origin, content type and verifier failure.
- The Grok analysis endpoint has no application-level Access authentication; CORS is not authentication. In staging it must be covered by the Cloudflare Access edge policy, and direct-origin bypass must be blocked. Production exposure requires a separately reviewed authentication/abuse-control design.
- Rate limits are process-local and are not distributed-safe; enforce edge/shared-store limits before public exposure.
- No staging deployment, Access application, DNS change, live migration or secret configuration has been performed by this document.
