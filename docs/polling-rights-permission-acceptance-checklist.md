# Polling source permission — acceptance and evidence checklist

**Project:** U.S. Election Center 2028  
**Status:** internal operating standard; no permission requests sent  
**Decision owner:** project owner  
**Purpose:** convert a pollster reply or published licence into a precise, auditable source-rights decision. This checklist is operational guidance, not legal advice.

## 1. Non-negotiable principle

A source is not enabled merely because it replies positively, provides an RSS/API endpoint, publishes a poll publicly, or allows some republication. Permission must cover the exact organization, material, fields, actions, purpose, territory, duration and technical retrieval method used by this project.

Do not infer that permission to display toplines also permits:
- automated retrieval or repeated crawling;
- persistent historical storage or caching;
- crosstabs, questionnaires, charts, graphics or full article text;
- use as input to a third-party model at inference time;
- model training, fine-tuning or development;
- commercial use, redistribution or dataset licensing;
- sublicensing to hosting, analytics or AI providers;
- use of a commissioner's or panel provider's separately owned material.

A source remains blocked until the written evidence is reviewed, scoped, entered into the rights register and approved by a human reviewer. Unknown or ambiguous scope means no-go.

## 2. Scope to request explicitly

| Scope | Exact question to resolve | Minimum evidence |
|---|---|---|
| Discovery | May we discover release URLs and publication metadata automatically? | Explicit automated-discovery permission or applicable licence |
| Retrieval | May we fetch the listed fields from the official website, RSS or API? | Named endpoints/method, cadence and rate limits |
| Internal storage | May we retain the permitted poll fields and source metadata in a historical database? | Storage, retention and archival permission |
| Public display | May we display toplines and methodology fields with attribution and source links? | Exact displayable fields and attribution requirements |
| Model inference | May we send permitted poll fields to xAI/Grok as context for a one-off election briefing? | Explicit permission for third-party AI inference/processing; not merely a generic “AI” statement |
| Model training | May the data be used to train, fine-tune or develop a model? | Do not request by default; project does not need this scope and must keep it disabled |
| Derived analysis | May we calculate comparisons, trends, averages or summaries from permitted fields? | Scope for derived statistics and summaries |
| Commercial use | Does permission cover a future paid/commercial product? | Explicit commercial grant or clear non-commercial restriction |
| Historical archive | Does permission cover past releases already published? | Date range and archive scope |
| Corrections and takedowns | What happens when a poll is revised, withdrawn or permission is revoked? | Correction, deletion, cache expiry and notice process |
| Third-party rights | Does the pollster control sponsor, commissioner, panel and partner content? | Confirmation or separate permission/attribution requirements |

**Important model distinction:** this project proposes model *inference* on selected records, not training or fine-tuning. The request must say this plainly. Do not treat permission for AI inference as permission for model training, or vice versa. Identify xAI as the processing provider and ask whether the source requires additional processor terms, retention controls or contractual assurances.

## 3. Evidence packet required for every source

Record all of the following before a source can be enabled:

1. Exact legal rights holder and contact, including any relevant commissioner or panel provider.
2. Exact release(s), archive range, URL patterns, RSS/API endpoints and permitted fields.
3. Copy of the governing terms or signed permission, with version/date and effective date.
4. Explicit rights flags for `internal_storage`, `public_display`, `model_input`, `automated_retrieval`, and `commercial_use`; leave any ungranted scope false.
5. Whether permission is revocable, time-limited, territory-limited, non-exclusive or subject to a rate limit.
6. Required attribution, link placement, disclaimers, logo restrictions and commissioner credit.
7. Whether toplines, crosstabs, questionnaires, graphics and narrative text have different rights.
8. Whether third-party model inference is permitted, and whether prompts/outputs may be retained by the provider.
9. Retention, cache, correction, deletion and takedown rules.
10. Human reviewer, decision date, next review date and immutable evidence reference.

Store confidential contracts and correspondence only in the private reviewer evidence store. The public poll record and Grok context may contain only a public evidence URL and a short rights summary; never expose private permission documents or correspondence.

## 4. Decision matrix

