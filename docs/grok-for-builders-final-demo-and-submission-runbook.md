# Grok for Builders — final demo and submission runbook

**Project:** U.S. Election Center 2028  
**Reviewed:** 2026-12-07  
**Working branch:** improve/polling-map-quality  
**Disposition:** interactive state map and synthetic narration asset prepared; ready for owner review and signed-in form check; not submitted

## Purpose and truthful status

This is the final presentation handoff for a local-first application. It turns the existing CI evidence and application packet into a short, coherent demonstration without requiring a public launch, cloud staging, a paid xAI API key or a live provider request.

The three evidence levels must remain distinct:

1. **Implemented:** the Grok Responses API integration, evidence eligibility checks, source-rights gates, claim-review workflow and evaluation harness are present in the feature branch.
2. **Automated verification:** CI verifies the code paths, network-free evaluation dry-run, PostgreSQL transactions, reviewer HTTP workflow and offline browser behavior.
3. **Not live-verified:** no project xAI API key has been configured and no live Grok request or model-quality score has been produced.

Do not describe level 1 or 2 as level 3. The absence of a live provider call is a disclosed limitation, not a blocker for this application package.

## Evidence to use

- **Latest full code/test and browser CI:** [run #47776178082](https://github.com/MZU1/senate-2026-polling/actions/runs/47776178082), on branch commit 1e7ce5bf645a0162dd7002c17b17edac35523649. The run passed.
- **Browser demo evidence:** [run #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949). Use its actual CI artifact for desktop/mobile screenshots, the reviewer offline-guard screenshot and a brief automated browser capture (about three seconds, not a narrated walkthrough). Check the artifact's expiry before relying on it; GitHub workflow artifacts are time-limited.
- **Previous browser acceptance checkpoint:** [run #47716747073](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073).
- **Source-rights and prompt-injection verification:** [run #47698866015](https://github.com/MZU1/senate-2026-polling/actions/runs/47698866015).
- **PostgreSQL and authenticated reviewer HTTP evidence:** [run #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949).

The latest full CI run is the primary link. It passed the full test suite, type check, dependency audits, frontend build and Chromium browser acceptance, including direct SVG-path state selection, zoom/reset, quick-select, desktop/mobile overflow, zero API requests and zero uncaught browser errors. Its 90-day artifact contains fresh desktop/mobile screenshots and a short browser capture. Older links are supporting history, not substitutes for the latest run.

## Interactive map implementation

The state map uses state outlines derived from the `us-atlas` Census cartographic boundary dataset (2017 edition), redistributed under ISC. It includes the 50 states and DC; Alaska and Hawaii are inset. State geography is a locator layer, not a 2028 congressional district map. The component includes click/keyboard selection, zoom buttons, wheel zoom, drag pan, touch pinch zoom, reset and state quick-select controls. The latest browser acceptance explicitly clicks California and Arizona SVG paths and verifies the selected state changes. It displays poll counts only for matching supplied state/district geography IDs and never converts synthetic percentages into a partisan map colour.

## Visual evidence review

The downloaded CI artifact from run #47776178082 was inspected: the 1440px desktop screenshot shows the full map and selected New Hampshire panel; the 390px mobile screenshot shows the responsive map and state quick-select strip. Both display the persistent synthetic-data banner and readable fictional poll labels; the reviewer screenshot explicitly states that the API is disabled and no review data is loaded. The mobile page is vertically long but has no horizontal overflow in the automated 390px acceptance. The interactive state map now renders all 50 states and DC from the Census-derived us-atlas state geometry. It supports state selection, keyboard access, wheel zoom, drag pan, touch pinch zoom, reset controls and a quick-select state strip. It uses neutral map fills: selection is highlighted, but no partisan lean or outcome is inferred. State-level poll counts are shown only when matching records are present; synthetic records are explicitly labelled. Congressional district boundaries remain intentionally absent pending confirmation of 121st Congress geography.

## Four-to-five-minute narrated walkthrough

The word-for-word voice-over is maintained in [the final narration script](grok-for-builders-final-voiceover-script.md). A 4:55 English (US) synthetic text-to-speech MP3 has been regenerated, normalized and supplied alongside this handoff. It is a finished narration asset, but it must be disclosed as synthetic; it is not a human voice recording.

Use the actual local synthetic build for the product portion and the GitHub Actions run page/artifacts for engineering proof. The reviewed screenshots show a clear synthetic-data banner and a polished responsive dark interface. The map is now an implemented interactive state-level map. Do not claim that congressional district or county-level maps are implemented; those remain gated on authoritative 121st Congress geography and validated source data. Keep the synthetic warning visible whenever fixture data is on screen.

### 0:00–0:40 — Product and problem

**Show:** the election overview and President/Senate/House selector in the local synthetic build. Select Arizona, zoom in, pan, reset, then select New Hampshire. Show the selected-state details and the state quick-select strip. Explain that neutral fills avoid implying an unverified party advantage. Keep the persistent synthetic-data banner visible.

**Narration:**

“U.S. Election Center 2028 is an evidence-first election information project. Polling, forecasts, candidate filings and election administration rules are often mixed together, even though they are different kinds of evidence. This project is designed to keep those records distinct and make it possible to inspect where an analysis came from.”

### 0:40–1:20 — Traceable evidence and rights

**Show:** a fictional poll card and its source/methodology fields. Point out the synthetic banner and .example source URL.

**Narration:**

“This screen is running entirely on fictional demonstration fixtures, not real polling. In the underlying data model, source provenance, source quality, reuse rights and human approval are separate. A public webpage or feed is not automatically treated as permission to store, republish or send the content to a model. Records without the required rights remain excluded.”

### 1:20–2:10 — Grok integration

**Show:** the integration architecture and relevant repository code. Then show the passing network-free Grok evaluation dry-run in the latest CI evidence.

**Narration:**

“Grok is the intended synthesis layer. The implemented server-side integration selects a bounded set of eligible evidence records for a race and builds a briefing request with exact poll references. The request path disables tools and sets storage off. The model cannot browse for its own evidence, change the database, approve its own claims or publish an answer. The integration and evaluation harness are implemented and covered by automated checks. A live xAI request has not been run, so this demo does not claim live provider verification or model-quality results.”

### 2:10–3:10 — Human review and database safeguards

**Show:** the passing CI job/logs for the authenticated reviewer HTTP workflow and PostgreSQL integration tests. Do not present the offline reviewer page as a functioning live review queue.

**Narration:**

“Factual-looking claims from a briefing enter a separate review process. Approval is an explicit human decision with a reason and an audit event. The automated integration tests verify authenticated reviewer access, transactional approval, stale concurrent decisions, rollback behavior and append-only audit history. This is database-backed integration-test evidence, not a claim that a production reviewer console is deployed.”

### 3:10–4:05 — Safety, limitations and data governance

**Show:** the source-rights audit, the claim audit and the roadmap.

**Narration:**

“The project intentionally separates technical readiness from permission to publish data. Real polling sources remain manual or blocked unless the specific use rights are documented. Scheduled ingestion is disabled, source permissions are not assumed, and the 2028 election dataset is not represented as complete. The current demo is synthetic by design.”

### 4:05–4:45 — Why Grok for Builders

**Show:** the usage and feedback plan and the evaluation scorecard template.

**Narration:**

“We want to use Grok to explain conflicting and incomplete election evidence while remaining disciplined about citations and uncertainty. Our evaluation plan focuses on citation integrity, abstention when evidence is missing, race isolation, prompt-injection resistance and rights isolation. We would use early model access and direct feedback to run reproducible comparisons and report concrete failure cases to the Grok team.”

### 4:45–5:00 — Close

**Narration:**

“The goal is not to make the model the source of truth. It is to make model-assisted analysis more traceable, bounded and accountable. U.S. Election Center 2028 is being prepared as a demonstrable engineering project; public deployment and real-data publication remain separate future decisions.”

## Recording checklist

- [ ] Start the local frontend from web with VITE_SYNTHETIC_REVIEW_MODE=true npm run dev.
- [ ] Confirm the persistent SYNTHETIC TEST DATA — NOT REAL POLLING warning is visible.
- [ ] Confirm the synthetic poll cards use fictional identities and reserved .example links.
- [ ] Confirm the live Grok action is disabled in the offline UI.
- [ ] Use CI, not the offline reviewer screen, to substantiate authenticated reviewer and PostgreSQL behavior.
- [ ] Show the latest successful CI run and its actual screenshots/video artifact.
- [ ] Keep the branch/commit and run ID visible in the evidence notes.
- [ ] Do not show credentials, tokens, private reviewer data, secrets or private source-permission documents.
- [ ] Do not add a mock Grok response and describe it as a real provider response.
- [x] Generate and listen-check the 4:55 synthetic TTS narration MP3; it is supplied separately from the repository.
- [ ] Owner reviews the MP3 and confirms whether synthetic narration is acceptable for the application, or records a human voice-over instead.

## Final application form review

The public [Grok for Builders page](https://grok.com/builders) was checked on 2026-12-07. It describes the programme as intended for developers and open-source maintainers building with Grok; the public benefits are early access to models/features, an Ultra subscription and a direct line to the team. The page does not publish a detailed acceptance rubric, a live-API prerequisite, a deadline or a guaranteed outcome. Do not invent any of those.

Before using the signed-in form:

- [ ] Open the official programme page and confirm the current form fields and terms.
- [ ] Use the project name and concise descriptions from grok-for-builders-application-answers-draft.md.
- [ ] Link the repository branch and evidence index; make clear the work is in active development and not yet a production election service.
- [ ] State that Grok integration is implemented and CI-tested, while live xAI provider behavior has not been verified.
- [ ] State that the UI demo uses fictional fixtures and that real source rights/automated ingestion remain gated.
- [ ] Do not claim real users, adoption, revenue, live data coverage, production deployment, live model results or completed human-scored evaluation.
- [ ] Check every factual statement against the application claim audit.
- [ ] Review the final answers and terms personally before submission.

## Decision and boundaries

**Current handoff:** the interactive state map and synthetic narration asset are prepared. The owner still needs to review the narration/demo and the signed-in form/terms. The application has not been submitted.

A paid/live xAI API test is optional and is not a hard gate. No API key is configured or used. No public deployment, staging activation, source permission outreach, PR, squash merge, main update or application submission is performed by this runbook.
