# Polling source rights and automation audit

**Project:** U.S. Election Center 2028  
**Research date:** 6 December 2026  
**Status:** source-level operational review; not legal advice  
**Decision:** no pollster is currently approved for scheduled automated ingestion. Public availability is not treated as a reuse licence.

## 1. Executive summary

The project separates five decisions that must not be conflated:

1. **Source quality:** whether the pollster and release are methodologically suitable.
2. **Provenance:** whether the exact poll, pollster, sponsor, field dates, population, sample and source URL are traceable.
3. **Rights:** whether the project may retrieve, store, display and use the exact fields as Grok evidence.
4. **Human review:** whether a reviewer has checked the record and its evidence.
5. **Automation:** whether the source has expressly permitted automated retrieval and storage at the proposed cadence.

A pollster marked `approved: true` in the source-quality registry is not thereby licensed for reuse. Every current `automatedIngestionAllowed` flag remains `false`. The GitHub Actions ingestion schedule is disabled and the workflow is manual-only. No active live 2028 poll feed is claimed.

## 2. Source-by-source decision matrix

| Source | Official discovery / methodology evidence | Rights finding | Current decision |
|---|---|---|---|
| Emerson College Polling | Official archive, RSS and WordPress REST discovery endpoints; dated releases and methodology disclosures | ©2026 notices; no general open-data or redistribution licence found | Manual discovery only; written permission required before automated retrieval, storage, display or Grok input |
| Fox News Poll | Official poll releases and methodology | Terms restrict scraping, copying, archiving and republication absent permission | Blocked; registry entry remains `approved: false`; do not automate |
| Quinnipiac University Poll | Official archive, toplines, methodology and sample disclosures | No public API/RSS or general reuse licence found in this review | Manual discovery only; written permission required |
| YouGov | Public polling archive, methodology and Public Data License | Public data is CC BY-NC 4.0, but automated scraping/crawling requires express written permission; AI/ML training and commercial AI dataset uses are separately restricted without consent; third-party inference-time use in Grok is not assumed permitted and needs written clarification | Blocked for automated ingestion; request a direct licence for the intended retrieval, storage, display and inference use |
| SurveyUSA | Official public archive and poll history dating from 2002; individual releases include methodology and commissioner context | Terms expressly deem opinion-poll results appearing on its websites public domain for republication with attribution to SurveyUSA and the commissioning organization. Other website content remains protected; general terms otherwise limit use to personal/non-commercial activity | Narrow manual republication of actual poll results may be eligible with dual attribution. Scheduled extraction/storage is not approved pending written clarification |
| Data for Progress | Official polling archive and detailed methodology page; dated releases and sample/mode/weighting disclosures | No general open-data or redistribution licence identified in this review | Manual discovery only; written permission required |
| High Point University Poll | Official Survey Research Center archive, release memos and methodology | No general open-data or redistribution licence identified. Some recent releases use YouGov panels, so HPU and YouGov rights must be assessed separately | Manual discovery only; permission and rights-holder lineage required |
| Susquehanna Polling & Research | Official firm website describes research services and methods | No public poll archive/API or general data-reuse licence identified | Direct contact/manual discovery only; no adapter |
| EPIC-MRA | Official archive with dated Michigan releases, field dates and mode details | No public reuse licence or automated access permission verified | Manual discovery only |
| InsiderAdvantage | Official About page and Michigan topline archive; releases show field dates, sample, mode, weighting and MOE | Commissioned work may involve client rights; no public API or general reuse licence verified | Manual discovery only; preserve client/commissioner lineage |
| Fabrizio Ward / Impact Research | Official archive with dated and commissioned releases | No general open-data licence; pollster and commissioning-client rights may differ | Manual discovery only; written permission required |
| Saint Anselm College Survey Center | Official archive and detailed poll releases; quarterly New Hampshire voter surveys and public methodology materials | No explicit open-data or redistribution licence identified | Manual discovery only |
| ElectionsUSA | Public CSV/JSON compilation and source links | Its compilation is CC BY 4.0, but Wikipedia-derived rows are CC BY-SA 4.0. Row-level lineage and source rights vary | Discovery and cross-checking only; do not ingest weighted averages or treat every row as reusable |
| Polling Forecast | Public data page separates 2026 polls from 2028 Electoral College early projections | No verified complete 2028 raw-poll endpoint or row-level reuse rights for this project | No-go for automated 2028 poll ingestion; forecasts must not be represented as polls |
| FiveThirtyEight poll data | Public GitHub README documents historical/current CSV locations; repository identifies CC BY 4.0 | Does not establish complete 2028 coverage or resolve all underlying pollster/client attribution rights | Research only until row-level provenance and cycle coverage are verified |
| PollResults.org | Public API describes data synced from The New York Times | Provider's claim of CC BY 4.0 does not prove that NYT granted those rights or that commercial/model use is permitted | No-go until rights-holder, provenance and commercial scope are clarified |
| The New York Times (direct) | Direct source pages were not fully accessible in this review | No direct licence or redistribution permission verified | Not approved |

