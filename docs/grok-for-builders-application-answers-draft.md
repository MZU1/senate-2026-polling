# Grok for Builders — draft application answers

**Status:** internal working draft; not submitted.  
**Use:** copy and adapt these answers to the actual signed-in application form after recording the narrated walkthrough and checking the current form fields and terms.  
**Important:** this draft does not claim live production use, user adoption, completed model evaluation or a live xAI API test.

## Project name

U.S. Election Center 2028

## One-line description

An evidence-first U.S. election information platform with an implemented Grok integration for source-cited analysis, while preserving source rights, citation provenance and mandatory human review.

## Short project description

U.S. Election Center 2028 is being built to make U.S. election information easier to inspect and compare without treating every poll, forecast or online source as equally reliable. The platform organizes poll releases with pollster, sponsor, field dates, sample, methodology, source lineage and explicit reuse rights. The server-side Grok integration is implemented to send only a bounded set of eligible evidence records and request a concise election briefing with poll-level citations. The provider call has not yet been live-verified with a project API key. A separate review workflow extracts factual-looking claims and requires a human reviewer to approve or reject them before any claim can be treated as approved. The system does not allow Grok to browse freely, alter the source database, approve its own claims or publish results automatically.

## What problem does it solve?

Election information is fragmented across pollster sites, commissioned releases, state election authorities and party calendars. Poll toplines can be difficult to compare because the field dates, populations, modes, sample sizes, sponsors and methodological limitations are often overlooked. Public access to a poll also does not necessarily mean its data may be automatically collected, stored, redistributed or used in AI analysis.

The project is designed to preserve those distinctions and make the evidence behind an election summary inspectable.

## Why use Grok?

Grok is the primary language-model integration for the election-briefing workflow. The application supplies a closed evidence set selected by deterministic code; it does not ask the model to find polls or decide which sources are legally reusable. The model's role is to explain the supplied evidence, surface disagreement and limitations, and attach exact poll citations to factual statements.

The current configured baseline is `grok-4.7`. Requests use the xAI Responses API, set `store:false` and do not enable tools. The project includes a reproducible synthetic evaluation harness and plans to compare model versions only after a controlled evaluation.

## What is technically distinctive?

- **Evidence-bounded model use:** Grok sees only approved records selected for the requested race.
- **Rights-aware data pipeline:** private rights evidence, explicit use scopes and permission dates are stored separately from source-quality approval.
- **Separate use gates:** public display requires `public_display`; Grok input requires `model_input`; both require `internal_storage`.
- **Citation auditing:** poll IDs are checked against the supplied evidence set and factual sentences are screened for citation coverage.
- **Human review:** Grok claims are stored in a private ledger and rechecked against current same-race poll eligibility before a reviewer can approve them.
- **Transactional auditability:** poll decisions and claim decisions are written with audit events in database transactions; PostgreSQL integration tests exercise concurrency, rollback and append-only audit controls.
- **No automatic publication:** model output is explicitly unapproved until human review.

## How will you evaluate Grok?

The synthetic evaluation set covers conflicting polls, stale evidence, poll-versus-forecast confusion, hostile source metadata, citation discipline, wrong-race isolation, rights isolation and abstention when no eligible evidence exists. The live evaluation harness reuses the production prompt builder, records the model ID and prompt hash, sets `store:false`, enables no tools and reports citation audits and latency. Automated citation checks do not prove semantic support; human review is required for every completed answer.

The network-free dry-run is included in CI. The live evaluation has not yet been executed because no project API key has been configured or approved for use.

## What would you like to gain from Grok for Builders?

- Feedback on evidence-bounded reasoning for contradictory and incomplete polling data.
- Early access to relevant model improvements so the project can run controlled, versioned comparisons.
- Direct technical feedback on citation reliability, abstention and instruction-injection resistance when source material is untrusted.
- A practical feedback loop in which reproducible failures and evaluation results can be reported to the xAI team.

## How will you provide feedback to xAI?

The project will maintain a versioned synthetic evaluation set and, once permitted real evidence is available, a rights-cleared evaluation set. Feedback will include model identifier, prompt version/hash, test case, evidence IDs, output, citation audit, latency/token metadata where available and human assessment. Reports will distinguish model failures from source-data, rights or application-filtering failures. No confidential permission documents or unlicensed poll material will be included in evaluation prompts.

## Current implementation status

- Feature branch: `improve/polling-map-quality`.
- Latest full CI passes the complete test suite, deterministic synthetic Grok evaluation dry-run, PostgreSQL 16 integration, authenticated reviewer HTTP flow, TypeScript, dependency audits, frontend build and headless Chromium desktop/mobile browser acceptance ([run #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949)). The workflow artifact contains screenshots, a browser video and the network-free Grok evaluation report, retained for 90 days.
- The xAI integration and live evaluation scripts are implemented, but no live API request has been made with a project key. Live provider verification and human-scored live model results are optional follow-up evidence, not prerequisites claimed by the application.
- The application demonstration is intentionally local-first; no cloud staging or live Cloudflare Access browser walkthrough is required or claimed. The offline synthetic browser demo has passed automated desktop/mobile acceptance; the prepared narration remains to be recorded by the project owner.
- Scheduled poll ingestion is disabled. No pollster is currently approved for automated retrieval.
- The browser demo and model evaluation use fictional synthetic fixtures only. No real poll content is included or sent to Grok; source-specific reuse permissions remain unresolved for several pollsters and would be required before adding real poll evidence.
- No production release or application submission has occurred.

## Programme information checked on 2026-12-07

The official [Grok for Builders page](https://grok.com/builders) describes the programme as intended for developers and open-source maintainers building with Grok. It lists early access to new models/features, an Ultra subscription and a direct line to the Grok team. It does not publish a detailed selection rubric, deadline or requirement to complete a paid live API test. The application must not claim or infer unpublished selection criteria.

## Useful links

- [Repository branch](https://github.com/MZU1/senate-2026-polling/tree/improve/polling-map-quality)
- [Application evidence index](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-index.md)
- [Application brief](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-brief.md)
- [Demo architecture and evidence map](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-demo-architecture.md)
- [Owner-approved local Grok proof runner](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/scripts/run-grok-proof.sh)
- [Human evaluation scorecard template](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-evaluation-human-review-scorecard-template.md)
- [Final demo and submission runbook](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-final-demo-and-submission-runbook.md)
- [Local synthetic demo recording checklist](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/local-synthetic-demo-recording-checklist.md)
- [Demo script](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-demo-script.md)
- [Internal readiness gate](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-readiness-gate.md)
- [Grok usage and feedback plan](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-usage-and-feedback-plan.md)
- [Polling rights acceptance checklist](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/polling-rights-permission-acceptance-checklist.md)
- [Source-specific permission email drafts](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/pollster-permission-email-drafts.md)

**Submission rule:** the technical evidence package is ready for owner handoff. Submit only after the owner has reviewed the narrated recording, checked the signed-in form and terms, and personally approved the final answers. This draft is not submitted.
