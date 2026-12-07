# U.S. Election Center 2028

An evidence-first U.S. election information project for the 2028 cycle. It combines polling records, election administration data and Grok-assisted analysis with explicit source provenance, use-rights controls and human review.

> **Development status:** active development on `improve/polling-map-quality`. This is not a production election service. The application is not submitted to Grok for Builders; no live xAI API request has been made with a project key; no staging environment is active; and scheduled poll ingestion is disabled. The engineering/evidence package is prepared for owner handoff; the generated synthetic voice-over and interactive state map are ready for owner review; the signed-in application form review remains.

## What the project is building

- **Polling data:** structured poll intake, pollster registry, sponsor/commissioner lineage, field dates, sample/methodology metadata, deduplication and source links.
- **Source-rights controls:** private rights-evidence records, explicit allowed-use scopes, permission grant dates and separate gates for internal storage, public display, model input and automated retrieval.
- **Grok election analysis:** evidence-bounded summaries through the xAI Responses API. The current baseline is `grok-4.7`; requests set `store:false` and do not enable tools.
- **Human review:** factual-looking claims extracted from Grok responses are stored in a private review ledger. Reviewers approve or reject claims with an audit reason; Grok cannot approve its own claims or publish content.
- **Election administration:** Senate contest roster, candidate access/filing research, state election authority references and party delegate-calendar data.
- **Operational tracking:** a separate Airtable data-operations base is used for source and readiness tracking; it is not a public source of truth.

## Architecture and safeguards

See the [application brief](docs/grok-for-builders-application-brief.md) for the architecture diagram and detailed safeguards.

Key controls:

1. A pollster's source-quality approval is not a reuse licence.
2. A reusable record requires an HTTPS rights-evidence URL and `internal_storage` scope.
3. Public poll endpoints additionally require `public_display`.
4. Grok evidence selection additionally requires `model_input`.
5. A record relying on written permission must have a permission-grant timestamp.
6. Private permission documents remain behind the protected reviewer console. Only an explicitly public evidence URL may be exposed publicly or included as model context.
7. Claim approval is a separate human decision. There is no automatic publication.
8. Poll and claim review decisions are transactional and audited; PostgreSQL integration tests exercise concurrency and rollback behavior.
9. Both private reviewer routes and the billable Grok analysis endpoint validate Cloudflare Access JWTs server-side. Grok authentication runs before body parsing, database access and provider calls; exact HTTPS Origin checks are enforced for mutations.

## Current data and automation limitations

- No pollster is currently approved for scheduled automated ingestion. The ingestion workflow is manual-only and every `automatedIngestionAllowed` flag remains `false`.
- Public access to a poll, RSS feed, API, PDF or archive is not treated as permission to scrape, store, display or use the content as Grok evidence.
- Several pollsters and state filing rules still need source-specific permission or 2028 official guidance.
- Candidate and filing records remain non-publishable until official, current state materials are verified.
- No live Cloudflare Access tenant or staging browser walkthrough has been completed.
- The xAI integration and evaluation harness are implemented, but no project API key has been configured or used for a live request.

- [Owner-approved synthetic Grok proof runner](scripts/run-grok-proof.sh) — local-only; prompts for a hidden xAI key and explicit cost approval before sending any request.
## Application demo plan

