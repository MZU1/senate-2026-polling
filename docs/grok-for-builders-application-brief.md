# Grok for Builders — application brief (working draft)

**Project:** U.S. Election Center 2028  
**Repository:** `MZU1/senate-2026-polling`  
**Working branch:** `improve/polling-map-quality`  
**Status:** internal preparation draft; not submitted. Product claims below distinguish implemented code, automated evidence, and work still pending. See the [application evidence index](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-index.md) for the complete application packet.

## 1. One-sentence description

U.S. Election Center 2028 is an evidence-first election intelligence platform that combines structured U.S. election and candidate-access data with Grok-generated, source-cited analysis and a human review gate before claims can be treated as approved.

## 2. Problem

Election information is fragmented across state election authorities, candidate filings, pollster releases, party delegate rules and election calendars. A fluent AI summary can obscure important distinctions: a poll is not a forecast, campaign-finance registration is not ballot access, a publicly reachable page is not a reuse licence, and an AI-generated factual claim is not verified simply because it contains a citation.

The project is designed around those distinctions rather than treating all available information as interchangeable.

## 3. What the system does

- Maintains structured election/race, Senate contest, candidate-access, FEC candidate and presidential-primary calendar data.
- Tracks source provenance, retrieval dates, methodology and rights status separately from factual review.
- Implements a server-side Grok Responses API request path designed to draft election briefings from a bounded set of eligible polling evidence. The provider request has not yet been live-verified with a project API key.
- Adds exact poll-record references to the generated analysis and validates citation IDs against the evidence set supplied to the model.
- Extracts factual-looking claims into a private review ledger.
- Requires a reviewer to approve or reject claims with a reason; approval rechecks that cited polls are still approved, licence-cleared and from the same race.
- Keeps AI-generated claims and poll records out of public publication until their separate gates pass.

## 4. Why Grok is a meaningful part of the product

Grok is implemented as the intended analysis layer, not as the source of truth or a publishing authority. The server-side request path is designed to synthesize a bounded election evidence set into a readable briefing, while the application preserves the exact source records and a separate human decision trail. Live provider behavior remains unverified until an approved synthetic API test succeeds.

The design deliberately separates:
1. model-generated interpretation;
2. evidence and citation integrity;
3. human review of the claim;
4. source reuse permission; and
5. public publication.

This makes the model useful without granting it authority to invent records, silently change election data, approve its own claims, or publish unsupported statements.

## Architecture at a glance

```mermaid
flowchart TD
  A[Official pollster releases / feeds] --> B[Source discovery and poll intake]
  B --> C[Rights evidence + permitted-use review]
  C --> D[Validation, provenance and human poll review]
  D --> E[(PostgreSQL poll ledger)]
  E --> F{Separate eligibility gates}
  F -->|public_display| G[Public poll API]
  F -->|model_input| H[Grok evidence selector]
  H --> I[xAI Responses API<br/>store=false · no tools]
  I --> J[Citation ID + sentence coverage audit]
  J --> K[(Private Grok claim-review ledger)]
  K --> L[Protected reviewer console<br/>Cloudflare Access JWT]
  L --> M[Human approval / rejection]
  M --> N[Approved internal claim state]
  N
```

The two evidence-use paths are deliberately separate. Public display requires `internal_storage` + `public_display`; Grok input requires `internal_storage` + `model_input`. Both require documented HTTPS rights evidence and human-approved poll records. Claim approval is a separate human decision and does not trigger automatic publication.

## 5. Technical architecture

- **Frontend:** React/TypeScript election map and election-center interface.
- **API:** Node.js HTTP API with separated Grok route, evidence selection, reviewer endpoints and public poll serialization.
- **Database:** PostgreSQL with migrations and explicit review/audit tables.
- **Grok integration:** server-side xAI Responses API call; default model `grok-4.7`; API key stays in server environment; request explicitly sends `store:false`; no model tools or browsing are enabled for the briefing request. The current official xAI documentation lists `grok-4.7` and `/v1/responses`; compatibility is checked again before the first live API test.
- **Access control:** Cloudflare Access JWT validation now protects both reviewer routes and the billable Grok analysis endpoint at the application layer, including issuer/audience/signature/time checks, reviewer allowlist and exact HTTPS origin controls. Grok auth runs before body parsing, database access or provider calls.
- **CI:** automated unit tests, real PostgreSQL 16 integration tests, HTTP integration tests, TypeScript checks, high-severity dependency audits and frontend build.

