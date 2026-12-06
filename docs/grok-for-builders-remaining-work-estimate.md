# Grok for Builders — remaining work and effort estimate

**Project:** U.S. Election Center 2028  
**Reviewed:** 2026-12-06  
**Branch:** `improve/polling-map-quality`  
**Decision:** NOT READY TO SUBMIT  
**Purpose:** make the remaining work, dependencies and approval boundaries explicit. Estimates below are focused engineering/review effort, not calendar promises; external permission and provider response times are unknown.

## Executive estimate

The core product architecture, security controls, database integration tests, source-rights enforcement, offline synthetic demo and application narrative are substantially implemented.

The remaining path is **five main work packages plus a final decision**:

- Approximately **2.5–4.5 focused engineering/review days** once the required credentials, permissions and staging approvals are available.
- **External rights clearance may take longer and has no reliable estimate.** This is the least predictable dependency.
- If the owner cannot or does not want to activate staging or provide a live xAI API key, those proof points remain blocked; they must not be represented as completed.
- The program's public page does not publish detailed acceptance criteria, a deadline or a guaranteed outcome. The application should be evidence-led, not built around guessed scoring criteria.

This is not a commitment to apply after a fixed number of days. Submission remains a separate owner decision after all hard gates are reviewed.

## Remaining work packages

| # | Work package | Remaining tasks | Focused effort estimate | Dependency / gate |
|---|---|---|---:|---|
| 1 | Source rights | Send one or more reviewed permission requests; resolve internal storage and third-party Grok inference explicitly; record the grant, fields, attribution, retention and evidence; test allow/deny paths | 0.5–1 day project work, plus unknown external wait | Owner confirms sender/contact and commercial intent; rights holder must grant sufficient scope |
| 2 | Live Grok proof and evaluation | Owner-approved API key in secret manager; one synthetic smoke request with `store:false` and no tools; run controlled evaluation; human-score factuality, abstention, citation precision, race isolation, prompt-injection resistance and latency; record cost/usage safely | 0.5–1 day | Explicit owner approval and valid xAI API access; never commit or paste secrets |
| 3 | Isolated staging | Confirm host/plan and disposable DB; configure staging-only secrets; provision Cloudflare Access and Worker; review/import existing WAF ruleset; apply staging-only migrations; block direct-origin bypass; verify health and rate limits | 0.5–1.5 days | Explicit approval to provision, configure secrets, apply Terraform/migrations and deploy |
| 4 | Browser acceptance and demo evidence | Test desktop/mobile; login and reviewer allowlist; reviewer queue and decisions; origin bypass; public/private rights isolation; synthetic fixtures; controlled Grok path; capture screenshots and short walkthrough | 0.5 day | Package 2 and 3; synthetic-only reviewer DB must be isolated |
| 5 | Application finalization | Reconcile all claims with evidence; verify latest CI links; review current signed-in form and eligibility fields; final answer copy; verify repository and demo links; owner sign-off | 0.5 day | Packages 1–4 pass; program details rechecked at submission |
| 6 | Submission decision | Owner reviews final packet and explicitly submits | 15–30 minutes | Explicit owner instruction; not automatic |

Effort ranges overlap where work can proceed in parallel, so do not sum them as a precise calendar duration. Rights-holder response and provider access are external waits.

## Critical path

1. **Rights route:** choose a source with a realistic path to explicit storage + third-party inference permission. SurveyUSA is a clarification-first candidate; Emerson is a direct permission request; YouGov needs especially explicit wording on inference and automation. No outreach has been sent.
2. **Live model route:** obtain an owner-approved xAI API credential and run the already-prepared synthetic smoke/evaluation harness.
3. **Staging route:** only after explicit approval, activate isolated infrastructure and perform the preflight in `staging-preflight-execution-sheet-2028.md`.
4. **Evidence route:** capture actual screenshots and a short recording from the accepted staging build, never from an imagined or unverified deployment.
5. **Application route:** update the evidence index and claim audit, conduct final form review, then request the owner's separate submission decision.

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

- [ ] One real poll source has reviewed evidence for internal storage and third-party Grok inference; public display is separately scoped if shown.
- [ ] A real xAI Responses API request succeeds with synthetic or rights-cleared evidence, `store:false`, and tools disabled.
- [ ] A controlled model evaluation has human-scored results and recorded limitations.
- [ ] Isolated staging passes the preflight and browser acceptance; direct-origin bypass is blocked and reviewer data is synthetic-only.
- [ ] Screenshots and walkthrough come from that accepted build.
- [ ] Application claims, CI links, program details and signed-in form have been rechecked.
- [ ] The project owner explicitly approves submission.

If a rights holder does not grant sufficient rights, do not weaken the gate or quietly use the data. Identify another genuinely suitable source or reassess whether a synthetic-only application is acceptable, and document that decision before changing the readiness standard.
