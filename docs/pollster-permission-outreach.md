# Polling source permission outreach — working template

**Purpose:** obtain explicit permission for automated collection and republication of polling results.  
**Status:** draft only; no messages have been sent.  
**Rule:** a public website, feed, API, PDF or public-domain statement must not be treated as permission beyond its actual scope.

## 1. Permission request template

**Subject:** Request for permission to use and display published polling results in U.S. Election Center 2028

Hello [Pollster / Rights Holder],

I am developing U.S. Election Center 2028, an independent election-information project that organizes publicly released U.S. election polling with clear source attribution, methodology disclosures and links back to the original release.

I am writing to ask whether [organization] would grant permission for the following limited uses of polling results published by [organization]:

1. Automated discovery and retrieval of publicly released poll metadata and results from your official website, RSS feed or API.
2. Storage of the permitted fields in a historical polling database, including pollster, sponsor/commissioner, geography/race, field dates, publication date, population, sample size, methodology, margin of error and topline candidate/issue results.
3. Display of those fields in a public election-information interface, with prominent attribution to [organization] and the commissioning organization, a direct link to the original release, and the original methodology/source notes where permitted.
4. Use of the permitted fields as evidence in a Grok-powered summary. The model would receive only records cleared for this use; every generated claim would retain its poll citations and remain subject to a separate human review before any claim is marked approved.
5. Retention of historical records and correction history, including updates when your organization revises or withdraws a release.

We would not reproduce your logo, full article text, charts, full questionnaire, complete crosstabs, respondent-level data or other creative assets unless those items are separately authorized. We would not imply that your organization endorses the project. We would preserve the named sponsor/client and any data-collection partner as distinct source fields.

Could you please confirm:

- Which fields and materials may be collected, stored, displayed and used in model-assisted summaries?
- Whether automated retrieval is permitted, and whether you prefer a specific API, RSS feed, endpoint, rate limit or attribution format?
- Whether permission covers historical archives as well as future releases?
- Whether the permission applies to non-commercial use only or also to a future commercial service?
- Whether your organization has any restrictions on AI-assisted summarization, derived comparisons, caching, retention or redistribution?
- Whether the commissioning organization or another partner must also grant permission?
- How corrections, embargoes, takedowns and licence changes should be handled?

We are happy to provide a short technical description, preview of the attribution format and a list of the exact fields we propose to use.

Thank you for considering the request.

Best regards,

[Your name]  
U.S. Election Center 2028  
[Project contact email]  
[Repository / project URL]

## 2. Source-specific handling

| Source | Current position | Request emphasis |
|---|---|---|
| SurveyUSA | Its terms expressly state that poll results appearing on its websites are public domain and may be republished with attribution to SurveyUSA and the commissioning organization. Automated extraction/storage scope still needs clarification. | Confirm automated retrieval, historical storage, repeat display, commissioner attribution and any separate restrictions on crosstabs/questionnaire/graphics. |
| Emerson College Polling | Public RSS and WordPress REST discovery endpoints verified; no general reuse licence found. | Separate permission for metadata discovery versus topline/crosstab extraction, historical storage, public display and AI-assisted summaries. |
| Quinnipiac University Poll | Official archive and PDFs available; no general reuse licence found. | Permission for systematic collection of toplines and methodology fields, historical retention, display and crosstab use. |
| YouGov | Public Data License is CC BY-NC 4.0, but automated scraping/extraction requires express written permission and commercial/AI dataset use is restricted. | Request a direct licence covering automated retrieval, storage, public display, commercial scope and model-assisted analysis. |
| Data for Progress | Strong public methodology disclosures and poll archive; no general reuse licence found in reviewed pages. | Clarify rights holder, archive automation, display, crosstabs, attribution, commercial use and AI-assisted summarization. |
| Susquehanna Polling & Research | No public poll archive/API or general reuse licence verified in this pass. | Ask for a public-release feed or preferred delivery mechanism, methodology metadata and permission from the firm and each relevant commissioner. |
| Fox News Poll | Current Fox terms restrict scraping, extraction and reuse absent express permission; poll content may involve multiple rights holders. | Do not automate. Any future request must identify Fox and any poll-content rights holders and explicitly authorize extraction, storage, display and derivative summaries. |

