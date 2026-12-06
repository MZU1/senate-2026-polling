# Grok for Builders — internal readiness gate

**Project:** U.S. Election Center 2028  
**Status:** NOT READY TO SUBMIT  
**Decision owner:** project owner  
**Last reviewed:** 2026-12-06

This is an internal quality gate, not a claim about unpublished xAI acceptance criteria. The public Grok for Builders page does not publish a detailed scoring rubric. The project will be submitted only after the following evidence is real, reproducible and reviewed.

## Hard gates before recommending submission

| Gate | Required evidence | Current status |
|---|---|---|
| 1. Code quality | Latest relevant code commit passes the full CI suite: unit tests, PostgreSQL 16 integration, signed-JWT reviewer HTTP workflow, TypeScript, dependency audits and frontend build | **Pass** — the latest full code-and-test verification is [CI #47710161027](https://github.com/MZU1/senate-2026-polling/actions/runs/47710161027) on commit `9cb6189`: the full `npm test` suite (including synthetic fixture integrity and new synthetic-mode policy tests), PostgreSQL 16 integration, reviewer HTTP workflow, API TypeScript check, both dependency audits and frontend build succeeded. The earlier full code baseline [CI #47707490803](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803) also passed. Documentation-only application/staging updates have their own CI runs. |
| 2. Live Grok proof | One owner-approved xAI Responses API request using synthetic evidence, `store:false`, no tools; record model ID and result without exposing secrets | **Open** — connectivity smoke-test and synthetic evaluation scripts exist, but no API key or live request |
| 3. Demonstrable product workflow | Reproducible local browser demo using bundled synthetic fixtures; show the election interface, synthetic-data warning, source/evidence concepts and Grok analysis path. Any feature not actually runnable locally must be labelled and supported with passing CI evidence rather than implied to be live | **Partly open** — offline election UI mode and isolation tests are implemented; local browser capture and reviewer-workflow presentation remain to be rehearsed. No cloud staging is required by this gate |
| 4. Evidence rights | Use only synthetic fixtures in the application demo and live Grok evaluation unless a real source has explicit, documented rights for the exact intended use. Any real poll sent to Grok requires `internal_storage` + `model_input`; public display separately requires `public_display` | **Pass for synthetic-only demo path** — synthetic fixtures are fictional and carry no real-source rights claim. Real poll use remains blocked until source-specific rights are documented; do not imply real polling is part of the demo |
| 5. Evaluation proof | Run a controlled synthetic model-evaluation set covering abstention, conflicting polls, stale evidence, wrong-race citations, prompt injection and rights isolation; record model/version and human scoring | **Open** — synthetic cases cover abstention, conflicting polls, stale evidence, poll-versus-forecast, prompt injection, wrong-race isolation, rights isolation and citation discipline. The opt-in `npm run grok:evaluate` harness has a network-free dry-run that passes in [CI #47699533693](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693), but no live model evaluation has been run |
| 6. Demo evidence | Capture clear screenshots and a short recording from the local synthetic demo; include the visible synthetic-data warning and avoid presenting unimplemented or offline-only features as live | **Open** — demo script exists; local browser rehearsal, screenshots and recording remain |
| 7. Application review | Recheck signed-in form, current programme details, links, claims and limitations; final owner review of the submitted answers | **Open** — packet is internal and not submitted |

## Agreed application scope: demonstrate, do not launch

The project owner has chosen an application-first, non-production strategy. A public launch, production deployment, public domain, production DNS, or full cloud staging environment is not required merely to demonstrate the project. The preferred evidence path is a local browser demo using bundled fictional fixtures, a separately approved live xAI request using synthetic evidence, human-scored evaluation results, and CI-backed proof of database/reviewer safeguards. If a reviewer workflow cannot be safely demonstrated in the local setup, show its passing integration-test evidence and label that limitation; do not provision cloud infrastructure solely to create a screenshot.

A live xAI API request still requires explicit owner approval and an authorized API key. The local synthetic UI does not itself make a live model call. No real poll content may be sent to Grok unless the specific source has documented `internal_storage` and `model_input` permission.

## Non-gates: do not wait for production

The following are deliberately not prerequisites for a Builders application if the hard gates above pass:

- Full 2028 poll coverage across all states.
- Every pollster being approved for automated ingestion.
- Production DNS, public launch or commercial release.
- A merge to `main`.

A controlled staging demo with a small, clearly rights-cleared evidence set is preferable to broad but poorly sourced coverage.

## Safety and release boundaries

- No live xAI API key may be configured or used without explicit owner approval.
- No live staging deployment, Cloudflare Access setup, database migration or production secret may be applied without explicit owner approval.
- No source may be scheduled for automated ingestion until the specific automated retrieval/storage/display permission is documented and the pollster registry gate is changed after review.
- No PR, squash merge, deployment, public preview or application submission occurs automatically.
- The active branch remains `improve/polling-map-quality`; a later integration should use a reviewed squash merge after owner approval.

## Current decision

**Do not submit yet.** The [remaining work and effort estimate](grok-for-builders-remaining-work-estimate.md) groups the outstanding work into local demo rehearsal, owner-approved synthetic live Grok proof/evaluation, visual evidence and final application review. The engineering foundation is materially stronger, but the project still lacks a live Grok proof, human-scored model-evaluation results, local browser screenshots/recording and final claim/form review. Cloud staging and real poll rights are not prerequisites for a synthetic-only demo; rights remain mandatory before any real poll content is used or shown.

When all hard gates pass, recommend submission before production launch. Production readiness is a later phase and is not required merely to apply.


## Cloudflare edge and origin protection

- [x] Worker proxy and origin shared-secret gate implemented on the feature branch.
- [x] Unit tests cover correct, missing, incorrect and missing-configuration secrets.
- [x] Real API HTTP integration test proves direct/forged origin requests return 403, correct Worker secret passes the origin gate, and `/health` remains available.
- [x] Worker tests prove the client cannot forge the origin header, the configured HTTPS origin is used, unsafe/malformed origins fail closed, and upstream server headers are not exposed.
- [x] Cloudflare WAF Terraform prepared for the Grok endpoint (3 requests / 600 seconds / IP + colo); the 600-second period requires Business or Enterprise, counters are data-centre scoped, and enforcement can lag by a few seconds.
- [ ] Terraform plan reviewed against the actual zone ruleset; import existing `http_ratelimit` ruleset first.
- [ ] Worker deployed and route attached to a dedicated staging hostname.
- [ ] Matching origin secret configured in Worker and API service; origin gate enabled only after proxy verification.
- [ ] Direct Render-origin requests verified as 403; health probe verified.
- [ ] Real Cloudflare Access tenant and end-to-end rate-limit behavior tested.

The edge limiter's `ip.src` + `cf.colo.id` characteristics are data-centre scoped, not one globally atomic counter across all Cloudflare PoPs. Cloudflare also documents a few seconds of counter/mitigation delay, so this is not a hard spend ceiling. The 600-second period requires Business or Enterprise. A strict global budget would require a Durable Object or shared Redis-backed gateway. The process-local API limiter remains defence in depth.

## Synthetic demo data isolation

- [x] Election UI synthetic mode loads bundled fictional poll fixtures locally, skips the polling API and disables live Grok requests.
- [x] Fixtures use fictional pollster/candidate names, reserved `.example` links, `SYNTHETIC_TEST_ONLY` status and no real rights scopes.
- [x] Dedicated fixture-integrity test is part of `npm test` and passed in [CI #47707490803](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803).
- [x] Synthetic-mode policy is extracted into pure helpers and covered by `test/synthetic-mode.test.ts`: environment parsing, API-fetch denial in synthetic mode, and Grok submission denial. The new test is part of `npm test`; latest CI run is pending.
- [x] Reviewer console displays the synthetic warning banner.
- [ ] Reviewer console is connected to a separate disposable staging database containing only synthetic records; not yet deployed or tested.
- [ ] Screenshot/recording demonstrates the warning on every relevant screen and mobile width.


## Application claim integrity

- [x] Evidence-backed claim audit added: [grok-for-builders-application-claim-audit.md](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-claim-audit.md). It distinguishes implemented/tested claims from live-provider, staging, source-rights and production claims that remain prohibited.

## Staging execution preparation

- [x] Ordered staging preflight and acceptance execution sheet added: [staging-preflight-execution-sheet-2028.md](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-preflight-execution-sheet-2028.md).
- [x] Explicit stage boundaries, no-production-data rules, stop conditions, rollback sequence and evidence bundle documented.
- [ ] Owner-approved staging provisioning and browser acceptance; not activated.
- [ ] Separate owner approval and live synthetic xAI smoke test; not performed.


## Polling source-rights acceptance

- [x] Source-specific rights audit documents the current manual/blocked decisions; no pollster is approved for scheduled automated ingestion.
- [x] Permission outreach template remains a draft; no messages have been sent.
- [x] New [polling rights acceptance checklist](polling-rights-permission-acceptance-checklist.md) distinguishes manual discovery, storage, public display, third-party Grok inference, model training and automation, with evidence and human-review gates.
- [ ] Obtain written rights for at least one real poll source covering internal storage and third-party Grok inference.
- [ ] Separately obtain public-display and automated-retrieval rights wherever those uses are intended.
- [ ] Review the grant, enter exact scopes and evidence in the source-rights register, and test both allowed and denied paths before any source is enabled.

No outreach, source activation, ingestion scheduling or permission-state change is performed by this documentation work.
