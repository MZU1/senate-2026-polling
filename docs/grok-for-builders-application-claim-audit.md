# Application claim audit — Grok for Builders

**Status:** evidence audit complete for owner handoff; not submitted. Last reviewed 2026-12-07.  
**Reviewed against:** `improve/polling-map-quality` documentation and CI evidence as of 2026-12-06.  
**Purpose:** ensure every statement in the application packet is traceable to implemented code, automated tests or an explicitly labelled plan.

## 1. Claims safe to make now

| Proposed claim | Evidence | Permitted wording |
|---|---|---|
| Grok is the intended synthesis layer for election briefings | `integrations/grok/election-analyst.ts`, route and prompt tests | “The application implements an evidence-bounded Grok Responses API integration.” Do not imply it has completed a live provider request. |
| Evidence selection is bounded and deterministic | Evidence selector tests for approval, same-race, source domain and rights scopes | “The server selects a bounded set of eligible records before the model request.” |
| Requests are configured with storage disabled and tools absent | Request builder and evaluation harness | “The request configuration sets `store:false` and does not enable tools.” |
| Citation IDs are checked against the supplied evidence set | Citation audit and tests | “The system validates citation-ID membership.” Always add that membership is not proof of semantic support. |
| Factual-looking claims enter a private review workflow | Claim ledger, API routes and database integration tests | “Generated claims can be queued for separate human review.” Do not claim every possible factual statement is perfectly detected. |
| Poll review/audit transactions are tested against PostgreSQL | CI #47707490803 | “PostgreSQL 16 integration tests cover atomic decisions, rollback, concurrency and append-only audit controls.” |
| Reviewer API auth is tested at the HTTP layer | Signed-JWT HTTP integration using local HTTPS JWKS and disposable schema | “Automated HTTP integration tests exercise Access JWT validation and reviewer decisions.” Explicitly distinguish this from a live Access tenant. |
| Synthetic election UI can run offline | `VITE_SYNTHETIC_REVIEW_MODE`, fixture module and fixture-integrity test | “The election UI demo mode loads fictional local fixtures, skips the polling API and disables live Grok requests.” |
| Worker/origin-gate code is tested | Worker and origin-gate tests in CI #47707490803 | “Worker proxy and origin-secret behavior are implemented and unit-tested.” Do not claim deployed edge protection. |
| Staging procedure is prepared | Runbook, acceptance fixture and preflight execution sheet | “A controlled staging procedure is documented.” Do not claim staging is operational. |

## 2. Claims that remain prohibited until new evidence exists

| Do not claim | Why | Evidence needed to unlock |
|---|---|---|
| “Grok is live / successfully integrated in production” | No project-key live request or production deployment | Owner-approved synthetic live API call; then separate production evidence if ever relevant |
| “The model is accurate / verified / fully reliable” | Dry-run and mechanical audits do not prove semantic support | Controlled live evaluation with human scoring and disclosed limitations |
| “Cloudflare Access is protecting a live staging site” | No Access tenant, Worker route or staging deployment activated | Do not make this claim; cloud staging is outside the agreed application-demo scope unless separately approved later |
| “All poll data is licensed / rights-cleared” | Permissions are source-specific and many remain unresolved | Written rights evidence and explicit scopes per poll/source and use |
| “Poll ingestion is automated” | Scheduled ingestion disabled; automated-ingestion permissions remain false | Source-specific automation rights, adapter review, monitoring and owner approval |
| “The site has live 2028 polling coverage” | No active 2028 feed is claimed | Verified current 2028 poll sources and safe operational ingestion |
| “All state ballot-access deadlines are final” | Some 2028 state guidance is provisional | Current official 2028 materials and state-by-state verification |
| “Grok citations prove every claim” | ID matching only proves the citation belongs to the evidence set | Human semantic support review; do not make an absolute claim |
| “The system cannot hallucinate” | No such guarantee exists | Never claim this; describe bounded evidence and human controls instead |
| “Rate limiting guarantees a global spend cap” | Cloudflare counter is per IP + colo and enforcement can lag; local limiter is process-specific | A globally coordinated quota, such as a Durable Object/shared Redis gateway, with load tests |
| “The reviewer console uses a synthetic-only database” | No separate synthetic database exists; the client-side flag only disables API reads/writes in offline demo mode | Do not claim database isolation. In offline mode, state only that the UI guard skips reviewer API reads/writes; live reviewer security still depends on server-side auth and a separately isolated database |

