# Controlled staging acceptance fixture — U.S. Election Center 2028

**Status:** test design only; no staging service, secrets, database, external access or live records are created by this document.
**Working branch:** improve/polling-map-quality
**Data rule:** every fixture below is fictional and must be visibly labelled SYNTHETIC in the UI and screenshots. Do not mix it with the public-poll dataset.

## 1. Purpose and boundary

Prepare a repeatable acceptance walkthrough for the reviewer workflow before staging is activated. The fixture tests provenance, licence gates, reviewer identity, transaction integrity and Grok claim handling without relying on real 2028 polling.

This is not a poll, a forecast, a candidate filing record or a statement about an actual race. Do not present synthetic percentages, sample sizes, pollster names or claims as real-world information.

## 2. Synthetic fixture set

Create these records only in an isolated staging schema after the owner has explicitly approved staging activation. Until then, keep them as a test specification and test-code fixtures.

| Fixture ID | Type | Deliberate condition | Expected outcome |
|---|---|---|---|
| SYN-POLL-001 | Fictional Senate poll | Complete provenance; test-only permission; pending review | Visible in private review queue; not public |
| SYN-POLL-002 | Fictional Senate poll | Missing field dates and sample description | Reviewer can inspect; approval blocked by provenance validation |
| SYN-POLL-003 | Fictional Senate poll | Licence status unknown | Excluded from Grok evidence and public output |
| SYN-POLL-004 | Fictional Senate poll | Restricted / no redistribution permission | Excluded from Grok evidence and public output |
| SYN-POLL-005 | Fictional Senate poll | Approved but belongs to a different fictional race | Must not satisfy same-race citation eligibility |
| SYN-POLL-006 | Fictional Senate poll | Initially approved and permission-cleared, then revoked during claim-review race | Concurrent claim approval must serialize and reject stale eligibility where applicable |
| SYN-CLAIM-001 | Fictional Grok claim | Cites SYN-POLL-001 and matches the same synthetic race | Remains pending until a reviewer records a reasoned decision |
| SYN-CLAIM-002 | Fictional Grok claim | No cited poll IDs | Approval must be blocked |
| SYN-CLAIM-003 | Fictional Grok claim | Cites SYN-POLL-003 (unknown licence) | Approval must be blocked |
| SYN-CLAIM-004 | Fictional Grok claim | Cites SYN-POLL-005 (wrong race) | Approval must be blocked |

All synthetic records must use clearly fictitious names and reserved .example source domains. Never use a real pollster's logo, branding, source page, candidate name or public poll ID in a fixture.

## 3. Acceptance scenarios

### A. Authentication and access boundary
- No Access assertion: reviewer queue and mutation fail closed.
- Invalid signature, issuer, audience, expiry or non-allowlisted identity: denied.
- Valid staging Access identity: allowed only after the staging Access application and reviewer allowlist are configured.
- Mutation from an unapproved Origin or with non-JSON content: denied.
- Direct API-origin access to reviewer routes and Grok analysis must pass server-side Cloudflare Access JWT validation.
- `POST /api/analysis/election-brief` without a valid Access assertion is rejected by the application before body parsing, database access or a billable xAI request; the Cloudflare edge must independently deny unauthenticated sessions too.
- Direct origin bypass must be blocked at the network/hosting layer as defence in depth. CORS is not authentication.

### B. Poll review and publication
- SYN-POLL-001 appears only in the private pending queue.
- Reviewer rejection requires a reason and creates one append-only audit event.
- A valid approval requires complete provenance, a cleared test-only permission state and a reason.
- SYN-POLL-002 cannot be approved while required provenance is incomplete.
- SYN-POLL-003 and SYN-POLL-004 remain ineligible for public publication and Grok evidence.
- A second reviewer cannot silently replace a completed decision; stale decisions produce no second audit event.
- Public endpoints never expose pending, rejected, unknown-rights or restricted synthetic records.

### C. Grok claim review
- Grok evidence selection includes only approved, same-race, permission-cleared fixture polls.
- SYN-CLAIM-001 is queued as pending and cannot be treated as approved merely because a citation ID is present.
- SYN-CLAIM-002, SYN-CLAIM-003 and SYN-CLAIM-004 cannot be approved.
- A reviewer decision requires a reason and records verified reviewer identity.
- If a cited poll is revoked or loses licence eligibility, claim approval rechecks current state and fails closed.
- No claim approval automatically publishes the underlying Grok answer.

