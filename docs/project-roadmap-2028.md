# U.S. Election Center 2028 — project roadmap

**Last updated:** 2026-12-06 (CI #484 verified)  
**Working branch:** `improve/polling-map-quality`  
**Release boundary:** no merge to `main`, pull request, deployment, live migration, public preview or production Access configuration without explicit user approval.

## Progress overview

| Phase | Scope | Status |
|---|---|---|
| 1. Product and data foundations | Election/race model, candidate registries, calendars, state readiness and data operations structure | Implemented; continue source verification |
| 2. Poll sourcing and rights | Poll ingestion controls, provenance, source registry, rights/licence audit and publication gates | Core controls implemented; many pollsters remain manual/discovery-only pending permission |
| 3. Grok analysis and human review | Evidence-limited Grok briefs, claim extraction, private poll/claim queues, reviewer console and append-only audit model | Implemented on branch; no auto-publication |
| 4. Security and automated verification | Cloudflare Access JWT validation, reviewer allowlist, HTTPS origin controls, rate limits, payload validation, transaction lifecycle, CI security gates | Core implementation and CI gates passing; staging controls still to verify |
| 5. Database integration testing | Isolated PostgreSQL schema, migrations 004/006/007/008, concurrent decisions, stale claims, audit-write rollback, least-privilege runtime role and HTTP fail-closed tests | Core suite complete; full CI run #464 passes with PostgreSQL 16, DB-backed signed-JWT HTTP reviewer queue/decision, typecheck, audits and frontend build; latest follow-up CI #484 also passes after the Grok smoke-test TypeScript module fix |
| 6. Controlled staging | Cloudflare Access policy, protected frontend/API, direct-origin bypass checks, staging migrations and two-reviewer acceptance | Runbook and synthetic acceptance matrix prepared; reviewer-console synthetic-data banner added; authenticated staging rehearsal and activation still require explicit approval |
| 7. Application/demo package | Architecture and security documentation, reproducible CI evidence, source rights summary, demo flow, Grok model evaluation/feedback plan, known limitations and application narrative | In progress; evidence index, application brief, demo script and feedback plan prepared; final model evaluation and staging proof remain open |
| 8. Production release | Production secrets, migrations, deployment, public launch and monitoring | Blocked pending explicit user approval |

## Current work completed in phases 4–5

- Reviewer authentication verifies Cloudflare Access identity server-side and fails closed.
- Exact HTTPS origin allowlist and JSON-only mutation checks.
- Shared decision payload validation: status must be approved/rejected and rationale must be 12–1,000 characters.
- Shared transaction lifecycle helper used by poll and Grok claim decision routes.
- Expected policy rejections explicitly roll back; unexpected query/audit failures roll back; client release occurs in all paths.
- Grok claim approval locks eligible cited poll rows with `FOR SHARE` while rechecking same-race eligibility and explicit `model_input` rights scope.\n- Migration 008 persists a private HTTPS rights-evidence URL, an optional public evidence URL, explicit use scopes and a permission-grant timestamp. Public display requires `public_display`; Grok evidence requires `model_input`; both require `internal_storage`. Legacy rows with no rights evidence remain private. [Full CI run #e917 passes](https://github.com/MZU1/senate-2026-polling/actions/runs/47698660865).
- Transaction lifecycle tests cover commit, expected rollback, audit-event insertion failure and rollback failure/client release.
- PostgreSQL 16 integration tests pass in CI for migration execution, poll decision/audit atomicity, rollback after audit constraint failure, concurrent reviewer row locking, stale decision rejection, and append-only audit triggers.
- HTTP integration tests pass for unconfigured fail-closed behavior and configured signed-JWT verification through the actual API server. In an isolated PostgreSQL schema they apply migrations 004/006/007/008, read a synthetic pending poll through the authenticated queue, approve it through HTTP, and verify persisted reviewer subject/email and audit reason. Missing-token, payload and mutation Origin controls are also checked.
- Reviewer auth adapter tests cover injected valid/invalid identity, same-origin JSON mutations, invalid origin/content type, insecure origin configuration, and verifier infrastructure failure.
- PostgreSQL tests for concurrent Grok claim approval versus cited-poll revocation and wrong-race/revoked citation rejection pass in CI run #421.
- A least-privilege runtime PostgreSQL role test verifies that application credentials cannot alter audit history or disable audit triggers. Dedicated verifier tests cover JWT claims/signature; the HTTP integration test exercises a valid signed JWT through the actual server and a DB-backed reviewer decision in a disposable schema.
- Staging runbook documents isolated secrets/database, Cloudflare Access policy, origin bypass tests, migrations, rollback, reviewer walkthrough and go/no-go gates. It does not activate staging.
- Synthetic staging acceptance matrix defines fictional poll/claim cases for provenance, licence, same-race eligibility, revocation, reviewer concurrency and audit integrity. No synthetic rows have been inserted into a live/shared database.
- Reviewer console supports a persistent SYNTHETIC TEST DATA — NOT REAL POLLING banner when VITE_SYNTHETIC_REVIEW_MODE=true; fixture/demo builds must keep this flag enabled.
- Grok for Builders usage/feedback plan defines a controlled evaluation set and measurable gates for citation-ID integrity, semantic support, abstention, race isolation, rights isolation and freshness. Live API and model-version experiments remain planned until a project key is configured.

## Next execution steps

1. Preserve phase 5 evidence: full CI run #464 passes, including PostgreSQL, least-privilege runtime role, DB-backed signed-JWT HTTP integration, TypeScript, dependency audits and frontend build; follow-up CI #484 also passes the latest smoke-test module fix.
2. Complete the live staging acceptance walkthrough for the authenticated reviewer flow, including browser login, two-reviewer concurrency and stale-citation revocation.
3. Verify the actual Cloudflare Access tenant, audience, allowlist, MFA and direct-origin restrictions in staging; the local JWKS test is not a substitute for this live configuration check.
4. Present the staging runbook and acceptance matrix for approval before provisioning staging services or entering secrets.
5. Finish the application/demo evidence package, including CI links, architecture, provenance/rights controls and known limitations.
6. Keep application submission separate from production deployment; do not wait for production phase 8 to prepare the application.

## Non-negotiable publication and safety gates

- No poll is publishable merely because it is present in a feed or API.
- Source quality, provenance completeness, licence permission and human approval remain separate gates.
- Grok-generated claims are not automatically approved or published.
- Public access, RSS, PDFs, REST endpoints or a third-party compilation do not imply republication rights.
- Candidate filing and ballot-access records remain non-publishable until official, current state guidance is verified.
- Database migrations 006/007/008 have not been applied to a live database.
- No Cloudflare Access application or production secret has been configured by this work.
