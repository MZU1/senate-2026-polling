# Grok for Builders — final remaining work and effort estimate

**Project:** U.S. Election Center 2028  
**Reviewed:** 2026-12-07  
**Branch:** improve/polling-map-quality  
**Decision:** engineering evidence assembled; owner presentation and signed-in review remain  
**Purpose:** distinguish work already completed from the small set of owner-side tasks that cannot be honestly completed from the repository alone.

## Executive estimate

The core product architecture, security controls, database integration tests, source-rights enforcement, offline synthetic demo and application narrative are implemented and covered by CI. The latest full verification, including desktop/mobile browser acceptance, passed in [CI #47776178082](https://github.com/MZU1/senate-2026-polling/actions/runs/47776178082).

The remaining owner-side work is approximately **30–45 focused minutes**, mainly to listen to/review the supplied 4:55 synthetic narration, rehearse the interactive map, and personally review the signed-in application form and terms. This is an estimate, not a time promise.

A live xAI API key, paid request and human-scored live model evaluation are optional. They are not hard application gates. No key is configured; no live request has been made; no live model-quality score is claimed.

External source-rights clearance may take longer, but it is not on the critical path while the application demo and evidence remain synthetic-only. Do not use real poll content without the exact rights required for the intended use.

## Completed by this preparation

| Work package | Result |
|---|---|
| Engineering quality and CI | Full CI #47717070949 passed, including tests, PostgreSQL 16 integration, authenticated reviewer HTTP flow, type checks, audits, frontend build and headless browser acceptance |
| Browser evidence | Actual desktop/mobile screenshots, reviewer offline-guard screenshot and browser video captured in the CI artifact |
| Synthetic demo isolation | Fictional fixtures, visible warning, no polling API calls and disabled live Grok action verified in browser acceptance |
| Grok implementation and evaluation harness | Implemented and tested; network-free evaluation dry-run is part of CI; live provider behavior remains explicitly unverified |
| Reviewer/database safeguards | Backed by PostgreSQL and signed-JWT HTTP integration evidence; not described as a deployed production environment |
| Application packet | Brief, draft answers, demo script, feedback plan, architecture, evidence index, claim audit and final presentation runbook assembled |
| Programme-page check | Public Grok for Builders page checked on 2026-12-07; draft does not claim unpublished requirements or acceptance criteria |

## Remaining owner-side actions

| # | Action | Estimate | What counts as complete |
|---|---|---:|---|
| 1 | Review final demo and narration | 10–15 min | Listen to the supplied 4:55 synthetic TTS asset, rehearse state selection/zoom/pan and confirm the synthetic-data warning remains visible |
| 2 | Signed-in application form review | 10–15 min | Current fields and terms are checked; every answer is reconciled with the claim audit; no unsupported claim is added |
| 3 | Submission decision | 5 min | The owner personally decides whether to submit; application remains unsubmitted until that action |

These actions require the owner's local browser/session and personal review. Repository work cannot honestly produce a recording of the user's local browser or inspect a private signed-in form without that review.

## Optional—not on the critical path

- Configure a project xAI API key and run the synthetic smoke/evaluation harness.
- Human-score live provider outputs using the prepared scorecard.
- Obtain real-source permission if real poll content is later needed.
- Activate cloud staging, Worker, DNS or Cloudflare Access only if a later demo/product need justifies it and separate approval is given.

## Key evidence and links

- [Latest full CI and browser evidence — #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949)
- [Earlier browser acceptance checkpoint — #47716747073](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073)
- [Final demo and submission runbook](grok-for-builders-final-demo-and-submission-runbook.md)
- [Application evidence index](grok-for-builders-application-index.md)
- [Evidence-backed claim audit](grok-for-builders-application-claim-audit.md)
- [Internal readiness gate](grok-for-builders-readiness-gate.md)
- [Draft application answers](grok-for-builders-application-answers-draft.md)

## Approval boundaries

This preparation does not include sending source-permission requests, adding or using API credentials, making billable provider calls, provisioning staging, changing DNS, configuring secrets, applying Terraform or database migrations, opening a PR, merging to main, deploying, publishing a preview or submitting the application.

Ordinary documentation, code and test improvements may continue on the authorized feature branch.
