# U.S. Election Center 2028 — project roadmap

**Last updated:** 2026-12-06  
**Working branch:** `improve/polling-map-quality`  
**Release boundary:** no merge to `main`, pull request, deployment, live migration, public preview or production Access configuration without explicit user approval.

## Progress overview

| Phase | Scope | Status |
|---|---|---|
| 1. Product and data foundations | Election/race model, candidate registries, calendars, state readiness and data operations structure | Implemented; continue source verification |
| 2. Poll sourcing and rights | Poll ingestion controls, provenance, source registry, rights/licence audit and publication gates | Core controls implemented; many pollsters remain manual/discovery-only pending permission |
| 3. Grok analysis and human review | Evidence-limited Grok briefs, claim extraction, private poll/claim queues, reviewer console and append-only audit model | Implemented on branch; no auto-publication |
| 4. Security and automated verification | Cloudflare Access JWT validation, reviewer allowlist, HTTPS origin controls, rate limits, payload validation, transaction lifecycle, CI security gates | In progress; unit/adapter tests passing in prior CI; latest CI running |
| 5. Database integration testing | Isolated PostgreSQL schema, migrations 006/007, concurrent decisions, stale claims, audit-write rollback and transaction isolation | In progress; PostgreSQL 16 CI integration suite passes; HTTP auth tests added and running |
| 6. Controlled staging | Cloudflare Access policy, protected frontend/API, direct-origin bypass checks, staging migrations and two-reviewer acceptance | Not started; requires controlled staging infrastructure and explicit approval for activation |
| 7. Application/demo package | Architecture and security documentation, reproducible CI evidence, source rights summary, demo flow, known limitations and application narrative | In progress; technical documentation accumulating |
| 8. Production release | Production secrets, migrations, deployment, public launch and monitoring | Blocked pending explicit user approval |

## Current work completed in phase 4

- Reviewer authentication verifies Cloudflare Access identity server-side and fails closed.
- Exact HTTPS origin allowlist and JSON-only mutation checks.
- Shared decision payload validation: status must be approved/rejected and rationale must be 12–1,000 characters.
- Shared transaction lifecycle helper used by poll and Grok claim decision routes.
- Expected policy rejections explicitly roll back; unexpected query/audit failures roll back; client release occurs in all paths.
- Grok claim approval locks eligible cited poll rows with `FOR SHARE` while rechecking publication/licence eligibility.
- Transaction lifecycle tests cover commit, expected rollback, audit-event insertion failure and rollback failure/client release.
- Root and web high-severity dependency audit gates remain part of CI.

## Next execution steps

1. Confirm latest CI passes on the active feature branch.
2. Add an isolated PostgreSQL integration test environment (separate disposable database/schema; never production) and run migrations 006/007 there.
3. Exercise real SQL behavior: row locks, concurrent/stale decisions, same-race cited-poll eligibility, audit-event atomicity, rollback, and repeat decisions.
4. Add HTTP-level tests for protected queue/decision routes and ensure unauthenticated requests do not initialize the database pool.
5. Produce a staging runbook with exact Cloudflare policies, origin bypass tests, secret inventory and rollback checklist.
6. Assemble the application/demo evidence package, including CI links, architecture, provenance/rights controls and limitations.

## Non-negotiable publication and safety gates

- No poll is publishable merely because it is present in a feed or API.
- Source quality, provenance completeness, licence permission and human approval remain separate gates.
- Grok-generated claims are not automatically approved or published.
- Public access, RSS, PDFs, REST endpoints or a third-party compilation do not imply republication rights.
- Candidate filing and ballot-access records remain non-publishable until official, current state guidance is verified.
- Database migrations 006/007 have not been applied to a live database.
- No Cloudflare Access application or production secret has been configured by this work.
