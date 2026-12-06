# Grok for Builders — product demo script

**Target length:** 4–5 minutes  
**Audience:** xAI / Grok for Builders reviewers  
**Status:** rehearsal script only; record after controlled staging is approved and populated with cleared or synthetic data.

## Before recording

- Use the dedicated staging environment only after explicit owner approval.
- Use synthetic poll records or records with documented reuse permission.
- Do not display API keys, reviewer tokens, private reviewer email addresses, raw payloads or internal secrets.
- Confirm the current Grok model and API behavior; do not imply a live API test if no project API key has been configured.
- Make sure every on-screen record has an explicit provenance and rights status.
- For a fixture-based demo build, set VITE_SYNTHETIC_REVIEW_MODE=true so the reviewer console displays the persistent SYNTHETIC TEST DATA — NOT REAL POLLING banner.
- Keep production and public-release controls untouched.

## 0:00–0:35 — The problem

**Show:** U.S. Election Center 2028 map and election selector.

**Say:**  
“Election data is scattered across pollsters, state election authorities, candidate filings and party calendars. The hard part is not just summarizing information. It is keeping polls, forecasts, candidate registration, ballot access, source rights and AI-generated interpretation separate. This project makes those distinctions explicit.”

## 0:35–1:15 — Traceable evidence

**Show:** one sample Senate race and its poll evidence panel.

**Say:**  
“Every poll is a structured record with its source, field dates, sample and methodology details, retrieval provenance, source licence and independent review status. Public availability is not treated as permission to republish. If rights are unknown, the record stays out of the public evidence set.”

**Demonstrate:** open a poll source link and point to its provenance/rights status. If the rights evidence is confidential, show the reviewer-only link inside the protected console but do not expose or record the private document URL in a public demo. Use only a record cleared for this demonstration.

## 1:15–2:10 — Grok briefing

**Show:** Grok election briefing interface.

**Say:**  
“Grok is the synthesis layer. It receives a bounded set of eligible evidence records and produces a concise briefing with exact poll references. It is not allowed to browse freely, write to the database, approve its own claims or publish the answer.”

**Demonstrate:** request a briefing for the selected race, then open one cited poll. If the live xAI API is not enabled in staging, use a clearly labelled recorded fixture; do not pretend it is a live model response.

## 2:10–3:10 — Human review gate

**Show:** private pending Grok claim review queue.

**Say:**  
“Generated factual claims enter a separate private queue. A reviewer sees the exact claim, the evidence snapshot and the poll IDs. The claim is not approved just because Grok supplied a citation.”

**Demonstrate:** inspect a claim, open the cited poll, and reject or approve with a meaningful reason. Show that a claim without a valid citation cannot be approved.

## 3:10–4:00 — Database integrity

**Show:** a prepared test scenario or CI evidence page.

**Say:**  
“The review decision and audit event are committed together. Concurrent reviewers cannot overwrite a stale decision. If a cited poll is revoked, loses its licence clearance or belongs to another race, claim approval is blocked. The application runtime role cannot rewrite audit history or disable the audit trigger.”

**Demonstrate:** show the passing PostgreSQL CI evidence, not a destructive live database operation.

## 4:00–4:40 — Honest status and roadmap

**Show:** project roadmap and source-rights status.

**Say:**  
“We are intentionally not claiming that every 2028 poll or state filing rule is already verified. Some sources remain discovery-only pending permission, and state-specific candidate-access records remain non-publishable until official guidance is confirmed. The next step is controlled staging acceptance, followed by the application package. Production launch is a separate decision.”

## 4:40–5:00 — Why Grok for Builders

**Show:** the Grok usage and feedback plan.

**Say:**
“Grok is the core synthesis layer, and we want to evaluate new model versions against a reproducible set of election scenarios. We measure citation integrity, abstention when evidence is missing, race isolation and source-rights isolation. We want to give the Grok team useful, reproducible feedback rather than simply asking for access.”

## Suggested closing

“U.S. Election Center 2028 demonstrates a practical way to use Grok for election analysis while preserving traceable evidence, source rights, human accountability and reproducible verification. The model helps explain the evidence; it does not replace the evidence or the reviewer.”

## Evidence links to show

- [Full CI run #464](https://github.com/MZU1/senate-2026-polling/actions/runs/47695256429)
- [Rights-scope migration and full verification CI #e917](https://github.com/MZU1/senate-2026-polling/actions/runs/47698660865)
- [Prompt-injection and rights-scope CI #669](https://github.com/MZU1/senate-2026-polling/actions/runs/47698866015)
- [Synthetic evaluation dry-run and full verification CI](https://github.com/MZU1/senate-2026-polling/actions/runs/47699533693)
- [PostgreSQL Grok claim concurrency tests — run #421](https://github.com/MZU1/senate-2026-polling/actions/runs/47688859572)
- [Authenticated reviewer HTTP integration — full CI run #464](https://github.com/MZU1/senate-2026-polling/actions/runs/47695256429)
- [Staging runbook](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-runbook-2028.md)
- [Synthetic staging acceptance fixture](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/staging-acceptance-fixture-2028.md)
- [Application brief](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-application-brief.md)
- [Grok usage and feedback plan](https://github.com/MZU1/senate-2026-polling/blob/improve/polling-map-quality/docs/grok-for-builders-usage-and-feedback-plan.md)
