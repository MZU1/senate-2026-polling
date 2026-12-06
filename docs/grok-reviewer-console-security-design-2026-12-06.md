# Grok reviewer console — current security and staging design

**Status:** implemented on the private working branch; not deployed or enabled  
**Last reviewed:** 2026-12-06

## Current implementation

The reviewer workflow has two distinct queues:

- Poll Intake: `GET /api/admin/review-queue` and `POST /api/admin/polls/:pollId/review`
- Grok Claim Review: `GET /api/admin/grok-claim-reviews` and `POST /api/admin/grok-claim-reviews/:id/review`

A reviewer console is implemented at frontend route `/review` in `web/src/ReviewerConsole.tsx`, routed through `web/src/main.tsx`. It displays poll source/provenance and methodology details, or the stored Grok claim and evidence snapshot. Approve/Reject requires a substantive rationale. The UI refreshes after decisions and shows reviewer email only after the protected API confirms it.

The four API endpoints use a server-side Cloudflare Access authenticator. The legacy `REVIEW_SECRET` bearer credential is not accepted by these review endpoints. The API derives reviewer subject and email only from the verified Access JWT; it does not trust a browser-supplied reviewer identity.

## Authentication and request controls

- `api/cloudflare-access.ts` validates RS256 signatures using Cloudflare Access JWKS, issuer, application audience, expiry, issued-at time, optional not-before time, subject and explicit reviewer-email allowlist.
- JWKS keys are briefly cached; JWKS fetch has a five-second timeout; token size is bounded.
- Invalid, missing or incomplete configuration fails closed.
- The API creates its database pool lazily, after the health check. Protected reviewer routes authenticate before their first database access, so missing Access configuration or an unauthenticated request does not trigger a database connection.
- `api/reviewer-auth.ts` validates verified identity and requires an exact HTTPS origin (scheme + host + port only, no path) from the allowlist plus `application/json` for mutations. Insecure HTTP origins and origin strings containing paths fail closed.
- `api/server.ts` rate-limits each verified subject to 60 queue reads/minute and 20 decisions/minute with a bounded process-local limiter. This is not distributed-safe; a multi-instance deployment needs edge or shared-store rate limiting.
- Request bodies are capped at 16 KiB; queue page sizes are bounded.
- JSON responses use `Cache-Control: no-store`.
- Exact-origin CORS responses include credentials support; origins are never wildcarded.
- The frontend sends browser credentials and does not store or expose a Cloudflare JWT or API secret.
- The `/review` route sets `noindex, nofollow, noarchive`. This is search-engine hygiene, not access control.

## Audit trail and review policy

Poll and Grok claim decisions are written with the verified reviewer subject/email, decision, reason, timestamp and previous/new status. Event tables are intended to remain append-only.

- Poll decisions lock the pending poll row in a transaction and validate the poll review policy before writing the status and event.
- Grok claim decisions lock the pending claim row, validate its citation set, and on approval re-check that every cited poll is still approved, licence-cleared and belongs to the same race.
- Grok claim approval does not publish a briefing or change a poll's publication status.
- The evidence snapshot is preserved for human inspection; exact citation IDs do not prove semantic support by themselves.
- Claim extraction is heuristic and may miss factual claims or split sentences imperfectly. Human review remains mandatory; no automatic publication is enabled.

## Required server configuration

- `CF_ACCESS_TEAM_DOMAIN`: Cloudflare Access team domain
- `CF_ACCESS_AUDIENCE`: Access application's audience tag
- `REVIEWER_EMAILS`: comma-separated allowlist of individual reviewer email addresses
- `ALLOWED_ORIGINS`: exact browser origin allowlist
- `REVIEWER_SCHEMA_VERSION=007`: set only after migration 007 is applied and verified on the target database

Frontend configuration:

- `VITE_REVIEW_API_BASE`, falling back to `VITE_POLLING_API_BASE`

No Access token, private key or shared secret belongs in frontend environment variables or browser storage.

## Database migration and deployment gate

Migration `db/migrations/007_verified_reviewer_identity.sql` adds nullable reviewer subject/email columns to poll and Grok claim review audit records. Migration `006_grok_claim_review.sql` creates the Grok claim review ledger.

**Migrations 006 and 007 have not been applied to a live database by this work.** The API stays fail-closed while `REVIEWER_SCHEMA_VERSION=007` is absent or the required Access configuration is incomplete.

Before any staging activation:

1. Back up the staging database and verify a rollback path.
2. Apply migrations 006 and 007 to the isolated staging database only; verify columns, constraints and event tables.
3. Configure a Cloudflare Access application for the reviewer hostname/path and allow only named reviewer identities or an approved identity group.
4. Protect both the frontend `/review` route and every `/api/admin/*` endpoint at the edge.
5. Verify the origin cannot be reached directly to bypass Access.
6. Set the server environment variables above and the exact `ALLOWED_ORIGINS`; only then set `REVIEWER_SCHEMA_VERSION=007`.
7. Test allow and deny cases with at least two distinct reviewer identities.
8. Test missing, expired, wrong-issuer, wrong-audience and unallowlisted tokens; unexpected origins; invalid content types; rate limits; and body limits.
9. Test concurrent/stale decisions, append-only audit writes, audit-write rollback, invalid citations, cross-race evidence rejection, and claim approval after a cited poll is rejected or loses licence eligibility.
10. Confirm the UI and API both remain inaccessible without Access, including through the origin address.

No Cloudflare Access application, DNS, production secrets, database migration, deployment or public preview has been changed. The console is branch code only.

## Automated verification

The suite includes:

- Cloudflare JWT signature, issuer, audience, expiry, issued-at, not-before, allowlist and malformed-token tests.
- Reviewer auth adapter tests for missing/invalid assertions, valid verified identity, allowed same-origin JSON mutations, rejected origins/content types and fail-closed configuration.
- Review route ID validation tests.
- Grok claim extraction and decision-policy tests.
- Shared review transaction lifecycle tests cover commit, expected rollback, audit-event write failure and guaranteed client release; these use a deterministic fake client and are not a substitute for PostgreSQL integration tests.
- Exact-origin CORS and Grok request/route tests.

CI now runs both root and web `npm audit --audit-level=high`, the full `npm test` suite, API/ingestion type-check and web production build. The current branch CI has passed these checks.

## Known limitations before operational use

- Cloudflare Access policies, reviewer hostname protection and direct-origin bypass prevention are not configured or verified.
- Database migrations 006 and 007 are not applied to a live database.
- Full HTTP/database integration tests against an isolated PostgreSQL staging database remain outstanding. The new transaction helper is tested with a deterministic fake client; it does not yet verify PostgreSQL locking, isolation or schema behavior.
- The process-local rate limiter is not sufficient for multiple API instances.
- The reviewer console has not been exposed to real reviewers or deployed.

**Release boundary:** do not merge to `main`, open a PR, deploy, apply a live migration, enable public preview or configure production Access without explicit user approval.
