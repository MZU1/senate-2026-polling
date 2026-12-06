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