## 3. Minimum written permission record

Do not change a source's ingestion or publication gates until the permission record contains:

- Legal rights holder and authorized contact
- Exact source URLs / endpoints covered
- Covered fields and excluded materials
- Automated retrieval permission and rate limits
- Storage, caching and historical-retention permission
- Public display and redistribution permission
- Commercial/non-commercial scope
- AI/model-assisted summarization and derived analysis permission
- Attribution and linking requirements
- Sponsor/client and subcontractor restrictions
- Embargo, correction, withdrawal and takedown process
- Effective date, expiry/termination and evidence of consent
- Internal reviewer and approval date

## 4. Implementation rule

Permission is not a single boolean. Store its scope and evidence separately from pollster quality approval and factual review. If a permission covers metadata only, do not infer that it covers toplines, crosstabs or model input. If permission is withdrawn or expires, the source must be excluded from future retrieval and any affected public records reviewed under the agreed takedown/retention terms.

Until the above record is complete, keep `automatedIngestionAllowed=false` and keep records with unresolved rights non-publishable.


## 5. Confidentiality of permission evidence

A written permission letter, email thread or signed agreement may be confidential. Store its private HTTPS evidence URL in `rights_evidence_url` behind reviewer access. Populate `rights_evidence_public_url` only when the rights holder has expressly made the terms public or authorized a public link. Never expose a private contract URL in public poll records or send it to Grok. The public interface may state that the rights basis was reviewed without publishing the confidential document.


## 6. Verified official contact routes

These are public contact routes from the organizations' own websites, checked 6 December 2026. They are starting points, not confirmation that the named inbox is the legal rights holder or that a request has been accepted. Ask for the appropriate licensing/data-rights contact if needed.

| Source | Official contact route | Notes |
|---|---|---|
| SurveyUSA | [Contact page](https://www.surveyusa.com/contact) — info@surveyusa.com; [archive contact](https://results.surveyusa.com/contact.html) — editor@surveyusa.com / web@surveyusa.com | General contact is suitable to route a permission request. Its terms also list webadmin@surveyusa.com for website inquiries. |
| Emerson College Polling | [Contact page](https://emersoncollegepolling.com/contact/) — emersonpolling@emerson.edu | Public contact is listed for media and general polling inquiries; request referral to the rights/licensing owner. |
| Quinnipiac University Poll | [Poll contact page](https://poll.qu.edu/contact) — poll@qu.edu | General poll contact; press contacts are separately listed and should not be assumed to own licensing rights. |
| Data for Progress | [Contact form](https://www.dataforprogress.org/contact); general email info@dataforprogress.org is listed in its [privacy policy](https://www.dataforprogress.org/privacy-policy) | Its contact page identifies rob@dataforprogress.org for press inquiries; use the general form/email for permission routing rather than assuming press is the licensing contact. |
| YouGov | [Public Data License](https://yougov.com/en-us/about/terms/public-data-license) — legal@yougov.com for commercial or AI-related permissions | The licence expressly restricts automated scraping and commercial dataset/AI uses without written consent. |

Do not send requests automatically. The project owner should review the final wording, intended use and sender identity before contacting any organization.


## 4. Explicit model-inference wording

The request must distinguish using a permitted poll record as context for a one-off model inference request from training, fine-tuning or developing a model. This project does not need training rights and must not imply that it will train on pollster data. Add the following clarification to the request when Grok inference is intended:

> Separately, may we transmit only the expressly permitted poll-result and methodology fields to xAI's Grok API as context for an individual election-summary request? This is inference-time processing for a requested summary, not model training, fine-tuning or model development. Please confirm whether your permission covers disclosure to this named third-party processor, any required attribution in the prompt or output, provider-side retention restrictions, and whether the permission is limited to non-commercial use. We will not send private permission documents, respondent-level data, full questionnaires or any fields outside the scope you approve.

Do not treat silence, a generic permission for “AI”, or a training-only grant as approval for inference. If the rights holder does not expressly resolve third-party inference, keep `model_input=false`.

For the evidence required before enabling any source, use the [polling rights permission acceptance checklist](polling-rights-permission-acceptance-checklist.md). The checklist is a reviewer gate, not a permission grant.