## 3. Important source-specific findings

### SurveyUSA — narrow public-domain result clause

The current official terms identify SurveyUSA as the trade name of Hypotenuse Inc. They state that opinion-poll results appearing on its websites are public domain and may be republished if attribution is given to both SurveyUSA and the organization that commissioned the survey.

This is a meaningful exception for the poll results themselves, not a blanket licence for:
- full article text, logos, charts or graphics;
- complete crosstabs, questionnaire assets or client deliverables;
- third-party content linked from a release;
- automated extraction, repeated database storage or scheduled crawling.

**Operational rule:** preserve the exact release URL and commissioner; use only the actual result fields covered by the clause; keep scheduled ingestion disabled until SurveyUSA confirms automated retrieval, structured extraction, historical storage and repeated display are permitted.

Official sources:
- Terms: https://www.surveyusa.com/terms-and-conditions
- Data/archive: https://www.surveyusa.com/data
- Poll history: https://results.surveyusa.com/PollHistory.aspx
- Contact: https://www.surveyusa.com/contact

### YouGov — express automated extraction restriction

YouGov's Public Data License (last updated 7 March 2025) applies CC BY-NC 4.0 to public website data, with attribution and source-link requirements. The same licence separately prohibits automated scraping/crawling without express written permission and restricts AI/ML training, commercial dataset integration and commercial AI uses without consent.

The restriction on automated extraction applies even where a particular downstream editorial use might otherwise be non-commercial. The project must not train, fine-tune or develop models on YouGov public data. The reviewed Public Data License does not provide a clear affirmative grant for sending YouGov poll fields to a separate third-party model as inference-time context; that use must be expressly clarified and authorized rather than inferred from the CC BY-NC 4.0 label.

**Operational rule:** no YouGov adapter, crawler or scheduled import without express written permission. Ask YouGov to define permitted endpoints, fields, retention, display, inference, attribution and commercial scope.

Official sources:
- Public Data License: https://yougov.com/en-us/about/terms/public-data-license
- US contact: https://yougov.com/en-us/about/contact
- Permission contact in the licence: legal@yougov.com

### Emerson College Polling — usable discovery endpoints, unresolved rights

The official site exposes RSS and WordPress REST discovery endpoints and publishes dated releases. An example 19 November 2026 release includes a 2028 presidential-primary ballot test, not a 2028 Senate poll. The presence of an API/feed does not itself grant permission to store or republish the returned poll results.

**Operational rule:** retain the adapter as a technical capability, but keep automated ingestion disabled until the rights holder confirms the exact permitted retrieval, storage, public display, attribution, retention and model-input scope.

Official sources:
- Contact: https://emersoncollegepolling.com/contact/
- Polling archive: https://emersoncollegepolling.com/
- Contact email: emersonpolling@emerson.edu

### High Point University / YouGov — do not confuse election cycles or rights holders

The October 2026 HPU/YouGov North Carolina U.S. Senate ballot test is a **2026** poll, not a 2028 poll. HPU's Survey Research Center describes its release archive and methodology; recent surveys use YouGov online panels. HPU's hosting of a co-branded release does not establish a general reuse licence for HPU, YouGov or the commissioning client.

