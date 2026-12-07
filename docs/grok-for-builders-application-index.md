# Grok for Builders — application evidence index

**Project:** U.S. Election Center 2028  
**Status:** application packet prepared for owner handoff; not submitted  
**Working branch:** `improve/polling-map-quality`

## 1. Application positioning

**One sentence:** U.S. Election Center 2028 implements a Grok integration designed to turn a bounded set of eligible election evidence into source-cited briefings, while preserving provenance, source-rights controls and a separate human review gate before factual claims can be treated as approved. Live provider behavior remains unverified.

**Why it matters:** election information is fragmented and frequently mixed across polls, forecasts, candidate filings, ballot access rules and party calendars. The product keeps these categories separate and makes the evidence behind model-generated analysis inspectable.

**Why Grok:** Grok is the synthesis layer, not a source of truth or a publishing authority. The model receives only a bounded set of eligible poll records; it cannot browse freely, write to the database, approve its own claims or publish the answer.

## 2. Primary application materials

1. [Application brief](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-brief.md) — product, architecture, safeguards, CI evidence and limitations.
2. [4–5 minute demo script](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-demo-script.md) — guided product walkthrough and honest demo language.
3. [Grok usage and feedback plan](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-usage-and-feedback-plan.md) — concrete API use, evaluation set, release gates and feedback loop.
4. [Project roadmap](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/project-roadmap-2028.md) — completed engineering phases and remaining local demo/application work.
5. [Grok model selection and evaluation](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-model-selection-and-evaluation.md) — why the current baseline stays `grok-4.7`, how candidate models are compared, and why tool-enabled research is kept separate.
6. [Final demo and submission runbook](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-final-demo-and-submission-runbook.md) — timed narration, CI evidence map and owner-side form checklist.
7. [Internal submission readiness gate](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-readiness-gate.md) — explicit hard gates and the current no-submit decision.
8. [Draft application answers](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-answers-draft.md) — prepared narrative for the signed-in form; not submitted.

## Application claim audit

- [Evidence-backed application claim audit](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-claim-audit.md) — maps each proposed claim to code/test evidence, marks claims that must not be made yet, and lists the remaining submission gates.

- [Local synthetic demo recording checklist](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/local-synthetic-demo-recording-checklist.md) — reproducible local browser rehearsal, desktop/mobile acceptance, recording sequence and evidence bundle.
- [Demo architecture and evidence map](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-demo-architecture.md) — separates the offline product demo, automated engineering evidence and optional live synthetic Grok test.

- [Synthetic Grok evaluation human-review scorecard](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-evaluation-human-review-scorecard-template.md) — blank scoring rubric, hard-fail rules and per-case reviewer worksheet for a future owner-approved live synthetic evaluation.

## 3. Agreed demonstration scope

The project will be presented through a local browser demo using bundled fictional fixtures, plus actual CI evidence for database, reviewer authentication, transaction and audit safeguards. A live Grok test is optional, not a submission gate; if undertaken, it must use synthetic evidence only and requires explicit owner approval for the API credential/request. The offline synthetic UI itself skips the polling API and disables Grok requests. The reviewer console is a separate route; in offline synthetic mode it now skips all reviewer API reads/writes and shows an explicit offline guard. This is not a live database-isolation claim. Use CI evidence for actual reviewer workflow behavior. No public deployment, production domain, production database or cloud staging environment is required for the application. No real poll content will be shown or sent to Grok unless its exact reuse and model-input rights are documented.

## 4. Technical evidence

