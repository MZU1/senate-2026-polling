# Grok for Builders — internal readiness gate

**Project:** U.S. Election Center 2028  
**Status:** READY FOR OWNER HANDOFF — NOT YET SUBMITTED  
**Decision owner:** project owner  
**Last reviewed:** 2026-12-07

This is an internal evidence and honesty check, not a claim about unpublished xAI acceptance criteria. The current [public Grok for Builders page](https://grok.com/builders) describes the audience and programme benefits but does not publish a detailed selection rubric, deadline or requirement to demonstrate a paid live API request. This project will not invent such requirements.

## Submission readiness snapshot

| Area | Evidence | Current status |
|---|---|---|
| 1. Code quality | Full tests, PostgreSQL 16 integration, signed-JWT reviewer HTTP workflow, TypeScript, dependency audits, frontend build and browser acceptance | **Pass** — [CI #47773082182](https://github.com/MZU1/senate-2026-polling/actions/runs/47773082182) completed successfully on feature-branch commit fb29bb4d407b00076ac1b2563d451349af8e750f |
| 2. Product demonstration | Offline local UI with bundled fictional fixtures, persistent synthetic warning, no polling API requests and live Grok action disabled | **Automated pass** — desktop 1440px and mobile 390px headless Chromium acceptance; actual screenshots and browser video are captured in the CI artifact |
| 3. Grok integration | Evidence-bounded Responses API route, bounded prompt construction, storage disabled, tools disabled, citation checks and claim-review workflow | **Implemented and CI-tested** — provider behavior has **not** been live-verified; no project API key or live request has been used |
| 4. Evaluation harness | Synthetic cases and production prompt builder, citation/rights/race isolation checks and network-free dry-run | **Dry-run pass** — no live model output or human-scored model-quality results are claimed |
| 5. Reviewer and database integrity | Authenticated reviewer HTTP workflow, PostgreSQL commit/rollback, concurrent review, stale-state rejection and append-only audit controls | **Pass in automated integration tests** — not presented as a deployed production reviewer console |
| 6. Source rights and demo data | Synthetic fixtures have fictional identities, reserved .example URLs and no real-source rights claims; production gates require explicit rights scopes | **Pass for synthetic-only demo** — real-source use and scheduled ingestion remain gated |
| 7. Application narrative and evidence | Application brief, draft answers, demo script, claim audit, evaluation plan, runbook and CI links | **Prepared** — reviewed against the current public programme page on 2026-12-07 |
| 8. Presentation and portal review | Interactive state map, final narration asset and review of signed-in form/terms | **Demo assets prepared** — map is implemented and a 4:52 synthetic TTS narration MP3 is generated; owner review and signed-in form/terms check remain |
| 9. Submission | Final owner approval and actual signed-in submission | **Not done** — submission is not performed automatically |

## Hard gates and optional evidence

The following are the actual quality gates before recommending submission:

- The application must link to the successful full CI run and describe its coverage accurately.
- The demo must use fictional fixtures, keep the synthetic-data warning visible and not imply that synthetic UI mode is a live polling product.
- The application must distinguish implemented Grok integration and automated dry-run evidence from live provider behavior.
- Claims about rights, real poll coverage, users, deployment and production readiness must match the claim audit.
- The owner must review the generated narration (or replace it with a human recording if preferred), signed-in form fields and terms before submitting.

A live xAI API request and a human-scored live model evaluation are **optional, not hard submission gates**. They have not been performed. If added later, they must use synthetic evidence, an authorized key, explicit owner approval, storage disabled and no tools. The application must not imply those tests have been completed.

## Agreed application scope: demonstrate, do not launch

The project owner has chosen an application-first, non-production strategy. A public launch, production deployment, public domain, production DNS, or full cloud staging environment is not required merely to demonstrate the project. The preferred evidence path is a local browser demo using bundled fictional fixtures plus CI-backed proof of database/reviewer safeguards. If a reviewer workflow cannot be safely demonstrated in the local setup, show its passing integration-test evidence and label that limitation; do not provision cloud infrastructure solely to create a screenshot.

No real poll content may be shown or sent to Grok unless the specific source has documented internal_storage and model_input permission. Public display separately requires public_display. Scheduled automated retrieval is subject to its own permission gate.

## Non-gates: do not wait for production

The following are deliberately not prerequisites for a synthetic-only Builders application:

- Full 2028 poll coverage across all states.
- Every pollster being approved for automated ingestion.
- A paid xAI API key, live provider request or human-scored live model evaluation.
- Production DNS, public launch or commercial release.
- A deployed Cloudflare Access tenant or full cloud staging environment.
- A merge to main.

## Owner-side final steps

1. Record the prepared four-to-five-minute walkthrough using [the final demo and submission runbook](grok-for-builders-final-demo-and-submission-runbook.md).
2. Open the official [Grok for Builders application page](https://grok.com/builders), review the signed-in form and current terms, and reconcile its exact fields with the [draft answers](grok-for-builders-application-answers-draft.md).
3. Review the recording and final form personally, then decide whether to submit. The project is not submitted by this workflow.

## Current recommendation

**The engineering and evidence package is ready for owner handoff; the application is not yet submitted.** The interactive state map and a five-minute synthetic TTS narration asset are prepared. The remaining owner-side work is to review the narration and demo, then check the signed-in form/terms. The live xAI API test is not required. Do not call the project production-ready or claim live Grok results.

No PR, squash merge, deployment, public preview, production migration, API-key configuration or application submission occurs automatically. The active branch remains improve/polling-map-quality; integration into main requires separate owner approval.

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
- [x] Synthetic-mode policy is extracted into pure helpers and covered by `test/synthetic-mode.test.ts`: environment parsing, API-fetch denial in synthetic mode, and Grok submission denial. The new test is part of `npm test` and passed in [CI #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949).
- [x] Reviewer console displays the synthetic warning banner.
- [x] Reviewer console now short-circuits all API reads/writes, disables refresh/decisions and displays an explicit offline guard when synthetic mode is enabled. This is a client-side demo safeguard, not a live database-isolation claim.
- [x] Headless Chromium acceptance verifies the state-map selection/zoom/reset and offline reviewer route; it passes in [CI #47773082182](https://github.com/MZU1/senate-2026-polling/actions/runs/47773082182).
- [x] Headless Chromium screenshots demonstrate the synthetic warning on the election view at desktop/mobile widths and the explicit offline guard on the reviewer route; browser video and fresh desktop/mobile map screenshots are in the 90-day CI artifact [#47773082182](https://github.com/MZU1/senate-2026-polling/actions/runs/47773082182).


## Application claim integrity

- [x] Evidence-backed claim audit added: [grok-for-builders-application-claim-audit.md](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-claim-audit.md). It distinguishes implemented/tested claims from live-provider, staging, source-rights and production claims that remain prohibited.

## Deferred infrastructure reference

- [x] Ordered staging preflight and acceptance execution sheet documented for possible later use.
- [x] Explicit activation boundaries, no-production-data rules, stop conditions, rollback sequence and evidence bundle documented.
- [x] Cloud staging, Worker deployment, DNS and Cloudflare Access activation are explicitly deferred and are not application readiness gates.
- [ ] Optional live synthetic xAI smoke test — not performed and not a submission gate.


## Polling source-rights acceptance

- [x] Source-specific rights audit documents the current manual/blocked decisions; no pollster is approved for scheduled automated ingestion.
- [x] Permission outreach template remains a draft; no messages have been sent.
- [x] New [polling rights acceptance checklist](polling-rights-permission-acceptance-checklist.md) distinguishes manual discovery, storage, public display, third-party Grok inference, model training and automation, with evidence and human-review gates.
- [ ] If real poll content is later proposed for a demo or model prompt, obtain written rights for the exact intended use, enter exact scopes and evidence in the source-rights register, and test both allowed and denied paths before enabling that source.

Real poll rights are not a prerequisite for the synthetic-only Builders demo. No outreach, source activation, ingestion scheduling or permission-state change is performed by this documentation work.