| Decision | Required condition | Result |
|---|---|---|
| Discover manually | Public official release exists; no prohibited access | Manual discovery may proceed; no copying beyond permitted facts/metadata |
| Store internally | `internal_storage=true` plus documented evidence | Eligible for private intake after human review |
| Display publicly | `public_display=true`, `internal_storage=true`, attribution and field-level scope verified | Eligible for public display after separate publication review |
| Use in Grok | `model_input=true`, `internal_storage=true`, explicit third-party inference scope and current human approval | Eligible for bounded model context |
| Automate | `automated_retrieval=true`, endpoint/method/cadence documented, `internal_storage=true`, source-specific rate limit and monitoring | Eligible for a separately approved adapter; automation remains off until operational review |
| Commercial use | `commercial_use=true` or an applicable licence clearly permits the exact commercial activity | Eligible only within the grant |
| Any ambiguous reply | Scope unclear, contradictory, or silent | No-go; ask a narrow clarification |

One scope never implies another. In particular, manual discovery does not imply storage, display, model input or automation.

## 5. Initial outreach priority

This is a contact-priority recommendation, not a finding that any source has granted rights.

1. **SurveyUSA — clarification first.** Its current terms say opinion-poll results appearing on its websites are public domain for republication with attribution to SurveyUSA and the commissioning organization, while website use is otherwise personal/non-commercial and most content is protected. Ask specifically whether automated retrieval of only poll-result fields, historical storage, repeat display, and third-party Grok inference are permitted. Do not infer automation or model-input permission from the republication clause.
2. **Emerson College Polling — structured technical route.** Public RSS/WordPress discovery endpoints make a controlled adapter technically plausible, but technical accessibility is not permission. Ask for field-level rights and an approved endpoint/cadence.
3. **YouGov — formal licence route.** Its Public Data License is CC BY-NC 4.0, but separately prohibits automated extraction without express written permission and bars training/fine-tuning/development and commercial dataset use absent consent. Ask for explicit permission for automated retrieval, internal storage and third-party Grok inference; ask separately about any commercial future.
4. **Quinnipiac / Data for Progress — manual-first.** Request written scope before any systematic extraction or model use. Avoid assuming that downloadable PDFs or toplines are reusable.
5. **Fox News Poll — defer.** Existing terms restrict scraping/copying/reuse absent permission. Do not build an adapter or ingest until the relevant rights holder expressly authorizes each intended use.

## 6. Source enablement checklist

A reviewer must answer every item before changing a source from blocked/manual to an enabled state:

- [ ] Rights holder identity confirmed.
- [ ] Permission or applicable licence saved with version/date and durable evidence URL.
- [ ] Exact poll fields and materials covered.
- [ ] Commissioner, panel provider and third-party content rights resolved.
- [ ] Internal storage scope granted.
- [ ] Public display scope granted, if required.
- [ ] Third-party Grok inference scope granted, if required.
- [ ] Automated retrieval scope granted, if required.
- [ ] Commercial scope explicitly recorded; default false.
- [ ] Attribution and disclaimer text implemented.
- [ ] Rate limit, endpoint, caching and retention constraints implemented.
- [ ] Correction, revocation and takedown procedure tested.
- [ ] Private evidence is not exposed to the public API or model prompt.
- [ ] Human reviewer and approval timestamp recorded.
- [ ] A test poll passes the rights gate and a denied-scope test fails closed.
- [ ] Source-specific monitoring and next review date assigned.

## 7. Current project state

- No pollster is currently approved for scheduled automated ingestion.
- Scheduled polling ingestion remains disabled/manual-only.
- No active 2028 polling feed is claimed.
- No source is approved for Grok input solely because it is publicly accessible.
- The migration and application-level rights gates are implemented and covered by isolated tests, but migrations have not been applied to a live database.
- No permission request has been sent. This document and the existing outreach template are drafts only.

## 8. Official source references reviewed

- SurveyUSA terms: https://www.surveyusa.com/terms-and-conditions
- SurveyUSA data archive: https://www.surveyusa.com/data
- SurveyUSA contact: https://www.surveyusa.com/contact
- YouGov Public Data License: https://yougov.com/about/terms/public-data-license
- YouGov website terms: https://yougov.com/about/terms/website

Re-check the live terms immediately before any source activation. A later change to terms or a written permission amendment supersedes this snapshot only after review and register update.
