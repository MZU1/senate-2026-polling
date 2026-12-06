# Grok reviewer console — authentication and security design

**Status:** design decision for implementation; not deployed.  
**Date:** 2026-12-06  
**Scope:** private internal human review of Grok-generated claim packets and polling records.

## Current implementation findings

The API currently has two distinct review workflows:

- Poll review: `GET /api/admin/review-queue` and `POST /api/admin/polls/:pollId/review`.
- Grok claim review: `GET /api/admin/grok-claim-reviews` and `POST /api/admin/grok-claim-reviews/:id/review`.

Both use a shared `REVIEW_SECRET` bearer credential and a server-configured `REVIEWER_ID`. The server rejects a missing secret, a secret equal to `INGEST_SECRET`, or a missing reviewer label. Decisions require reasons and are written to append-only event tables. Grok claim approval rechecks that cited polls are still approved and licence-cleared for the same race.

The public frontend does not contain the review secret and there is no reviewer-facing admin page. The current reviewer label is an environment variable, not a verified identity. Therefore the audit trail distinguishes decisions but does not yet prove which individual made them.

## Security requirements before a reviewer UI is exposed

1. **Real identity:** each reviewer must authenticate through an identity provider; never embed `REVIEW_SECRET` in browser code or local storage.
2. **Per-user authorisation:** only explicitly allowlisted reviewer identities may read queues or submit decisions.
3. **Server-side token validation:** validate issuer, audience, signature, expiry and identity claim at the API boundary. Do not trust a client-supplied email or reviewer ID header unless it is cryptographically asserted by a trusted proxy.
4. **Origin / CSRF protection:** state-changing requests must be same-origin and require JSON content type; reject unexpected Origin values.
5. **Least privilege:** separate read/review permissions if more roles are introduced; no reviewer endpoint may change source licence approval, ingest permissions, or publish directly.
6. **Immutable audit:** store authenticated subject/email, decision, reason, timestamp, claim/poll ID and the prior/new state. Never overwrite the event history.
7. **Revalidation:** lock the pending row in a transaction; revalidate evidence and licence eligibility at decision time; reject stale or already-reviewed items.
8. **Operational controls:** rate-limit review endpoints, cap request bodies and queue page sizes, log failures without secrets, and require HTTPS.
9. **No automatic publication:** an approved Grok claim remains a human-reviewed analysis claim; it does not change poll publication status or publish a briefing.
10. **Deployment gate:** keep the reviewer console unavailable until identity-provider settings, allowlist, HTTPS, migration 006 and database backup/rollback are verified.

## Recommended default identity integration

Use **Cloudflare Access** if the eventual application is fronted by Cloudflare. Configure an Access application for a dedicated reviewer hostname/path and allow only named reviewer emails or an approved identity group. The API should validate the Cloudflare Access JWT server-side against the configured team issuer and audience, then derive the reviewer identity from the verified token claim. The browser must never receive a long-lived API secret.

Required configuration would include:
- Cloudflare Access team issuer/domain
- Access application audience tag
- Explicit reviewer email/group allowlist
- Trusted deployment topology ensuring requests cannot bypass Access and reach the origin directly

If the hosting platform is not behind Cloudflare Access, use its native OIDC/SSO integration instead. Do not implement a home-grown password form or rely on an arbitrary `X-User-Email` header.

## Proposed reviewer interface

A dedicated, unlinked admin route should provide:

- Queue tabs: Poll records / Grok claims
- Filters: race, state, pollster, status, date and analysis ID
- Claim detail: exact Grok sentence, cited poll IDs, evidence snapshot, source links, field dates, sample/population and methodology notes
- Poll detail: original source, provenance/licence, candidates/results, methodology disclosure and validation warnings
- Actions: Approve or Reject, each requiring a substantive reason
- Clear warning that approval is not publication and does not validate uncited claims
- Audit history showing verified reviewer identity and previous decisions

The console should show only the minimum evidence required for review. It should not expose ingestion secrets, raw payloads, private provider credentials or unrelated personal information.

## Implementation sequence

1. Select the identity provider and configure the protected reviewer hostname/application.
2. Add a server-side authentication adapter with unit tests for invalid signature, issuer, audience, expiry, unlisted reviewer and valid reviewer.
3. Add same-origin/CSRF checks and review-route rate limiting.
4. Add authenticated reviewer identity to poll and claim event rows; migration must be additive and preserve existing audit history.
5. Build the reviewer console and wire it only to authenticated same-origin API endpoints.
6. Add integration tests for concurrent review, stale claims, invalid citations, transaction rollback, audit event creation and cross-race evidence rejection.
7. Apply migrations only in a controlled deployment after explicit database authorization.
8. Run a private staging test with two distinct reviewer identities before considering public release.

## Current status and blockers

- Existing private API: implemented.
- Human-readable reasons and append-only event records: implemented.
- Claim-to-poll revalidation at decision time: implemented.
- Verified individual reviewer identity: **not implemented**.
- Reviewer-facing UI: **not implemented**.
- Cloudflare Access / OIDC configuration: **not available in this repository**.
- Migration 006 applied to a live database: **not verified; do not assume**.
- Production review credentials: **not configured or verified**.