**Operational rule:** do not load the 2026 Senate poll into a 2028 contest. For any future release, identify who designed the survey, supplied the panel, commissioned it and owns the topline/crosstab materials before seeking permission.

Official sources:
- HPU Survey Research Center: https://www.highpoint.edu/communication/survey-research-center
- October 2026 release: https://www.highpoint.edu/blog/2026/10/hpu-yougov-poll-north-carolina-likely-voters-weigh-in-on-u-s-senate-race-and-more/

## 4. Aggregator and derivative-data safeguards

- **ElectionsUSA:** its compilation licence does not erase the separate CC BY-SA 4.0 status of Wikipedia-derived rows. Keep row-level source type, attribution and licence. Do not double-average provider-generated weighted averages.
- **Polling Forecast:** distinguish its 2026 poll feed from 2028 Electoral College projections. An early projection is a forecast, not a poll.
- **FiveThirtyEight:** a repository-level CC BY 4.0 licence does not by itself establish the rights or provenance of every underlying poll record. Verify actual 2028 rows and original pollster attribution.
- **PollResults.org:** a third-party API's statement that data is CC BY 4.0 does not establish the New York Times' grant of rights or the project's commercial/model-input permissions.
- **AAPOR Transparency Initiative membership:** a transparency and disclosure signal, not a data-reuse licence.

## 5. Rights-evidence implementation

Migration `db/migrations/008_source_rights_scope.sql` adds:
- `rights_evidence_url`: private HTTPS link to the applicable licence terms or written permission record;
- `rights_evidence_public_url`: optional public HTTPS link, used only if the evidence itself may be public;
- `rights_scope`: explicit allowed uses, including `internal_storage`, `public_display`, `model_input`, `automated_retrieval`, `commercial_use`, `crosstab_use` and `questionnaire_use`;
- `permission_granted_at`: required for records relying on individual written permission.

The application enforces separate gates:
1. Reusable licences require an HTTPS evidence URL and `internal_storage`.
2. Human review is separate from public display rights.
3. Public poll endpoints require `public_display` plus `internal_storage`, HTTPS rights evidence and human approval.
4. Grok evidence selection and claim approval require `model_input` plus `internal_storage`, HTTPS rights evidence and human approval.
5. Permission-based records require a recorded grant date; a bare `permission` label is insufficient.
6. Scheduled ingestion additionally requires the pollster-level `automatedIngestionAllowed=true` gate.

Private permission documents are available only in the protected reviewer console. They are not exposed through public poll records or sent to Grok. Only the optional public evidence URL may be exposed or included as model context.

The migration is covered by isolated PostgreSQL integration tests. It has not been applied to any live database. Existing records without rights evidence remain private until reviewed and backfilled.

## 6. Minimum permission record

Before changing any source's automation or publication gate, record:
- legal rights holder and authorized contact;
- exact URLs/endpoints and fields covered;
- permission for automated retrieval and rate limits;
- internal storage, caching and historical retention;
- public display, redistribution and attribution requirements;
- model-input/inference permission;
- commercial/non-commercial scope;
- client, sponsor, panel-provider or third-party restrictions;
- correction, embargo, withdrawal and takedown rules;
- evidence URL, effective date, expiry/termination, reviewer and approval date.

Use the [pollster permission outreach template](pollster-permission-outreach.md) and [source-specific email drafts](pollster-permission-email-drafts.md) for the request and contact routes. The [rights acceptance checklist](polling-rights-permission-acceptance-checklist.md) defines the evidence and scope required before any source is enabled.

## 7. Current operational decision

- No source is approved for scheduled automated ingestion by this audit.
- The GitHub Actions ingestion schedule remains disabled; the workflow is manual-only.
- No live 2028 polling feed is claimed as active.
- No adapter, source approval or publication permission is added by this document.
- Do not use any unresolved-rights source as Grok evidence.
- Do not publish a poll merely because it is available in an API, RSS feed, PDF or public website.

**Next source-rights milestone:** obtain and review written permission or a clearly applicable public licence for at least one real poll source covering internal storage and Grok model input. Public display and automated retrieval must be separately documented where those uses are intended.