Latest full CI, deterministic Grok dry-run and headless browser evidence: [CI #47773082182](https://github.com/MZU1/senate-2026-polling/actions/runs/47773082182). Its 90-day artifact contains desktop/mobile screenshots of the interactive state map, reviewer offline guard, browser video and the network-free evaluation report.

- [Demo architecture and evidence map](docs/grok-for-builders-demo-architecture.md) — separates local UI, CI-backed engineering proof and optional live Grok evaluation.


The application strategy is local-first: no public launch, production deployment or cloud staging is required to demonstrate the project. See the [local synthetic demo recording checklist](docs/local-synthetic-demo-recording-checklist.md), [Grok for Builders demo script](docs/grok-for-builders-demo-script.md), [final demo and submission runbook](docs/grok-for-builders-final-demo-and-submission-runbook.md) and [application evidence index](docs/grok-for-builders-application-index.md). Live xAI API testing remains optional, requires separate owner approval and must use synthetic evidence only unless exact source rights are documented.

## Safe synthetic demo mode

Run the election UI locally with the offline fixtures by starting Vite from the `web` directory:

```bash
cd web
VITE_SYNTHETIC_REVIEW_MODE=true npm run dev
```

For a static build, use `VITE_SYNTHETIC_REVIEW_MODE=true npm run build` from `web`. Dedicated unit tests cover mode parsing, denial of polling API fetches in synthetic mode, and denial of Grok submissions. In this mode the election UI does not call the polling API and the live Grok analysis action is disabled. Every fixture uses invented names and percentages, reserved `.example` source links, an explicit synthetic status and no claimed reuse-rights scopes. The persistent election banner reads `SYNTHETIC TEST DATA — NOT REAL POLLING · LOCAL DEMO`.

The reviewer console is a separate route. In offline synthetic mode it now skips all reviewer API reads/writes, disables refresh and decisions, and shows an explicit offline guard. This is a client-side demo safeguard, not a live database-isolation or access-control claim. Actual reviewer workflow behavior is supported by the passing PostgreSQL and authenticated reviewer HTTP CI evidence.

The fixture integrity checks run as part of `npm test` through `npm run test:synthetic-poll-fixtures`.

When a live provider check is explicitly approved, run `bash scripts/run-grok-proof.sh smoke` for one minimal request or `bash scripts/run-grok-proof.sh evaluate` for the seven-case synthetic evaluation. The script prompts for the API key without echoing it and requires typing `YES` before any billable request. If approval is not given, no request is sent. Live output is saved under the ignored `.local-evidence/` folder.

## Getting started

Requirements: a current Node.js LTS release and npm. PostgreSQL 16 is used by the integration-test workflow.

```bash
npm install
npm test
npm run typecheck
```

The PostgreSQL and authenticated HTTP integration tests use `TEST_DATABASE_URL`. When that variable is not configured, the local integration tests may skip; the GitHub Actions workflow runs them against an isolated PostgreSQL 16 service/database.

For environment variables, migrations, Cloudflare Access, secrets, rollback and staging acceptance, see [the staging runbook](docs/staging-runbook-2028.md).

## Grok commands

These commands are opt-in and are not run automatically by CI:

- `npm run grok:smoke-test` — sends one synthetic connectivity prompt to xAI.
- `npm run grok:evaluate` — sends the synthetic model-evaluation cases to xAI, reusing the production prompt builder.
- `npm run test:grok-evaluation-dry-run` — validates the evaluation prompts and case isolation without any network request; this dry-run is part of `npm test`.

The live commands require a server-side `XAI_API_KEY`. Do not configure or use the key until the project owner explicitly approves the live API calls. The evaluation harness sets `store:false`, enables no tools, records the model ID and prompt hash, and requires human review of completed answers.

## Project documentation

| Document | Purpose |
|---|---|
| [Application evidence index](docs/grok-for-builders-application-index.md) | Consolidated application packet, CI evidence and limitations |
| [Internal readiness gate](docs/grok-for-builders-readiness-gate.md) | Hard requirements before recommending submission |
| [Application brief](docs/grok-for-builders-application-brief.md) | Product proposition, architecture and technical safeguards |
| [Demo script](docs/grok-for-builders-demo-script.md) | Reproducible walkthrough and evidence points |
| [Grok usage and feedback plan](docs/grok-for-builders-usage-and-feedback-plan.md) | Evaluation metrics and feedback loop |
| [Model selection and evaluation](docs/grok-model-selection-and-evaluation.md) | Baseline model decision and controlled evaluation gates |
| [Source rights audit](docs/polling-source-rights-and-automation-audit-2026-12-06.md) | Source-by-source rights and automation status |
| [Permission outreach template](docs/pollster-permission-outreach.md) | Permission request wording and official contact routes |
| [Polling rights acceptance checklist](docs/polling-rights-permission-acceptance-checklist.md) | Exact evidence, field-level permission scopes and source enablement gate |
| [Source-specific permission email drafts](docs/pollster-permission-email-drafts.md) | Unsent, tailored permission requests for SurveyUSA, Emerson and YouGov |
| [Remaining work and effort estimate](docs/grok-for-builders-remaining-work-estimate.md) | Final owner-side recording and signed-in review steps, with optional work separated |
| [Automated polling ingestion](docs/automated-polling-ingestion.md) | Ingestion workflow and safety gates |
| [Staging runbook](docs/staging-runbook-2028.md) | Staging setup, authentication and acceptance checks |
| [Project roadmap](docs/project-roadmap-2028.md) | Phases, completed work and next steps |

## Contribution and release boundaries

The active working branch is `improve/polling-map-quality`. Changes are being tested there first. Integration into `main` is planned as a reviewed **squash merge** after the application/demo work is accepted by the project owner.

Do not infer production readiness from a passing CI run. No production deployment, public preview, application submission, live xAI API call or source-automation activation is implied by this repository's current state.


### Cloudflare API gateway

Staging-only gateway code, Worker proxy, origin shared-secret gate and Cloudflare WAF rate-limit Terraform are prepared under `infra/cloudflare/`. They are not deployed. The API origin gate remains disabled until the Worker route and matching secret are configured in the correct order. See [the gateway runbook](infra/cloudflare/README.md).