### D. Database integrity
- Poll status update and its audit event commit atomically.
- An audit insert failure rolls back the status update.
- Concurrent reviewers serialize; stale reviewer decisions do not create duplicate events.
- Existing audit events cannot be updated or deleted by the runtime role.
- The runtime role cannot disable append-only triggers or perform schema DDL.
- Migration/owner credentials are separate from runtime credentials.

### E. Demo and evidence integrity
- Every screen containing fixture data shows a persistent SYNTHETIC TEST DATA — NOT REAL POLLING label. In the election UI, VITE_SYNTHETIC_REVIEW_MODE=true loads bundled fictional poll records without calling the polling API and disables live Grok requests. The reviewer console separately uses the same visible label but must be backed only by the isolated staging database seeded with synthetic records; the frontend flag is not a database isolation control.
- Demo script distinguishes a live xAI response from a recorded/mock fixture. The current offline election UI synthetic mode makes no xAI request at all.
- No screenshot contains credentials, cookies, JWTs, database URLs, private reviewer email addresses or internal payloads.
- CI links are presented as automated test evidence, not proof of a live provider call, live data feed or deployed staging environment.
- The staging Cloudflare Access policy denies unauthenticated calls to the Grok analysis endpoint; a valid session reaches the application only through the protected origin.
- Shared edge/API-gateway rate limiting is active for Grok analysis; the process-local limiter is treated only as defence in depth. The prepared WAF rule is 3 POSTs per 600 seconds per source IP and Cloudflare colo; it is not a globally atomic counter across all PoPs.

## 4. Required test evidence

Before staging approval, assemble one evidence bundle containing:
1. CI run URL and exact commit SHA.
2. PostgreSQL integration test result from the same commit.
3. HTTP unauthenticated fail-closed test result.
4. JWT verifier unit-test result, with its boundary clearly stated.
5. A completed acceptance matrix with pass/fail and links to logs.
6. A screenshot checklist confirming synthetic labels and secret redaction.
7. A staging rollback/restore rehearsal record.

The current HTTP integration suite starts the actual API server in unconfigured and configured modes. A separate origin-gate unit test verifies missing/wrong secrets are denied, short/missing configuration fails closed, and `/health` remains available for the hosting probe. For Grok analysis it verifies unconfigured auth fails closed (503), missing Access assertion is rejected (401), a valid signed assertion from an unapproved Origin is rejected (403), and a valid signed assertion reaches the safe missing-xAI-key response (503). The route authenticates before body parsing, PostgreSQL access or xAI. The reviewer integration uses a test-signed RS256 Access token and isolated local HTTPS JWKS server, creates a disposable PostgreSQL schema, applies migrations 004/006/007/008, seeds a synthetic pending poll, reads it through the authenticated reviewer queue, approves it through the HTTP route, and verifies persisted status plus reviewer subject, email and reason in the audit row. Separate verifier tests cover signature/issuer/audience/expiry and allowlist cases. This is automated integration evidence, not a live Cloudflare Access tenant or browser-to-API staging acceptance test.

## 5. Go/no-go criteria

Staging may be activated only after the owner explicitly approves it and all of the following are true:
- A disposable staging database and separate frontend/API origins are prepared.
- Migrations are reviewed and applied only to that disposable database.
- A separate Cloudflare Access application, issuer, audience and minimal reviewer allowlist are verified.
- Direct-origin bypass is blocked or independently authenticated.
- Runtime database privileges are verified as least-privilege.
- The acceptance matrix passes, including two-reviewer concurrency and stale citation revocation.
- Backup and rollback are rehearsed.
- Synthetic labels are visible in every demo surface.
- No real poll data is used without documented reuse permission.

## 6. Explicitly out of scope

This fixture does not authorize or perform deployment, DNS changes, Cloudflare configuration or external access; entering or using secrets including XAI_API_KEY; applying migrations to production or any non-disposable database; live xAI calls, automated polling ingestion or public publication; or use of real pollster content without explicit reuse permission.