No production secrets, database migrations, deployment settings or public routes are changed by this design document.


## Implementation update — 2026-12-06

A server-side Cloudflare Access JWT verifier has now been added at `api/cloudflare-access.ts`. It validates RS256 signatures against the Cloudflare Access JWKS endpoint, issuer, application audience, expiry, issued-at time, subject, and an explicit reviewer-email allowlist. It rejects missing configuration and invalid tokens by default, limits token size, and caches signing keys briefly.

Unit tests are in `test/cloudflare-access.test.ts` and are part of the full `npm test` suite. The CI run for commit `f6b658b1859a41edd0964edc7613c21c3da75778` passed the test suite, API typecheck and frontend build.

**Important boundary:** this verifier is a tested building block, not yet connected to `api/server.ts`. The current review endpoints still use the existing shared `REVIEW_SECRET` and configured `REVIEWER_ID`. The reviewer UI does not exist. Do not configure or advertise the Cloudflare Access path as active until the verifier is wired into every read/write review endpoint, the migration is applied, the deployment origin is protected against bypass, and end-to-end tests pass.

The additive migration `db/migrations/007_verified_reviewer_identity.sql` adds nullable subject/email audit columns to poll and Grok claim review records/events. It has not been applied to any live database.

### Required environment configuration for the future integration

- `CF_ACCESS_TEAM_DOMAIN`: Cloudflare Access team domain (host only or HTTPS URL)
- `CF_ACCESS_AUDIENCE`: Access application's audience tag
- `REVIEWER_EMAILS`: comma-separated allowlist of individual reviewer email addresses
- `ALLOWED_ORIGINS`: exact browser origin allowlist; state-changing browser requests must be same-origin and JSON

No access tokens, private keys or shared secrets belong in frontend environment variables or browser storage.

## Implementation update — Access authentication wired into API

The four private review endpoints in `api/server.ts` now call the server-side reviewer authenticator and no longer accept the legacy `REVIEW_SECRET` bearer credential:

- `GET /api/admin/review-queue`
- `POST /api/admin/polls/:pollId/review`
- `GET /api/admin/grok-claim-reviews`
- `POST /api/admin/grok-claim-reviews/:id/review`

The adapter reads the Cloudflare Access assertion from `Cf-Access-Jwt-Assertion`, verifies it through the RS256/JWKS verifier, and derives the audit identity from the verified `sub` and `email` claims. Mutations additionally require an exact allowlisted `Origin` and an `application/json` content type. The poll and Grok claim audit writes now store reviewer subject and email in the additive migration 007 columns; the legacy reviewer label is populated with the verified email for compatibility.

**Fail-closed activation gate:** all review endpoints remain unavailable unless `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUDIENCE`, `REVIEWER_EMAILS`, a non-empty `ALLOWED_ORIGINS`, and `REVIEWER_SCHEMA_VERSION=007` are configured. The last setting must only be enabled after migration 007 has been applied and verified on the target database. No migration has been applied by this work.

Unit tests cover the adapter configuration gate, missing/invalid Access assertions, unexpected mutation origins, and non-JSON mutation requests. The underlying JWT verifier has its separate signature/issuer/audience/expiry/allowlist tests. Full end-to-end HTTP and database integration tests are still required before enabling the endpoints.

The reviewer-facing UI remains unbuilt. Cloudflare Access policy, hostname protection, origin-side bypass prevention, deployment secrets, database migration and staging identity tests remain operational tasks. No production service was configured or deployed.

Authenticated reviewer requests are now also rate-limited per verified subject: 60 queue reads per minute and 20 review decisions per minute, using a bounded process-local limiter. This is a defence-in-depth measure only; a multi-instance deployment still needs an edge or shared-store rate limit.

## Reviewer console implementation update

A first private reviewer console is now implemented at the frontend route `/review` in `web/src/ReviewerConsole.tsx`, routed by `web/src/main.tsx`. It has separate Poll Intake and Grok Claim queues, shows source/provenance or the stored evidence snapshot, requires a rationale before enabling Approve/Reject, refreshes the queues after a decision, and displays the reviewer email only after the protected API confirms it. The route sets `noindex, nofollow, noarchive` as a search-engine hygiene measure; this is not an access-control mechanism.

The UI uses `VITE_REVIEW_API_BASE` (falling back to `VITE_POLLING_API_BASE`) and sends requests with browser credentials. Exact-origin CORS responses now include `Access-Control-Allow-Credentials: true`; this is covered by the request/CORS test. The browser does not receive or store an API secret or Cloudflare JWT. The Cloudflare edge must protect both the `/review` frontend route and all four `/api/admin/*` API paths, and the origin must not be directly reachable around that policy.

**Not yet deployed or enabled:** the reviewer console is code on the feature branch only. The API remains fail-closed until Cloudflare settings and migration 007 are configured on a controlled staging database. No migration, secrets, Access application, DNS, deployment or public preview has been changed. Before staging, add end-to-end HTTP/database tests for successful and denied authentication, concurrent/stale decisions, audit writes, invalid citations, transaction rollback and cross-race evidence rejection. Review UI display of every poll provenance field against the actual API response before operational use.
