# Grok for Builders — product demo script

**Target length:** 4–5 minutes  
**Audience:** xAI / Grok for Builders reviewers  
**Status:** rehearsal script for a local-first, synthetic-only demonstration. A cloud staging environment is not required. Record only after the local browser rehearsal and synthetic-data labelling have been checked.

## Before recording

- Prefer the local synthetic demo. Do not create or deploy a cloud staging environment solely for the application.
- Use synthetic poll records or records with documented reuse permission.
- Do not display API keys, reviewer tokens, private reviewer email addresses, raw payloads or internal secrets.
- If a live synthetic model segment is approved, use `bash scripts/run-grok-proof.sh smoke` or `bash scripts/run-grok-proof.sh evaluate`; do not paste credentials into the recording environment.
- Confirm the current Grok model and API behavior. The UI's offline synthetic mode does not call Grok; show a live Grok response only after a separately approved synthetic API test. Otherwise label any example as a mock/recorded fixture.
- Make sure every on-screen record has an explicit provenance and rights status.
- For a local fixture-based demo, run `cd web && VITE_SYNTHETIC_REVIEW_MODE=true npm run dev`; for a static fixture build, run `VITE_SYNTHETIC_REVIEW_MODE=true npm run build` from `web`. This selects bundled, offline fictional poll fixtures, skips the polling API entirely and disables live Grok requests; it is not merely a banner. The pure mode-policy tests are included in the root `npm test` suite. The reviewer console currently needs a separate API/database workflow; do not imply it is covered by the offline UI mode. If it is not run locally, present the actual passing HTTP/PostgreSQL CI evidence for the reviewer workflow instead. Confirm the synthetic warning is visible at desktop and mobile widths.
- Keep production and public-release controls untouched.

## 0:00–0:35 — The problem

**Show:** the election overview and President/Senate/House selector. The Senate map panel is currently labelled as in preparation; do not claim a finished interactive state map. If the demo uses fixtures, the persistent synthetic-data banner must be visible before any data is shown. Do not imply that the current build has live 2028 polling.

**Say:**  
“Election data is scattered across pollsters, state election authorities, candidate filings and party calendars. The hard part is not just summarizing information. It is keeping polls, forecasts, candidate registration, ballot access, source rights and AI-generated interpretation separate. This project makes those distinctions explicit.”

## 0:35–1:15 — Traceable evidence

**Show:** one synthetic Senate race and its fictional poll evidence card. Keep the persistent synthetic-data warning visible.

**Say:**  
“Every poll is a structured record with its source, field dates, sample and methodology details, retrieval provenance, source licence and independent review status. Public availability is not treated as permission to republish. If rights are unknown, the record stays out of the public evidence set.”

**Demonstrate:** inspect the fixture's fictional pollster, field dates, methodology and reserved `.example` source URL. Explain how the production evidence model keeps provenance, source rights and human review separate. Do not imply this fixture is a real poll or has real-world reuse permission.

## 1:15–2:10 — Grok briefing

**Show:** the Grok integration architecture and evaluation evidence alongside the offline election UI. The current synthetic browser mode intentionally disables live Grok requests.

**Say:**  
“Grok is the intended synthesis layer. The implemented server-side request path is designed to send a bounded set of eligible evidence records and request a concise briefing with exact poll references. It is not allowed to browse freely, write to the database, approve its own claims or publish the answer. The provider call is not live-verified in this demo unless we show a separately approved synthetic API result.”

**Demonstrate:** show the Grok request path in the repository and the network-free evaluation dry-run. If a separate live synthetic API test has been approved and completed, show its real output and model ID as a distinct, clearly labelled segment. Otherwise say plainly that the provider call has not yet been live-verified; do not insert a mock answer as though it came from Grok.

## 2:10–3:10 — Human review gate

**Show:** the reviewer workflow's passing DB-backed HTTP/PostgreSQL CI evidence. The offline election UI does not connect to the private reviewer console. Do not show actual reviewer records or simulate a decision in the browser demo.

**Say:**  
“The implemented workflow is designed to place generated factual claims into a separate private queue. A reviewer sees the exact claim, the evidence snapshot and the poll IDs. The claim is not approved just because Grok supplied a citation.”

**Demonstrate:** show the actual passing integration-test result proving authenticated queue access, approval persistence and audit reason. Explain that this is automated integration evidence, not a live browser reviewer walkthrough.

## 3:10–4:00 — Database integrity

**Show:** a prepared test scenario or CI evidence page.

