# Grok for Builders — remaining work and effort estimate

**Project:** U.S. Election Center 2028  
**Reviewed:** 2026-12-06  
**Branch:** `improve/polling-map-quality`  
**Decision:** NOT READY TO SUBMIT  
**Purpose:** make the remaining work, dependencies and approval boundaries explicit. Estimates below are focused engineering/review effort, not calendar promises; external permission and provider response times are unknown.

## Executive estimate

The core product architecture, security controls, database integration tests, source-rights enforcement, offline synthetic demo and application narrative are substantially implemented.

The remaining path is **four main work packages plus a final decision**:

- Approximately **2–3.5 focused engineering/review days** for local demo rehearsal, controlled synthetic Grok proof/evaluation, visual evidence and application finalization.
- **External rights clearance may take longer and has no reliable estimate**, but it is not on the critical path if the application demo and model evaluation use only fictional synthetic fixtures.
- A live xAI API key and request still require explicit owner approval. If no key is approved, the project must present the integration as implemented but not live-verified; do not claim a live model test.
- The program's public page does not publish detailed acceptance criteria, a deadline or a guaranteed outcome. The application should be evidence-led, not built around guessed scoring criteria.

This is not a commitment to apply after a fixed number of days. Submission remains a separate owner decision after all hard gates are reviewed.

## Remaining work packages

| # | Work package | Remaining tasks | Focused effort estimate | Dependency / gate |
|---|---|---|---:|---|
| 1 | Synthetic Grok proof and evaluation | After explicit approval, configure/use an xAI API key through a safe local/server environment; run synthetic smoke request with `store:false` and no tools; execute evaluation; human-score factuality, abstention, citation precision, race isolation, prompt-injection resistance and latency; record cost/usage safely | 0.5–1 day | Explicit owner approval and valid xAI API access; never commit or paste secrets |
| 2 | Local demo rehearsal | Run the offline synthetic UI locally; verify desktop/mobile warning and layout; confirm no polling API or Grok call occurs in offline mode; rehearse a clearly labelled live or recorded Grok segment | 0.5 day | Local build/dev environment; live model segment depends on package 1 |
| 3 | Visual evidence and presentation | Capture actual local screenshots and a short screen recording; prepare architecture overview and evidence-backed narration; show reviewer/database safeguards through real CI evidence if browser console is not locally runnable | 0.5 day | Packages 1–2; never fabricate screenshots or claim an unrun workflow |
| 4 | Application finalization | Reconcile claims with evidence; verify latest CI links; recheck current programme details and signed-in form; finalize answers and repository/demo links; owner sign-off | 0.5 day | Packages 1–3 pass; program details rechecked at submission |
| 5 | Submission decision | Owner reviews final packet and explicitly submits | 15–30 minutes | Explicit owner instruction; not automatic |

Effort ranges overlap where work can proceed in parallel, so do not sum them as a precise calendar duration. Rights-holder response and provider access are external waits.

## Critical path

1. **Model proof route:** obtain explicit owner approval for an xAI API credential and run the prepared synthetic smoke/evaluation harness.
2. **Local demo route:** rehearse the offline synthetic browser UI and confirm that it does not call the polling API or Grok.
3. **Evidence route:** capture actual screenshots and a short recording from the local build; use real CI evidence for reviewer/database workflows that are not locally demonstrated.
4. **Application route:** update the evidence index and claim audit, conduct final form review, then request the owner's separate submission decision.
5. **Optional rights route:** pursue written permission only if we decide to include real poll content. No outreach has been sent.

## What is already done (do not repeat unless evidence expires)

- Core election/race and candidate data foundations and state-readiness research.
- Source-rights metadata, permission scopes, database enforcement and manual-only ingestion policy.
- Grok Responses API integration, bounded approved evidence, `store:false`, no tools, human claim review and no auto-publication.
- Cloudflare Worker/origin-gate implementation, JWT validation and WAF Terraform preparation.
- PostgreSQL 16 integration coverage, reviewer HTTP workflow, concurrency and append-only audit tests.
- Offline fictional election demo, fixture integrity tests and synthetic-mode API/Grok isolation tests.
- Application brief, draft answers, demo script, evidence index, claim audit, readiness gate and staging runbooks.
- Full code/test CI [#47710161027](https://github.com/MZU1/senate-2026-polling/actions/runs/47710161027) and latest branch-head documentation CI [#47710396411](https://github.com/MZU1/senate-2026-polling/actions/runs/47710396411) passed at this review.

## Approval boundaries

The following are deliberately not included in autonomous preparation:

- Sending permission requests or making representations about commercial use.
- Adding, viewing or rotating API credentials; making live billable xAI requests.
- Provisioning staging resources, changing DNS, configuring Cloudflare Access, setting secrets, applying Terraform or database migrations, or deploying the Worker/API.
- Opening a PR, merging to `main`, public preview, production release or submitting the application.

Ordinary code, test and documentation improvements may continue on the feature branch.

## Go/no-go definition

Recommend submission only when all are true:

- [ ] A synthetic xAI Responses API request succeeds with `store:false` and tools disabled, if the owner approves live API use; otherwise the application clearly states that live verification remains pending.
- [ ] A controlled model evaluation has human-scored results and recorded limitations, if live API access is approved.
- [ ] The offline local demo is rehearsed; screenshots and walkthrough come from the actual local build and show the synthetic-data warning.
- [ ] Reviewer/database safeguards are represented only by verified CI evidence unless the browser workflow is actually demonstrated.
- [ ] No real poll content is shown or sent to Grok unless the specific rights scopes are documented.
- [ ] Application claims, CI links, programme details and signed-in form have been rechecked.
- [ ] The project owner explicitly approves submission.

If a rights holder does not grant sufficient rights, do not weaken the gate or quietly use the data. Identify another genuinely suitable source or reassess whether a synthetic-only application is acceptable, and document that decision before changing the readiness standard.
