# Staging preflight and acceptance execution sheet — U.S. Election Center 2028

**Status:** prepared for execution; NOT activated.  
**Working branch:** `improve/polling-map-quality`  
**Current verified documentation head:** `35774ab46abd5645a32ee0fc730f064fd582551b` — [CI #47707991250](https://github.com/MZU1/senate-2026-polling/actions/runs/47707991250) passed.  
**Change boundary:** this document does not create cloud resources, change DNS, enter secrets, apply Terraform, run migrations, call xAI, or expose a public preview. Each live activation step requires explicit owner approval.

## 1. Purpose

This is the operator's execution record for a controlled, synthetic-only staging rehearsal. It converts the existing staging runbook and acceptance fixture into a deterministic sequence with preconditions, expected outcomes, evidence to retain and stop conditions.

Staging is for demonstrating the workflow, not for launching a public polling service. The only permitted initial data is fictional fixture data or real material with written, product-specific permission for each intended use.

## 2. Environment separation — hard preconditions

Do not start provisioning until every item is confirmed and recorded:

- [ ] Dedicated staging frontend hostname and API hostname; neither is a production hostname.
- [ ] Dedicated disposable PostgreSQL database and separate migration/runtime roles.
- [ ] Database identity independently verified from host, database name and a non-sensitive environment label before any migration.
- [ ] No production database dump, production secret, production JWT, production cookie or real reviewer personal data copied into staging.
- [ ] Staging Cloudflare Access application with its own audience tag, issuer/team domain and default-deny policy.
- [ ] Small owner-approved reviewer allowlist; MFA required where the identity provider supports it.
- [ ] Dedicated staging secrets generated and stored only in the relevant secret managers.
- [ ] Cloudflare zone plan checked against the required 600-second WAF period (Business or Enterprise); no Terraform apply until the actual existing zone ruleset is inspected/imported and the plan reviewed.
- [ ] Rollback owner, maintenance window, backup destination and restore procedure agreed.
- [ ] No public indexing or public preview; staging is protected by Access.

**Stop immediately** if a hostname, database, secret, audience or identity is shared with production or cannot be positively identified.

## 3. Ordered activation sequence

Perform these only after separate explicit approval for staging activation. Do not combine approval for one stage with permission to proceed through all later stages.

### Stage A — provision isolated infrastructure

1. Create the staging database, API service and frontend deployment with access restricted by default.
2. Create separate migration and least-privilege runtime database roles.
3. Store the database URL and application secrets in the hosting provider's secret manager; never in Git, build-time frontend variables, chat, logs or screenshots.
4. Configure exact HTTPS origins and the staging Cloudflare Access team domain/audience.
5. Configure the reviewer allowlist and verify default-deny behavior before inviting reviewers.
6. Keep `XAI_API_KEY` absent initially; no billable model call is needed for infrastructure validation.
7. Keep `ORIGIN_GATE_ENABLED=false` until the Worker is deployed, its route is restricted to the staging hostname, and Worker-to-origin verification is complete.

**Evidence:** redacted service configuration summary, hostname list, database identity label, Access policy export/screenshot with identifiers redacted, and owner sign-off. Never retain secret values.

### Stage B — edge, origin and access checks

1. Inspect the existing Cloudflare zone entry-point ruleset and import/manage it before Terraform planning; do not overwrite it blindly.
2. Review a Terraform plan showing only intended staging resources and the specific Grok endpoint rate-limit rule.
3. Confirm zone entitlement supports 600 seconds. The configured `ip.src` + `cf.colo.id` counter is per-colo, not a global atomic budget; counter updates can lag. Do not describe it as a guaranteed spend ceiling.
4. Deploy the Worker only to the staging API hostname and configure its secret out of band.
5. Verify the Worker overwrites a forged client `X-Origin-Verify`, uses only the configured HTTPS origin, and rejects malformed/insecure configuration.
6. Verify direct-origin requests without the shared secret return 403; wrong secret also returns 403. Only after this passes, enable the matching origin gate in the API host.
7. Verify the hosting health probe can access minimal `/health`; do not add diagnostics or environment details to that endpoint.
8. Verify Access default-deny, unauthenticated denial, wrong audience/issuer denial, expired token denial, non-allowlisted identity denial and allowed reviewer login.
9. Verify both reviewer routes and `POST /api/analysis/election-brief` are protected at the edge and independently validate the Access JWT in the API.
10. Verify direct API-origin bypass is blocked at hosting/network layer where supported; the shared secret is an application gate, not a network firewall.
11. Test edge throttling with a small controlled request sequence; document colo behavior and the few-second enforcement delay.

**Expected outcomes:** unauthenticated or invalid identities cannot reach reviewer or Grok routes; direct origin cannot bypass Worker/Access; valid staging reviewer can reach only authorized private routes. Any deviation is a stop condition.

### Stage C — database and migration checks

1. Take a staging-only snapshot and record its opaque backup identifier.
2. Reconfirm database identity immediately before migration.
3. Apply migrations 004, 006, 007 and 008 in order using the migration role only.
4. Verify schema version, constraints, indexes, foreign keys and append-only triggers.
5. Verify runtime role cannot perform DDL, alter/drop audit triggers, update/delete audit events or change ownership.
6. Run the existing PostgreSQL integration suite against the disposable staging schema.
7. Seed only the synthetic acceptance fixture records; verify source URLs use reserved `.example` domains and all fixture names are fictional.
8. Verify no real pollster or candidate branding/data is included in the synthetic database.

**Expected outcomes:** migration history is complete; runtime privilege tests pass; the staging database contains only the approved synthetic fixture set.

### Stage D — browser acceptance matrix

Run from a clean browser profile and record each result against the exact deployed commit:

| Scenario | Expected result | Evidence |
|---|---|---|
| Unauthenticated reviewer page | Access denies | Screenshot with no personal details |
| Non-allowlisted identity | Access denies | Redacted policy/test result |
| Allowed reviewer sign-in | Reviewer console loads | Redacted screenshot |
| Queue with synthetic records | Only synthetic pending records shown | Screenshot with persistent warning |
| Reject poll without reason | Validation blocks decision | Screen capture |
| Approve incomplete-provenance poll | Approval blocked | Screen capture |
| Approve unknown/restricted-rights poll | Approval blocked | Screen capture |
| Claim with no citations | Approval blocked | Screen capture |
| Claim with wrong-race citation | Approval blocked | Screen capture |
| Claim with revoked/ineligible citation | Approval blocked after current-state recheck | Test log |
| Valid synthetic claim | Remains pending until reviewer decision with reason | Screen capture |
| Two reviewers decide same pending item | One decision succeeds; stale second decision rejected; one audit event | Redacted DB/test evidence |
| Grok endpoint without Access identity | Denied before body parsing, DB or xAI | HTTP log with secrets redacted |
| Grok endpoint with valid identity but no xAI key | Safe configuration error; no provider call | HTTP log |
| Public poll API | No pending, restricted or synthetic records leaked unless endpoint is explicitly a protected demo surface | Response assertion |
| Narrow/mobile viewport | Synthetic warning remains visible and no private data overflows | Screenshot |

Do not capture reviewer email, JWT, cookies, database URL, private rights documents or sensitive request headers.

### Stage E — optional live Grok proof (separate approval)

This stage is not required for the initial infrastructure rehearsal and is separately billable.

1. Obtain explicit owner approval to configure and use an xAI API key.
2. Store the key server-side only; never in frontend variables or Git.
3. Use only synthetic or explicitly cleared evidence.
4. Confirm `store:false`, no tools, bounded timeout, expected model ID and no automatic publication.
5. Run one minimal smoke test, then the controlled evaluation set only if the smoke test is safe.
6. Record model ID, prompt hash/version, timestamp, latency, evidence IDs, citation audit and human assessment; redact response data if it contains anything private.
7. Revoke/rotate the key if exposed and remove it from staging after the test if no longer needed.

A successful live request proves connectivity and a specific observed response only; it does not prove broad model accuracy or production readiness.

## 4. Rollback and stop conditions

Stop the rehearsal and isolate the environment if any of the following occurs:

- Production and staging resources or credentials are mixed.
- An unauthenticated or non-allowlisted user can reach a protected route.
- Direct-origin bypass succeeds.
- A private rights document, reviewer identity, secret or token appears in public output/logs/screenshots.
- Synthetic records appear in the production/public poll feed.
- A pending, rejected, restricted or wrong-race record becomes eligible for public display or Grok evidence.
- Audit history can be mutated by the runtime role.
- A database migration targets an unexpected database/schema.
- Rate-limit behavior materially differs from the documented scope or Cloudflare plan constraints.

Rollback sequence:

1. Disable the staging frontend/API route or Access application to stop external access.
2. Disable the Worker route or block the staging API hostname as appropriate.
3. Revoke/rotate any exposed staging secrets and xAI key.
4. Preserve logs and database snapshot for investigation; do not rewrite or delete audit history.
5. Restore only into the isolated staging database using the rehearsed backup procedure, or apply a reviewed forward fix.
6. Do not attempt destructive schema rollback or production restoration without separate explicit approval.
7. Record incident, affected commit, timestamps, evidence and corrective action before resuming.

## 5. Evidence bundle required for acceptance

- [ ] Exact repository commit SHA and successful CI run URL.
- [ ] Staging build identifiers for frontend, API and Worker.
- [ ] Redacted Access policy and allowlist test evidence.
- [ ] Direct-origin and forged-header test evidence.
- [ ] Terraform plan and reviewed ruleset/import state (no secret values).
- [ ] Migration version report, database identity label and backup identifier.
- [ ] Runtime least-privilege verification.
- [ ] Completed browser acceptance matrix with pass/fail and links.
- [ ] Synthetic-only database fixture audit.
- [ ] Screenshots at desktop and mobile widths showing persistent synthetic warnings.
- [ ] Optional live xAI test evidence, if separately approved.
- [ ] Rollback/restore rehearsal record.
- [ ] Owner go/no-go sign-off.

## 6. Current execution status

| Work item | Status |
|---|---|
| Application-side Access JWT validation and fail-closed HTTP integration tests | Implemented and CI-tested |
| Worker proxy and origin shared-secret gate | Implemented and unit/integration tested; not deployed |
| Cloudflare WAF Terraform rule | Prepared; not planned/applied against live zone |
| Synthetic offline election UI fixtures | Implemented; fixture integrity tested |
| Reviewer-console synthetic banner | Implemented; not a data-isolation control |
| Dedicated synthetic-only staging database | Not provisioned |
| Staging Access tenant, Worker route, DNS, secrets | Not provisioned |
| Browser-based staging acceptance | Not performed |
| Live xAI API smoke test/evaluation | Not performed |
| Screenshots/recording from accepted staging build | Not captured |

**Current decision:** staging remains NOT ACTIVATED. The project is prepared for a controlled, owner-approved activation, but no cloud or provider-side changes have been made by this execution sheet.