**Say:**  
“The tested review path commits the review decision and audit event together. Concurrent reviewers cannot overwrite a stale decision. If a cited poll is revoked, loses its licence clearance or belongs to another race, claim approval is blocked. The application runtime role cannot rewrite audit history or disable the audit trigger.”

**Demonstrate:** show the passing PostgreSQL CI evidence, not a destructive live database operation.

## 4:00–4:40 — Honest status and roadmap

**Show:** project roadmap and source-rights status, plus the explicit local-first/no-public-launch scope.

**Say:**  
“We are intentionally not claiming that every 2028 poll or state filing rule is already verified. Some sources remain discovery-only pending permission, and state-specific candidate-access records remain non-publishable until official guidance is confirmed. The integration is implemented and CI-tested; a live provider check is optional and has not been run. The remaining presentation actions are the owner-recorded narration and signed-in form review. A public launch or production environment is a separate decision after any programme response.”

## 4:40–5:00 — Why Grok for Builders

**Show:** the Grok usage and feedback plan.

**Say:**
“Grok is the core synthesis layer, and we want to evaluate new model versions against a reproducible set of election scenarios. We measure citation integrity, abstention when evidence is missing, race isolation and source-rights isolation. We want to give the Grok team useful, reproducible feedback rather than simply asking for access.”

## Suggested closing

“U.S. Election Center 2028 demonstrates a practical way to use Grok for election analysis while preserving traceable evidence, source rights, human accountability and reproducible verification. The model helps explain the evidence; it does not replace the evidence or the reviewer.”

## Evidence links to show

- [Headless Chromium local synthetic demo screenshots and browser acceptance of the interactive state map — latest CI run pending](https://github.com/MZU1/senate-2026-polling/actions/runs/47717070949)
- [Latest full code/test, deterministic Grok dry-run and browser acceptance — CI #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073)
- [Earlier full CI run #464](https://github.com/MZU1/senate-2026-polling/actions/runs/47695256429)
- [Rights-scope migration and full verification CI #e917](https://github.com/MZU1/senate-2026-polling/actions/runs/47698660865)
- [Prompt-injection and rights-scope CI #669](https://github.com/MZU1/senate-2026-polling/actions/runs/47698866015)
- [Synthetic evaluation dry-run and full verification CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693)
- [Synthetic demo isolation and fixture-integrity full CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47707490803)
- [Earlier branch-head documentation checkpoint CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47707626579)
- [PostgreSQL Grok claim concurrency tests — run #421](https://github.com/MZU1/senate-2026-polling/actions/runs/47688859572)
- [Authenticated reviewer HTTP integration — full CI run #464](https://github.com/MZU1/senate-2026-polling/actions/runs/47695256429)
- [Staging runbook](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-runbook-2028.md)
- [Synthetic staging acceptance fixture](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-acceptance-fixture-2028.md)
- [Application brief](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-brief.md)
- [Grok usage and feedback plan](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-usage-and-feedback-plan.md)


## Demo safety checklist (complete immediately before recording)

- [ ] Build the election UI with `VITE_SYNTHETIC_REVIEW_MODE=true` and confirm the warning is visible at desktop and mobile widths.
- [x] Verify the reviewer route's offline guard: refresh/decisions disabled, no reviewer records loaded and no reviewer API requests. Do not claim that this creates a synthetic database or replaces server-side authorization in a live environment.
- [ ] Confirm every fixture uses fictional names and reserved `.example` source URLs.
- [ ] Confirm the election UI synthetic build makes no polling API request and disables live Grok requests.
- [ ] Confirm the recording contains no reviewer-console data unless a separate disposable synthetic-only local database has been independently verified.
- [ ] Confirm no live polling feed or real 2028 poll is mixed into the fixture dataset.
- [ ] Confirm the Grok segment is labelled either LIVE SYNTHETIC xAI TEST (only after owner approval and recorded evidence) or IMPLEMENTED — NOT LIVE-VERIFIED.
- [ ] Confirm no credentials, JWTs, cookies, database URLs, private rights documents or reviewer personal details appear.
- [ ] Record the exact Git commit, CI run and build flags used for the demo.
- [ ] Rehearse the full five-minute script once without recording; stop if any screen contradicts the stated status.


## Final recording handoff

Use the [final voice-over script](grok-for-builders-final-voiceover-script.md) and its generated five-minute companion narration, plus the [final demo and submission runbook](grok-for-builders-final-demo-and-submission-runbook.md) for a timed narration that accurately separates implemented integration, automated CI evidence and unverified live provider behavior. The owner recording is not represented as complete until an actual recording exists.
