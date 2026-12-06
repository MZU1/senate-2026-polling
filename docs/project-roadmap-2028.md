# U.S. Election Center 2028 — project roadmap

**Last updated:** 2026-12-06 (source-rights acceptance checklist and application packet consistency review)  
**Working branch:** `improve/polling-map-quality`  
**Release boundary:** no merge to `main`, pull request, deployment, live migration, public preview or production Access configuration without explicit user approval.

## Progress overview

| Phase | Scope | Status |
|---|---|---|
| 1. Product and data foundations | Election/race model, candidate registries, calendars, state readiness and data operations structure | Implemented; continue source verification |
| 2. Poll sourcing and rights | Poll ingestion controls, provenance, source registry, rights/licence audit and publication gates | Core controls implemented; many pollsters remain manual/discovery-only pending permission |
| 3. Grok analysis and human review | Evidence-limited Grok briefs, claim extraction, private poll/claim queues, reviewer console and append-only audit model | Implemented on branch; no auto-publication |
| 4. Security and automated verification | Cloudflare Access JWT validation, reviewer allowlist, HTTPS origin controls, rate limits, payload validation, transaction lifecycle, CI security gates | Core implementation and CI gates passing; staging controls still to verify |
| 5. Database integration testing | Isolated PostgreSQL schema, migrations 004/006/007/008, concurrent decisions, stale claims, audit-write rollback, least-privilege runtime role and HTTP fail-closed tests | Core suite complete; [latest full code/test and browser CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415) passes the full test suite including synthetic-mode API/Grok isolation tests, Worker/origin-gate tests, PostgreSQL 16 integration, DB-backed signed-JWT reviewer HTTP workflow, typecheck, dependency audits and frontend build; [latest application-packet CI #47707991250](https://github.com/MZU1/senate-2026-polling/actions/runs/47707991250) also passes after the application brief refresh |
| 6. Demo environment (local-first) | Reproducible local synthetic browser demo, synthetic-data labelling, controlled Grok proof and reviewer-workflow evidence | Offline fictional UI fixtures and API/Grok isolation tests implemented. Headless Chromium acceptance and desktop/mobile screenshots/browser video passed in CI #47715289415; manual narrated walkthrough and live synthetic Grok proof remain. Cloud staging is optional, not an application prerequisite, and will not be provisioned unless it adds clear demo value and receives separate approval |
| 7. Application/demo package | Architecture and security documentation, reproducible CI evidence, source-rights summary, local demo flow, Grok model evaluation/feedback plan, known limitations and application narrative | In progress; evidence index, application brief, demo script, model-selection note, permission drafts and readiness gate prepared. Not ready to submit: owner-approved live Grok proof, human-scored evaluation, narrated walkthrough and final claim/form review remain open |
| 8. Production release | Production secrets, migrations, deployment, public launch and monitoring | Blocked pending explicit user approval |

The local browser rehearsal and evidence capture are governed by the [local synthetic demo recording checklist](local-synthetic-demo-recording-checklist.md).

## Remaining work estimate

See [Grok for Builders — remaining work and effort estimate](grok-for-builders-remaining-work-estimate.md) for the revised local-first critical path and approval boundaries. The target is approximately 1.5–3 focused engineering/review days. Headless browser screenshots/video now pass in CI; remaining effort is live synthetic Grok proof/evaluation if approved, the narrated walkthrough and final application review. External rights-holder response time is not on the critical path when the demo and evaluation remain synthetic-only.

## Current work completed in phases 4–5

- Reviewer authentication verifies Cloudflare Access identity server-side and fails closed.
- Exact HTTPS origin allowlist and JSON-only mutation checks.
- Shared decision payload validation: status must be approved/rejected and rationale must be 12–1,000 characters.
- Shared transaction lifecycle helper used by poll and Grok claim decision routes.
- Expected policy rejections explicitly roll back; unexpected query/audit failures roll back; client release occurs in all paths.
- Grok claim approval locks eligible cited poll rows with `FOR SHARE` while rechecking same-race eligibility and explicit `model_input` rights scope.
- Adversarial source-metadata prompt-injection tests verify malicious source text remains in the user evidence payload, never enters the system prompt and cannot enable tools; [CI #47698866015](https://github.com/MZU1/senate-2026-polling/actions/runs/47698866015) passes.
- Private permission evidence URLs are shown only inside the protected reviewer console; only an optional public evidence URL can be exposed publicly or included in Grok context.
- Migration 008 persists a private HTTPS rights-evidence URL, an optional public evidence URL, explicit use scopes and a permission-grant timestamp. Public display requires `public_display`; Grok evidence requires `model_input`; both require `internal_storage`. Legacy rows with no rights evidence remain private. [Full CI run #e917 passes](https://github.com/MZU1/senate-2026-polling/actions/runs/47698660865).
- Transaction lifecycle tests cover commit, expected rollback, audit-event insertion failure and rollback failure/client release.
- PostgreSQL 16 integration tests pass in CI for migration execution, poll decision/audit atomicity, rollback after audit constraint failure, concurrent reviewer row locking, stale decision rejection, and append-only audit triggers.
- HTTP integration tests pass for unconfigured fail-closed behavior and configured signed-JWT verification through the actual API server. In an isolated PostgreSQL schema they apply migrations 004/006/007/008, read a synthetic pending poll through the authenticated queue, approve it through HTTP, and verify persisted reviewer subject/email and audit reason. Missing-token, payload and mutation Origin controls are also checked.
- Reviewer auth adapter tests cover injected valid/invalid identity, same-origin JSON mutations, invalid origin/content type, insecure origin configuration, and verifier infrastructure failure.
- PostgreSQL tests for concurrent Grok claim approval versus cited-poll revocation and wrong-race/revoked citation rejection pass in CI run #421.
- A least-privilege runtime PostgreSQL role test verifies that application credentials cannot alter audit history or disable audit triggers. Dedicated verifier tests cover JWT claims/signature; the HTTP integration test exercises a valid signed JWT through the actual server and a DB-backed reviewer decision in a disposable schema.
- Staging runbook documents isolated secrets/database, Cloudflare Access policy, origin bypass tests, migrations, rollback, reviewer walkthrough and go/no-go gates. It does not activate staging.
- Synthetic staging acceptance matrix defines fictional poll/claim cases for provenance, licence, same-race eligibility, revocation, reviewer concurrency and audit integrity. No synthetic rows have been inserted into a live/shared database.
- Election UI synthetic mode loads bundled fictional fixtures offline, skips polling API requests and disables Grok submission. Fixture-integrity tests plus dedicated pure-policy tests for mode parsing, API-fetch denial and Grok-submission denial are included in `npm test`. In offline synthetic mode, the reviewer route now disables API reads/writes, refresh and decisions; this is a client-side demo guard, not a live database-isolation claim. Actual reviewer workflow behavior is supported by passing PostgreSQL/reviewer HTTP CI evidence.
- Grok for Builders usage/feedback plan defines a controlled evaluation set and measurable gates for citation-ID integrity, semantic support, abstention, race isolation, rights isolation and freshness. A reusable synthetic evaluation harness shares the production prompt builder; its no-network dry-run, wrong-race isolation test and latency instrumentation pass in [CI #47700033462](https://github.com/MZU1/senate-2026-polling/actions/runs/47700033462). Live API and model-version experiments remain planned until a project key is configured and the owner approves use.
- The submission readiness gate explicitly says NOT READY TO SUBMIT until an owner-approved synthetic live Grok call, human-scored evaluation, a narrated walkthrough and final application review are available. The automated browser demo evidence is complete. Cloud staging and real poll rights are not prerequisites for a synthetic-only application demonstration.

## Next execution steps

1. Preserve the passing code evidence: [latest full code/test and browser CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415) verifies the full suite, PostgreSQL 16 integration, reviewer HTTP workflow, typecheck, audits and frontend build. The current local-first documentation updates have separate docs-only CI runs; verify the latest branch-head run before describing the branch as fully green.
2. Review the passing headless Chromium evidence and, if a local checkout is available, perform one final manual rehearsal using the [local demo recording checklist](local-synthetic-demo-recording-checklist.md). Confirm the persistent synthetic warning and absence of polling API/Grok calls.
3. After explicit owner approval, configure an xAI key safely and run the synthetic Grok API smoke test plus controlled model-evaluation cases. If approval or API access is unavailable, clearly state that live model verification remains pending.
4. Use the actual desktop/mobile screenshots and browser video already captured in CI. Record the short narrated architecture/evidence walkthrough; use the passing PostgreSQL/reviewer HTTP CI evidence for reviewer and database safeguards.
5. Recheck all application claims, CI links, programme details and the signed-in application form; update the claim audit and evidence index.
6. Recommend submission only when the internal readiness gate passes; keep application submission separate from squash merge and production deployment. Cloud staging and real poll permissions are optional follow-up work unless we decide to demonstrate or publish real poll content.

## Non-negotiable publication and safety gates

- No poll is publishable merely because it is present in a feed or API.
- Source quality, provenance completeness, licence permission and human approval remain separate gates.
- Grok-generated claims are not automatically approved or published.
- Public access, RSS, PDFs, REST endpoints or a third-party compilation do not imply republication rights.
- Candidate filing and ballot-access records remain non-publishable until official, current state guidance is verified.
- Database migrations 006/007/008 have not been applied to a live database.
- Scheduled poll ingestion is intentionally disabled: the GitHub Actions workflow is manual-only and every pollster's automated-ingestion permission gate remains false.
- No Cloudflare Access application or production secret has been configured by this work.