## 3. Application packet consistency checklist

- [x] Application brief distinguishes implementation, CI evidence and remaining work.
- [x] Draft answers state that no live xAI API request has been made and do not treat it as a hard application gate.
- [x] Demo script labels the election UI synthetic mode as offline and disables live Grok.
- [x] Readiness gate distinguishes automated evidence from live provider behavior and lists the final owner-side recording/form checks.
- [x] Source rights audit distinguishes source discovery from permission to store, display, use as model input or automate retrieval.
- [x] Staging runbook says no service, Access app, DNS, secret or database has been provisioned.
- [x] Staging preflight sheet separates preparation from activation and records stop/rollback conditions.
- [x] The offline demo uses only fictional synthetic fixtures; fixture-integrity tests and the browser CI run verify the synthetic-only path. If real poll content is later proposed, verify explicit internal-storage and model-input rights first.
- [ ] A live synthetic xAI request is completed with owner approval and recorded model ID.
- [x] Network-free evaluation dry-run is covered by CI.
- [ ] Optional live model evaluation and human scoring; not required for the synthetic-only Builders application package and not claimed as completed.
- [x] Headless Chromium acceptance confirms the offline synthetic UI and desktop/mobile warning in [CI #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949); a manual narrated walkthrough remains an owner-side recording action.
- [x] Reviewer offline guard is verified in headless browser acceptance [CI #47716747073](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073); actual reviewer/database safeguards are shown through passing PostgreSQL/reviewer HTTP CI evidence. Do not imply the client-side flag creates a synthetic database.
- [x] Actual Vite-dev-server desktop/mobile screenshots and a short browser video are captured in CI artifact [#47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073); a narrated application walkthrough remains an owner-side recording action.
- [ ] Final signed-in application form is checked against current program requirements and approved by the owner.

## 4. CI evidence baseline

- Latest full code/test and browser verification: [CI #47716747073](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073) — passed the full suite including deterministic synthetic Grok dry-run, synthetic fixture-integrity and synthetic-mode policy tests, PostgreSQL 16 integration, reviewer HTTP workflow, TypeScript, dependency audits, frontend build and headless Chromium desktop/mobile acceptance.
- Earlier full code/test baseline: [CI #47707490803](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803).
- Application-packet refresh checkpoint: [CI #47707991250](https://github.com/MZU1/senate-2026-polling/actions/runs/47707991250) — passed on commit `35774ab`.
- Cloud staging is optional and is not an application readiness gate under the agreed local-first strategy.
- CI proves the tested code paths under CI conditions. It does not prove a live xAI call, a deployed Cloudflare edge, a live database, source permissions or real-world model accuracy.

## 5. Reviewer-facing narrative

Lead with the engineering contribution, not coverage claims:

> U.S. Election Center 2028 implements a Grok integration designed as an evidence-bounded synthesis layer for election analysis. Deterministic server-side gates decide which poll records may enter the model context; source rights, factual review and public display remain separate decisions. Generated claims are auditable and require human review. The project includes PostgreSQL-backed concurrency and audit tests, a reproducible synthetic evaluation harness and a browser-verified offline synthetic demo. Live provider behavior remains unverified pending an owner-approved synthetic API test; cloud staging is intentionally outside the current application scope.

This narrative is accurate only while the project remains in its current state. Update it when new live evidence is collected, and retain the distinction between code implementation, CI verification and deployed behavior.


- [x] Final timed narration and signed-in form review checklist added in [the final demo and submission runbook](grok-for-builders-final-demo-and-submission-runbook.md).
- [x] Current public programme page rechecked on 2026-12-07; no published detailed selection rubric or live-API submission prerequisite was found.