Official compatibility references checked 2026-12-06: [Responses API](https://docs.grok.com/developers/rest-api-reference/inference/responses), [reasoning model documentation](https://docs.grok.com/developers/model-capabilities/text/reasoning), and [multi-agent model documentation](https://docs.grok.com/developers/model-capabilities/text/multi-agent). The documented `grok-4.7` baseline is retained; `grok-4.20-multi-agent` is not enabled in the evidence-bound path. These references do not substitute for a live API call. See the [model selection and evaluation note](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-model-selection-and-evaluation.md).

## 6. Implemented safeguards

- Only evidence records passing the current approval and licence gate are eligible for public poll serialization.
- The Grok evidence selector limits the number of records and checks pollster approval, HTTPS original-source domain, rights-evidence URL and explicit `internal_storage` + `model_input` scope.
- Migration 008 persists private rights-evidence URLs, optional public evidence URLs, permitted-use scopes and permission grant dates. Public poll output separately requires `public_display`; model input separately requires `model_input`. A generic `permission` label alone is insufficient. Private permission documents are neither exposed through public poll records nor sent to Grok.
- Unknown, restricted or unresolved rights statuses are excluded from the analysis evidence set. Legacy records without rights evidence remain ineligible until reviewed and backfilled.
- Grok claim approval requires citations in the supplied evidence set and rechecks current same-race poll eligibility in PostgreSQL.
- Poll decisions and audit events are written in a single transaction.
- Concurrent reviewers are serialized with row locks; stale decisions are rejected.
- Audit event tables have append-only triggers.
- Reviewer identity is stored using the verified Cloudflare Access subject and email.
- Unauthenticated reviewer requests fail closed at the HTTP layer; RS256 signature, issuer, audience, expiry and reviewer allowlist behavior are covered by dedicated Cloudflare Access verifier tests.
- No automatic publication of Grok-generated claims exists.

## 7. Verification evidence

The following CI runs have completed successfully on the feature branch:

| Evidence | CI run |
|---|---|
| Real PostgreSQL 16 integration suite for migrations, atomic poll review, rollback, concurrent reviewers and append-only audit events | [Run #417](https://github.com/MZU1/senate-2026-polling/actions/runs/47688434239) |
| HTTP reviewer routes fail closed without valid authentication | [Run #419](https://github.com/MZU1/senate-2026-polling/actions/runs/47688684786) |
| Grok claim approval concurrency, same-race eligibility and revoked/wrong-race cited-poll tests | [Run #421](https://github.com/MZU1/senate-2026-polling/actions/runs/47688859572) |
| Full verification pipeline including all test suites, PostgreSQL 16, DB-backed signed-JWT HTTP reviewer queue/decision, TypeScript, dependency audits and frontend build | [Run #464](https://github.com/MZU1/senate-2026-polling/actions/runs/47695256429) |
| Follow-up CI after the opt-in Grok smoke-test TypeScript module fix | [Run #484](https://github.com/MZU1/senate-2026-polling/actions/runs/47695952245) |
| Full CI after scoped rights migration 008, private/public rights evidence separation and model-input/public-display gate tests | [Run #e917](https://github.com/MZU1/senate-2026-polling/actions/runs/47698660865) |
| Network-free synthetic Grok evaluation dry-run, transaction lifecycle tests, full PostgreSQL/HTTP checks and frontend build | [Run #f938](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693) |
| Staging safeguards, synthetic fixture and documentation updates | [Run #450](https://github.com/MZU1/senate-2026-polling/actions/runs/47694128419) |
| Staging runbook and roadmap documentation CI | [Run #423](https://github.com/MZU1/senate-2026-polling/actions/runs/47688928253) |
| Synthetic offline election UI fixtures, fixture-integrity tests, Worker header hardening, origin-gate tests, PostgreSQL 16 integration, reviewer HTTP workflow, TypeScript, dependency audits and frontend build | [Run #47707490803](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803) |
| Headless Chromium offline synthetic browser acceptance, desktop/mobile screenshots, reviewer offline guard and browser video artifact | [Run #47776178082](https://github.com/MZU1/senate-2026-polling/actions/runs/47776178082) |
| Later branch-head documentation verification after synthetic-demo isolation updates | [Run #47707626579](https://github.com/MZU1/senate-2026-polling/actions/runs/47707626579) |
| Application packet refresh and latest pre-staging documentation checkpoint | [Run #47707991250](https://github.com/MZU1/senate-2026-polling/actions/runs/47707991250) |

The earlier full CI pipeline in run #464 passed, and the later synthetic-demo code/test pipeline in [run #47707490803](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803) also passed. The later branch-head documentation checkpoint passed in [run #47707626579](https://github.com/MZU1/senate-2026-polling/actions/runs/47707626579). PostgreSQL tests prove atomic review/audit writes, rollback, concurrent-review serialization, append-only audit history and least-privilege runtime permissions. The HTTP integration test starts the real API server, verifies unconfigured fail-closed behavior, validates a test-signed RS256 Access JWT against an isolated local HTTPS JWKS endpoint, reads a synthetic pending poll through the authenticated queue, approves it through the HTTP route, and verifies the resulting status and reviewer identity/audit fields in an isolated PostgreSQL schema. It also checks missing-token, payload and Origin gates. This does not claim that a live Cloudflare Access tenant or browser-based staging environment has been tested.

## 8. Data rights and factual limitations

The project does not assume that a publicly accessible poll, PDF, RSS feed, REST endpoint or third-party compilation can be republished. Source discovery, source quality, provenance completeness, licence permission and human approval are separate gates.

Several pollsters and state ballot-access processes remain manual/discovery-only pending explicit reuse permission or final official 2028 guidance. Records with unresolved rights or ballot-access status remain non-publishable. FEC candidate registration is treated as federal campaign-finance information, not proof of state ballot access.

Grok claim extraction is heuristic. Citation-ID validation proves that a cited ID belongs to the supplied evidence set; it does not prove that the sentence is semantically supported by that poll. Human reviewers must inspect the evidence snapshot and source.

The [synthetic Grok evaluation scorecard](grok-evaluation-human-review-scorecard-template.md) defines how any future live synthetic responses will be scored by a human; it is a blank rubric, not completed evaluation evidence.

The complete presentation boundary is shown in the [demo architecture and evidence map](grok-for-builders-demo-architecture.md), including the offline browser lane, CI-backed engineering lane and optional live synthetic Grok proof.

## 9. Local-first demo flow

The actual browser demonstration uses the election interface's offline synthetic mode. It shows the election overview and race selector, fictional poll cards, source/evidence concepts and the persistent synthetic-data warning. The interactive state map includes 50 states and DC, click/keyboard selection, zoom, pan, touch gestures and state-specific information. Its fills remain neutral; no partisan lean or forecast is inferred. Congressional district and county maps are not claimed. In this mode the frontend loads bundled fixtures, makes no polling API request and disables the live Grok action. It must not be narrated as a live end-to-end Grok workflow.

The Grok and reviewer capabilities are presented as separate engineering evidence: show the implemented server-side Grok request/evidence-selection architecture, the network-free evaluation dry-run, and the passing PostgreSQL plus authenticated reviewer HTTP integration tests. If the owner separately approves a live xAI API test, show its actual synthetic-only result as a distinct segment. Do not invent a response, simulate a reviewer decision or imply the private reviewer console has an offline synthetic database.

Use only fictional fixtures in the browser demo. Never imply that a pending or rights-uncleared real poll is publicly usable.

## 10. Remaining work before an external application demo

- Rehearse the local offline synthetic UI and verify desktop/mobile presentation, warning visibility and network isolation.
- Automated desktop/mobile screenshots and a browser video are captured in [CI #47776178082](https://github.com/MZU1/senate-2026-polling/actions/runs/47776178082). Use the supplied five-minute synthetic TTS voice-over or replace it with a human narration after owner review.
- Present reviewer/database safeguards through the passing PostgreSQL and signed-JWT reviewer HTTP CI evidence unless a synthetic-only reviewer workflow is separately run locally. The current reviewer console banner is not a data-isolation mechanism.
- Recheck xAI model/API compatibility and application requirements immediately before submission.
- Run the opt-in synthetic API smoke test and controlled evaluation only after the owner has approved configuring and using `XAI_API_KEY`.
- The network-free evaluation dry-run is covered by CI; live model scoring is optional and not a submission gate. Review the supplied synthetic TTS narration (or record a human version if preferred) and complete the signed-in form/claim review before submission.
- Keep cloud staging, production deployment, public launch and live migrations separate from the application process; none is required for this local-first demo.

## 11. Grok for Builders program fit

The project uses the Grok API as its primary model integration for evidence-bounded election briefings. The public [Grok for Builders page](https://grok.com/builders) positions the programme for developers and open-source maintainers building with Grok, and describes early access to models/features, Grok Ultra and a direct line to the xAI team. It does not publish a detailed public scoring rubric, so this packet does not claim to satisfy unpublished criteria or guarantee acceptance. The concrete model-evaluation and feedback workflow is documented in the [Grok for Builders usage and feedback plan](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-usage-and-feedback-plan.md). It covers citation integrity, evidence support, abstention when no eligible polls exist, race isolation, rights isolation, freshness disclosure and version-to-version evaluation.

The plan distinguishes implemented functionality from proposed use of Grok Build, early model access and direct team feedback. It does not claim that every Ultra capability is integrated. The live xAI API call remains unverified because no project API key has been configured; a paid live request is optional and is not a prerequisite for the synthetic-only application demonstration.

## 12. Honest current status

The Grok analysis and human-review architecture is implemented on the feature branch, and the complete CI pipeline has passed PostgreSQL 16 migrations 004/006/007/008, rights-evidence checks, least-privilege, fail-closed HTTP and signed-JWT HTTP integration evidence. The application is not yet a production election service: source rights and 2028 state guidance remain incomplete in places; scheduled poll ingestion is intentionally disabled because source-specific automation permissions and API deployment are not yet in place; live xAI API behavior has not been tested with a project API key; and staging has not been activated. The adversarial source-metadata prompt-injection test and private-rights-document isolation checks have passed in [CI run #47698866015](https://github.com/MZU1/senate-2026-polling/actions/runs/47698866015). The network-free synthetic evaluation harness and transaction lifecycle tests also pass in [CI run #47699533693](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693). The latest full code/test and browser verification, including offline synthetic-demo fixture integrity, synthetic-mode API/Grok isolation tests, Worker header hardening and origin-gate tests, PostgreSQL 16 integration, reviewer HTTP integration, dependency audits and frontend build, passed in [CI run #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949). The subsequent application-packet refresh passed in [CI run #47707991250](https://github.com/MZU1/senate-2026-polling/actions/runs/47707991250). The staging-preflight and application-claim-audit documentation updates passed in [CI run #47709610275](https://github.com/MZU1/senate-2026-polling/actions/runs/47709610275). The polling-rights acceptance checklist and its index/readiness links are now included in the active branch; their CI runs are being checked separately.

The final narrated presentation is prepared in the [final demo and submission runbook](grok-for-builders-final-demo-and-submission-runbook.md); the project owner should review the supplied synthetic narration and check the signed-in form. The strongest application narrative is the engineering approach: Grok-assisted synthesis with traceable evidence, explicit rights gates, independent human review and reproducible technical tests—not a claim that every 2028 election record is already complete or publishable.


The [polling rights permission acceptance checklist](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/polling-rights-permission-acceptance-checklist.md) now defines the exact evidence and scope required for internal storage, public display, third-party Grok inference, automated retrieval and commercial use. No outreach has been sent and no source permissions have changed.
