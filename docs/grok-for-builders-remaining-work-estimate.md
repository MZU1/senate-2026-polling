# Grok for Builders — remaining work and effort estimate

**Project:** U.S. Election Center 2028  
**Reviewed:** 2026-12-06  
**Branch:** `improve/polling-map-quality`  
**Decision:** NOT READY TO SUBMIT  
**Purpose:** make the remaining work, dependencies and approval boundaries explicit. Estimates below are focused engineering/review effort, not calendar promises; external permission and provider response times are unknown.

## Executive estimate

The core product architecture, security controls, database integration tests, source-rights enforcement, offline synthetic demo and application narrative are substantially implemented.

The remaining path is **four main work packages plus a final decision**:

- Approximately **1.5–3 focused engineering/review days** for the owner-approved synthetic Grok proof/evaluation, final local rehearsal/narration and application review. The headless browser acceptance, screenshots and browser video are now complete in CI.
- **External rights clearance may take longer and has no reliable estimate**, but it is not on the critical path if the application demo and model evaluation use only fictional synthetic fixtures.
- A live xAI API key and request still require explicit owner approval. If no key is approved, the project must present the integration as implemented but not live-verified; do not claim a live model test.
- The program's public page does not publish detailed acceptance criteria, a deadline or a guaranteed outcome. The application should be evidence-led, not built around guessed scoring criteria.

This is not a commitment to apply after a fixed number of days. Submission remains a separate owner decision after all hard gates are reviewed.

## Remaining work packages

| # | Work package | Remaining tasks | Focused effort estimate | Dependency / gate |
|---|---|---|---:|---|
The manual-only [Grok synthetic API proof workflow](https://github.com/MZU1/senate-2026-polling/actions/workflows/grok-synthetic-proof.yml) is prepared; it requires an owner-added XAI_API_KEY Actions secret and an explicit billable-request confirmation at dispatch.

| 1 | Synthetic Grok proof and evaluation | After explicit approval, configure/use an xAI API key through a safe local/server environment; run synthetic smoke request with `store:false` and no tools; execute evaluation; human-score factuality, abstention, citation precision, race isolation, prompt-injection resistance and latency; record cost/usage safely | 0.5–1 day | Explicit owner approval and valid xAI API access; never commit or paste secrets |
| 2 | Local demo rehearsal | Review the passing headless Chromium evidence; do one final manual check of the local synthetic UI if a local checkout is available; confirm the warning and rehearse a clearly labelled live or not-live-verified Grok segment | 0.25–0.5 day | Browser CI already passed; live model segment depends on package 1 |
| 3 | Visual evidence and presentation | Use the actual CI screenshots/browser video already captured; prepare and record the short narrated architecture/evidence walkthrough; show reviewer/database safeguards through real CI evidence | 0.25–0.5 day | Browser visual artifacts already exist in CI #47715289415 (90-day artifact retention); do not fabricate screenshots or claim an unrun workflow |
| 4 | Application finalization | Reconcile claims with evidence; verify latest CI links; recheck current programme details and signed-in form; finalize answers and repository/demo links; owner sign-off | 0.5 day | Packages 1–3 pass; program details rechecked at submission |
| 5 | Submission decision | Owner reviews final packet and explicitly submits | 15–30 minutes | Explicit owner instruction; not automatic |

Effort ranges overlap where work can proceed in parallel, so do not sum them as a precise calendar duration. The estimate assumes provider access can be obtained when approved; without an API key, live proof/evaluation remains blocked rather than silently counted as complete. Rights-holder response is not on the critical path for synthetic-only demo and evaluation.

## Critical path

1. **Model proof route:** obtain explicit owner approval for an xAI API credential and run the prepared synthetic smoke/evaluation harness.
2. **Local demo route:** rehearse the offline synthetic browser UI and confirm that it does not call the polling API or Grok.
3. **Evidence route:** use the actual desktop/mobile screenshots and browser video already captured in CI #47715289415; record the short narrated architecture/evidence walkthrough; use CI evidence for reviewer/database workflows that are not locally demonstrated.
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
- Full code/test, deterministic Grok dry-run and headless browser CI [#47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415) passed; its screenshots/video/evaluation artifact is retained for 90 days.

## Approval boundaries

The following are deliberately not included in autonomous preparation:

- Sending permission requests or making representations about commercial use.
- Adding, viewing or rotating API credentials; making live billable xAI requests.
- Provisioning staging resources, changing DNS, configuring Cloudflare Access, setting secrets, applying Terraform or database migrations, or deploying the Worker/API.
- Opening a PR, merging to `main`, public preview, production release or submitting the application.

Ordinary code, test and documentation improvements may continue on the feature branch.

## Go/no-go definition

Recommend submission only when all are true:

- [ ] An owner-approved synthetic xAI Responses API request succeeds with `store:false` and tools disabled; do not submit while live provider behavior remains unverified.
- [ ] A controlled model evaluation is completed with human-scored results and recorded limitations.
- [ ] The offline local demo is manually rehearsed and a short narrated architecture/evidence walkthrough is recorded; use the existing CI screenshots/browser video as visual evidence.
- [ ] Reviewer/database safeguards are represented only by verified CI evidence unless the browser workflow is actually demonstrated.
- [ ] No real poll content is shown or sent to Grok unless the specific rights scopes are documented.
- [ ] Application claims, CI links, programme details and signed-in form have been rechecked.
- [ ] The project owner explicitly approves submission.

If a rights holder does not grant sufficient rights, do not weaken the gate or quietly use the data. Identify another genuinely suitable source or reassess whether a synthetic-only application is acceptable, and document that decision before changing the readiness standard.