- [Full CI run #464](https://github.com/MZU1/senate-2026-polling/actions/runs/47695256429) — all test suites, PostgreSQL 16 integration, DB-backed signed-JWT reviewer HTTP workflow, TypeScript, dependency audits and frontend build.
- [Latest full CI plus headless Chromium synthetic demo acceptance](https://github.com/MZU1/senate-2026-polling/actions/runs/47773082182) — passed against the actual Vite dev server: 1440px desktop and 390px mobile, zero horizontal overflow, zero polling/analyst/reviewer API requests and zero uncaught browser errors. The workflow artifact is retained for 90 days and contains desktop/mobile screenshots, reviewer offline-guard screenshot, browser video and network-free Grok evaluation dry-run JSON.
- [Latest follow-up CI #484](https://github.com/MZU1/senate-2026-polling/actions/runs/47695952245) — passed after marking the opt-in Grok API smoke-test script as a TypeScript module.
- [Rights-scope integration CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47698660865) — passed the full test suite, PostgreSQL 16 migrations 004/006/007/008, rights-evidence checks, reviewer HTTP integration, TypeScript, dependency audits and frontend build.
- [Prompt-injection and model-rights CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47698866015) — passed after adding adversarial source-metadata handling, private-rights-document isolation and explicit model-input scope checks.
- [Synthetic Grok evaluation dry-run CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693) — passed the network-free evaluation harness, full tests including transaction lifecycle tests, TypeScript, dependency audits and frontend build.
- [Latest full CI after evaluation latency instrumentation](https://github.com/MZU1/senate-2026-polling/actions/runs/47699836828) — passed all test suites, PostgreSQL 16 integration, typecheck, dependency audits and frontend build.
- [Wrong-race isolation and full verification CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47700033462) — passed after adding a direct test that the Grok evidence selector refuses polls from a different race.
- [Synthetic demo isolation and fixture-integrity CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803) — passed all tests including checks that offline UI fixtures use fictional identities, `.example` links, no claimed rights scopes and no live polling evidence; API typecheck, PostgreSQL integration, dependency audits and frontend build also passed.
- [Earlier full code/test baseline](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803) — passed before the synthetic-mode policy helper was added.
- [Staging and application-claim documentation checkpoint](https://github.com/MZU1/senate-2026-polling/actions/runs/47709610275) — passed on commit `6a66f4c7`, after the staging preflight and application claim audit were linked from the readiness gate.
- [Polling rights acceptance checklist CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47709950646) — passed for the new field-level rights checklist.
- [Source-specific permission drafts CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47710095480) — passed for the SurveyUSA, Emerson and YouGov draft requests.
- The latest full code/test/browser verification is CI #47773082182 and passed on branch commit fb29bb4d407b00076ac1b2563d451349af8e750f. It includes the interactive state map browser acceptance and a fresh 90-day screenshot/video artifact. A five-minute synthetic TTS voice-over MP3 has been generated; it is disclosed as synthetic narration, not a human recording. The owner still needs to review the demo/audio and signed-in form/terms.
- [PostgreSQL Grok claim concurrency tests — run #421](https://github.com/MZU1/senate-2026-polling/actions/runs/47688859572) — same-race eligibility, stale/revoked citation and transaction-lock behavior.
- [Staging acceptance fixture](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-acceptance-fixture-2028.md) — synthetic cases for provenance, licence, citation and reviewer integrity.
- [Staging runbook](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-runbook-2028.md) — access policy, secrets, migrations, origin protection, rollback and go/no-go gates.
- [Staging preflight execution sheet](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-preflight-execution-sheet-2028.md) — optional reference only; cloud staging is not required for the local-first application demo.
- [Source rights and automation audit](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/polling-source-rights-and-automation-audit-2026-12-06.md) — source-by-source reuse and automation status.
- [Pollster permission outreach template](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/pollster-permission-outreach.md) — exact permission scope required before enabling automated collection or public reuse.
- [Polling rights acceptance checklist](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/polling-rights-permission-acceptance-checklist.md) — field-by-field scope, evidence packet, decision matrix and source enablement gate.
- [Source-specific permission email drafts](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/pollster-permission-email-drafts.md) — tailored, unsent requests for SurveyUSA, Emerson and YouGov.
- [Remaining work and effort estimate](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-remaining-work-estimate.md) — remaining hard gates, dependencies, estimated focused effort and owner approvals.

## 4. What is implemented

- Evidence-bounded Grok Responses API integration, with `grok-4.7` as the current default and `store:false` in the request.
- Opt-in synthetic model-evaluation harness (`npm run grok:evaluate`) reuses the production prompt builder, covers core failure modes and has a network-free dry-run included in CI; live xAI requests remain owner-gated.
- Eligibility filter for approved poll records, approved pollsters, same-race evidence, HTTPS official source domains and cleared reuse licences.
- Migration 008 stores private rights-evidence URLs, optional public evidence URLs, explicit permitted-use scopes and permission grant dates; public display and Grok model input have separate gates. Private permission documents are not exposed publicly or sent to Grok.
- Exact citation-ID audit plus sentence-level citation coverage screening.
- Adversarial source-metadata prompt-injection fixture confirms source text stays in the user evidence payload, is never promoted into the system prompt, and cannot activate tools.
- Separate pending Grok claim review ledger; claim approval rechecks current same-race cited-poll eligibility.
- Cloudflare Access JWT validation, reviewer allowlist and exact HTTPS Origin checks.
- Atomic review/audit transactions, PostgreSQL row locking and append-only audit events.
- Private reviewer API and console; election UI synthetic mode loads bundled fictional poll fixtures offline, skips the polling API and disables live Grok requests. A fixture-integrity test is included in `npm test`; reviewer-console offline guard is included in the headless browser acceptance; actual reviewer workflow behavior is supported by passing PostgreSQL/reviewer HTTP CI evidence.

## 5. What is not yet claimed

- No live xAI API call has been verified with a project API key. An opt-in synthetic smoke test is available as `npm run grok:smoke-test`; it sends one minimal request with `store:false` and no tools, and must only be run after an API key is configured and the owner approves the API call.
- The current `grok-4.7` baseline is retained for reproducibility. Newer multi-agent model capability is documented, but is not enabled for evidence-bound election briefs because free-form tools would weaken the bounded-evidence design; model comparison remains an evaluation task.
- The local signed-JWT HTTP integration test is not a live Cloudflare Access tenant or browser-based staging test.
- Staging has not been activated and no live migrations or production secrets have been applied.
- Source rights remain unresolved for several pollsters; those sources remain discovery-only or blocked from automated ingestion/publication. Existing records without documented rights evidence remain private until backfilled.
- Scheduled poll ingestion is intentionally disabled: the GitHub Actions workflow is manual-only, every pollster's automated-ingestion permission gate remains false, and no live 2028 poll feed is claimed as active.
- Some 2028 state ballot-access rules remain provisional pending final official guidance.
- Claim extraction is heuristic; citation-ID membership is not proof of semantic support.
- No Grok-generated claim is automatically approved or published.

## Optional live Grok proof (prepared, not run)

A local owner-approved runner is prepared at `scripts/run-grok-proof.sh`. It has two modes:

- **Smoke:** one synthetic connectivity request with storage disabled, no tools and a 32-token output limit.
- **Evaluate:** seven synthetic provider requests; the no-evidence case is skipped before any provider request. Results include model ID, prompt hash, latency and citation audits, and are saved under the ignored `.local-evidence/` folder.

Run `bash scripts/run-grok-proof.sh smoke` or `bash scripts/run-grok-proof.sh evaluate` from the repository root. The script prompts for the xAI API key without echoing it and requires typing `YES` to approve the corresponding billable requests. Without the key or explicit confirmation, no request is sent. Never paste the key into source, chat or logs. No secret has been configured and no live request has been made.

## 6. Final presentation assets

- [Final voice-over script](grok-for-builders-final-voiceover-script.md) — word-for-word narration, visual cues and claim guardrails. A five-minute synthetic TTS companion MP3 was generated for review; it is not represented as a human recording.
- [Final demo and submission runbook](grok-for-builders-final-demo-and-submission-runbook.md) — local demo, evidence links and signed-in form checks.

## 7. Before submitting

- [x] Generate a five-minute synthetic TTS narration companion; review it against the [final voice-over script](grok-for-builders-final-voiceover-script.md). This is not a human recording.
- [ ] Rehearse the interactive state map and review the final narration before using the demo.
- [ ] Review the signed-in application form and current terms at the official [Grok for Builders page](https://grok.com/builders); verify the actual fields rather than assuming them.
- [ ] Reconcile the final answers with the application claim audit; do not claim a live xAI request, live model results, real user adoption, production deployment or real poll coverage that has not been verified.
- [ ] Verify the primary CI link points to a successful run and retrieve the actual screenshot/video artifact.
- [ ] Keep submission separate from merge, deployment and public launch.

A live xAI API test is optional and is not a submission gate. If one is later approved, use only synthetic or explicitly cleared evidence and record the exact model/version.

## 7. Official program and API references

- [Grok for Builders](https://grok.com/builders) — program description and sign-in application entry point.
- [xAI Responses API](https://docs.x.ai/developers/rest-api-reference/inference/responses) — documented `/v1/responses` interface and storage control.
- [Grok 4.7 model documentation](https://docs.x.ai/developers/models/grok-4.7) — current model identifier and capabilities.

The public Builders page describes early access to new models/features, an Ultra subscription and a direct line to the Grok team. It lists Grok Build, Grok API, Grok, Grok Bot and X benefits under one shared usage pool. The page does not publish detailed acceptance criteria, application deadlines or a guaranteed outcome. Confirm all details at the point of submission.


## Staging gateway evidence

The feature branch now includes a Cloudflare Worker proxy, an application-side origin secret gate, unit tests and a Terraform WAF rate-limit rule. This is implementation and test preparation only; no Worker, WAF rule, DNS route, secret, Cloudflare Access application or staging service has been deployed. Do not present this as live staging evidence.
