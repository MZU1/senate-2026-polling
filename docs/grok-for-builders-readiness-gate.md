# Grok for Builders — internal readiness gate

**Project:** U.S. Election Center 2028  
**Status:** NOT READY TO SUBMIT  
**Decision owner:** project owner  
**Last reviewed:** 2026-12-06

This is an internal quality gate, not a claim about unpublished xAI acceptance criteria. The public Grok for Builders page does not publish a detailed scoring rubric. The project will be submitted only after the following evidence is real, reproducible and reviewed.

## Hard gates before recommending submission

The owner-gated [manual synthetic Grok API workflow](https://github.com/MZU1/senate-2026-polling/actions/workflows/grok-synthetic-proof.yml) is prepared. It defaults to a no-op unless the explicit billable-request confirmation is checked; the owner must add the XAI_API_KEY repository secret before it can make a request.

| Gate | Required evidence | Current status |
|---|---|---|
| 1. Code quality | Latest relevant code commit passes the full CI suite: unit tests, PostgreSQL 16 integration, signed-JWT reviewer HTTP workflow, TypeScript, dependency audits and frontend build | **Pass** — the latest full code-and-test verification is [CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415) on commit `76c118b`: the full `npm test` suite (including synthetic fixture integrity and new synthetic-mode policy tests), PostgreSQL 16 integration, reviewer HTTP workflow, API TypeScript check, both dependency audits and frontend build succeeded. The earlier full code baseline [CI #47707490803](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803) also passed. Documentation-only application/staging updates have their own CI runs. |
| 2. Live Grok proof | One owner-approved xAI Responses API request using synthetic evidence, `store:false`, no tools; record model ID and result without exposing secrets | **Open** — connectivity smoke-test and synthetic evaluation scripts exist, but no API key or live request |
| 3. Demonstrable product workflow | Reproducible local browser demo using bundled synthetic fixtures; show the election interface, synthetic-data warning, source/evidence concepts and offline reviewer guard. Present Grok and reviewer behavior separately through real CI evidence or an owner-approved live synthetic API result | **Pass for offline browser demo** — headless Chromium acceptance passed in [CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415): desktop 1440px and mobile 390px, zero horizontal overflow, zero API requests and zero uncaught browser errors. Actual Grok provider behavior remains a separate owner-approved live test |
| 4. Evidence rights | Use only synthetic fixtures in the application demo and live Grok evaluation unless a real source has explicit, documented rights for the exact intended use. Any real poll sent to Grok requires `internal_storage` + `model_input`; public display separately requires `public_display` | **Pass for synthetic-only demo path** — synthetic fixtures are fictional and carry no real-source rights claim. Real poll use remains blocked until source-specific rights are documented; do not imply real polling is part of the demo |
| 5. Evaluation proof | Run a controlled synthetic model-evaluation set covering abstention, conflicting polls, stale evidence, wrong-race citations, prompt injection and rights isolation; record model/version and human scoring | **Open** — synthetic cases cover abstention, conflicting polls, stale evidence, poll-versus-forecast, prompt injection, wrong-race isolation, rights isolation and citation discipline. The opt-in `npm run grok:evaluate` harness has a network-free dry-run that passes in [CI #47699533693](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693), but no live model evaluation has been run |
| 6. Demo evidence | Capture actual browser screenshots/video from the local synthetic build, plus a short narrated architecture/evidence walkthrough; include the visible synthetic-data warning | **Partly open** — actual desktop/mobile screenshots and a browser video are captured in CI artifact `local-synthetic-demo-browser-evidence` from [CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415). The short narrated architecture/evidence walkthrough remains |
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

A reproducible local synthetic demo, backed by actual CI evidence, is the preferred application demonstration. A cloud staging demo is not required.

## Safety and release boundaries

- No live xAI API key may be configured or used without explicit owner approval.
- No live staging deployment, Cloudflare Access setup, database migration or production secret may be applied without explicit owner approval.
- No source may be scheduled for automated ingestion until the specific automated retrieval/storage/display permission is documented and the pollster registry gate is changed after review.
- No PR, squash merge, deployment, public preview or application submission occurs automatically.
- The active branch remains `improve/polling-map-quality`; a later integration should use a reviewed squash merge after owner approval.

## Current decision

**Do not submit yet.** The [remaining work and effort estimate](grok-for-builders-remaining-work-estimate.md) groups the outstanding work into local demo rehearsal, owner-approved synthetic live Grok proof/evaluation, a narrated walkthrough and final application review. The engineering foundation is materially stronger, and headless browser screenshots/video are now captured in CI, but the project still lacks a live Grok proof, human-scored model-evaluation results, a narrated walkthrough and final claim/form review. Cloud staging and real poll rights are not prerequisites for a synthetic-only demo; rights remain mandatory before any real poll content is used or shown.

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
- [x] Synthetic-mode policy is extracted into pure helpers and covered by `test/synthetic-mode.test.ts`: environment parsing, API-fetch denial in synthetic mode, and Grok submission denial. The new test is part of `npm test` and passed in [CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415).
- [x] Reviewer console displays the synthetic warning banner.
- [x] Reviewer console now short-circuits all API reads/writes, disables refresh/decisions and displays an explicit offline guard when synthetic mode is enabled. This is a client-side demo safeguard, not a live database-isolation claim.
- [x] Headless Chromium acceptance verifies the reviewer route makes no API requests and does not imply the queue was checked; passed in [CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415).
- [x] Headless Chromium screenshots demonstrate the synthetic warning on the election view at desktop/mobile widths and the explicit offline guard on the reviewer route; browser video is in the 90-day CI artifact [#47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415).


## Application claim integrity

- [x] Evidence-backed claim audit added: [grok-for-builders-application-claim-audit.md](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-claim-audit.md). It distinguishes implemented/tested claims from live-provider, staging, source-rights and production claims that remain prohibited.

## Deferred infrastructure reference

- [x] Ordered staging preflight and acceptance execution sheet documented for possible later use.
- [x] Explicit activation boundaries, no-production-data rules, stop conditions, rollback sequence and evidence bundle documented.
- [x] Cloud staging, Worker deployment, DNS and Cloudflare Access activation are explicitly deferred and are not application readiness gates.
- [ ] Separate owner approval and live synthetic xAI smoke test; not performed.


## Polling source-rights acceptance

- [x] Source-specific rights audit documents the current manual/blocked decisions; no pollster is approved for scheduled automated ingestion.
- [x] Permission outreach template remains a draft; no messages have been sent.
- [x] New [polling rights acceptance checklist](polling-rights-permission-acceptance-checklist.md) distinguishes manual discovery, storage, public display, third-party Grok inference, model training and automation, with evidence and human-review gates.
- [ ] If real poll content is later proposed for a demo or model prompt, obtain written rights for the exact intended use, enter exact scopes and evidence in the source-rights register, and test both allowed and denied paths before enabling that source.

Real poll rights are not a prerequisite for the synthetic-only Builders demo. No outreach, source activation, ingestion scheduling or permission-state change is performed by this documentation work.
