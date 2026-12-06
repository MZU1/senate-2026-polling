# Polling source rights and automation audit — Emerson, Fox News and Quinnipiac

**Research date:** 2026-12-06  
**Scope:** Technical discovery and reuse screening for public polling source ingestion. This is an operational screening memo, not legal advice. A public page, RSS feed, REST endpoint, PDF or spreadsheet is not itself a reuse licence.

## Executive decisions

| Source | Technical discovery | Methodology / provenance | Reuse position | Decision |
|---|---|---|---|---|
| Emerson College Polling | Verified WordPress REST posts endpoint and RSS feed. Article records expose dates, slugs, canonical links and content; releases link to full-results Google Sheets. | Strong public release disclosures: field dates, population, sample size, weighting, collection mode, sponsor/funder and full results. | No explicit open-data or redistribution licence was found in the reviewed pages; site copyright notice present. | **Metadata discovery candidate only.** Do not ingest/store/re-publish full poll data until written permission or an applicable licence is documented. |
| Fox News Poll | Official archive lists topline and crosstab PDFs by field dates/state; technically straightforward to discover links. | Official methodology statement identifies joint poll direction, sample frame, modes, weighting and sampling-error disclosures. | Fox Terms of Use expressly restrict scraping, extraction, copying, derivative works and redistribution, absent express permission. | **Blocked.** Pollster registry flag changed to approved=false; no adapter, scraping or automated ingestion. Reconsider only with written permission from rights holder(s). |
| Quinnipiac University Poll | Official results page has date/state filters and release IDs; release pages expose full question tables and links to topline, trends and demographic PDFs. No public RSS/API was verified in this pass. | Strong methodology page and release-level field dates, sample/population, MOE/design effect, questionnaires and downloadable materials. | Site carries © 2026 Quinnipiac University / all rights reserved; no open data licence or permission for systematic reuse was found. | **Do not add to ingestion whitelist yet.** Keep as a prospective direct-source partner pending written reuse permission and a terms review. |

## Emerson College Polling

### Technical verification

Two public machine-readable endpoints were fetched successfully on December 6, 2026:

- WordPress REST API: https://emersoncollegepolling.com/wp-json/wp/v2/posts?per_page=1
- RSS: https://emersoncollegepolling.com/feed/

The REST record exposed a stable post ID, publication and modification timestamps, slug, canonical article URL, rendered article content and metadata. The RSS feed exposed recent post titles, links, timestamps and release excerpts. The release page links to a Google Sheets workbook for full results. This is a credible, low-complexity **discovery** mechanism; the current project registry's comment that a WordPress REST endpoint was merely something to try is now outdated for Emerson.

### Data quality / provenance

The November 19, 2026 release includes a national 2028 presidential-primary ballot test, but that is not a 2028 Senate poll. The same source also publishes Senate-race polls in the 2026 cycle. Its release text includes:
- Field dates and publication date
- Population definition and sample size
- Credibility interval / sampling uncertainty
- Weighting variables
- Data collection mode and panel providers
- Sponsoring/funding information
- Link to full question wording, results and crosstabs

The source identifies itself as an AAPOR Transparency Initiative charter member and says it publishes toplines and full crosstabs. AAPOR Transparency Initiative membership is a transparency signal, **not** a data-reuse licence.

### Rights decision

The inspected pages carry a © 2026 Emerson College Polling notice. No explicit Creative Commons, public-domain, open-data or commercial redistribution licence was found in this pass. Do not treat the public RSS or REST endpoint as permission to scrape full results, persist them as a poll database, create derivative datasets, or redistribute values. Ask Emerson for written permission covering:
1. Automated retrieval from RSS/REST and article pages
2. Storage of toplines and crosstab values in a public polling database
3. Display and redistribution of selected results, including commercial/non-commercial scope
4. Retention of historical records, corrections and source snapshots
5. Required attribution and links to full release / crosstabs

Until then, RSS/REST may be used for manual source discovery and internal link metadata only, subject to a separate review of applicable site terms and rate limits. No new adapter or 2028 ingestion should be enabled.

Official sources:
- About / Transparency Initiative: https://emersoncollegepolling.com/about/
- Current 2028 presidential-primary release: https://emersoncollegepolling.com/national-poll-rubio-leads-2028-gop-nomination-contest-ossoff-rises-among-democrats/
- RSS: https://emersoncollegepolling.com/feed/
- REST API: https://emersoncollegepolling.com/wp-json/wp/v2/posts?per_page=1

## Fox News Poll

### Technical verification

The official Fox News Poll archive lists dated releases and links to separate topline and crosstab PDFs, including state and national polls. The official methodology statement (updated September 2026) describes the joint direction by Beacon Research and Shaw & Company Research, the registered-voter sample frame, telephone and text-to-web modes, weighting and sampling-error disclosures.

This is technically easy to monitor, but technical accessibility is not a reason to ingest.

### Rights decision — hard block

The current official Fox Terms of Use are marked last revised August 27, 2025. Sections 4 and 11 restrict copying, downloading, scraping, capturing, archiving, derivative works, publication, distribution and other use of content, except where expressly permitted or supported by prior written consent. The Terms also state that the services are provided for personal, non-commercial use. This is incompatible with the proposed automated public polling database absent an express licence.

The source's poll PDFs and archive page are Fox content; the fact that they are publicly viewable or linked does not override the Terms. Beacon Research and Shaw & Company Research may have separate rights, so any future permission must identify the actual rights holder(s) and cover the exact source material.

**Implemented safeguard:** config/pollsters.ts now marks fox_news as approved=false and explains the reason. A registry test locks this down. This prevents Fox from being used by the normal poll ingestion whitelist. Do not create a Fox adapter or attempt to scrape the archive/PDFs. Reconsider only after written permission from Fox and any relevant poll-content owners.

Official sources:
- Fox News Poll archive: https://www.foxnews.com/official-polls/fox-news-poll-archive
- Fox News Poll methodology: https://www.foxnews.com/fox-news-poll-methodology-statement
- Fox Terms of Use: https://www.foxnews.com/terms-of-use

## Quinnipiac University Poll

### Technical verification

The official poll results page exposes a chronological release list with release IDs, date and geographic filters. A release page exposes:
- Full article-level result summaries
- Field dates, sample size, respondent population and margin of error (sometimes including design effect)
- Full question wording and results tables
- Links to topline, trend and demographic PDFs

The official methodology page explains its sampling and weighting approach and identifies Quinnipiac as an AAPOR Transparency Initiative charter member. Its FAQ states that poll results are published on its website and that the polling schedule is not made public. No official public RSS or machine API was verified in this pass; the HTML results index and stable release IDs may support source discovery, subject to terms and rate limits.

### Rights decision

The reviewed release and methodology pages carry © 2026 Quinnipiac University / all rights reserved. No open-data or commercial redistribution licence was found. Do not assume that public PDF downloads authorize systematic extraction, storage or republication of the results. Quinnipiac is not added to the ingestion whitelist in this change.

A future request for permission should specify automated discovery, poll result storage, derived comparisons, public display, use of full tables/crosstabs, source links, retention and attribution.

Official sources:
- Poll results index: https://poll.qu.edu/poll-results/
- Methodology: https://poll.qu.edu/methodology/
- FAQ: https://poll.qu.edu/faqs/
- Example release with question tables and downloadable resources: https://poll.qu.edu/poll-release?releaseid=3968

## Architecture implications

1. Keep the four independent gates distinct: source/pollster quality approval, provenance completeness, licence permission, and human review.
2. approved=true in the pollster registry means only that the pollster is on the source-quality whitelist. It is not a licence and does not override publication_license or source-rights checks.
3. RSS/REST discovery is not the same as permission to ingest article body text, crosstabs, or poll values.
4. Store the original source URL and provenance metadata for approved records; avoid copying full source content unless permission permits it.
5. Never infer a reuse licence from AAPOR TI membership, public access, a PDF download link, or a public Google Sheet.
6. Prefer direct agreements with pollsters or an explicitly licensed provider. Preserve licence, scope, attribution, retrieval time, source URL and any restrictions per record.
7. Do not enable a source adapter solely because its HTML or API is technically accessible.

## Next permission / validation actions

- Emerson: ask for a written data-use permission and clarify whether RSS/REST discovery is allowed separately from storing and republishing results.
- Quinnipiac: ask for written permission for systematic poll-result extraction and public display; no whitelist entry until received.
- Fox: keep blocked; any reconsideration requires express written permission and rights-holder confirmation.
- Review other current whitelist entries under the same standard. The present three-source pass does not grant or imply permission for YouGov, SurveyUSA, TIPP, Data for Progress, InsiderAdvantage, Susquehanna, St. Anselm, High Point, EPIC-MRA, Siena/NYT or Fabrizio Ward / Impact Research.


---

# Additional source review — YouGov, SurveyUSA, Data for Progress and High Point University

**Research date:** 2026-12-06  
**Scope:** Follow-up rights and provenance screening. These are source-level operational decisions, not legal advice.

## YouGov

### Public data licence

YouGov's Public Data License, last updated March 7, 2025, applies CC BY-NC 4.0 to public data on its websites. It permits non-commercial use, sharing and adaptation with attribution and a link to the original source. It expressly excludes purely commercial uses such as resale, AI model development and integration into commercial datasets without written consent. It separately prohibits automated scraping/crawling/extraction without express written permission and bars incorporation into commercial datasets for AI, predictive analytics or resale.

This means the public licence is not an ingestion permission for this project: the proposed automated collection itself requires written permission, even if a particular downstream use might otherwise be non-commercial. A commercial product or commercial dataset would also need a separate agreement. YouGov's methodology page describes publication of field dates, sample sizes, weighting and margins of error for its own public editorial surveys; client-commissioned surveys may have different publication rights and availability.

**Decision: blocked for automated ingestion pending express written permission.** Do not add a YouGov adapter or store public data by crawling. Ask YouGov to define an allowed API/feed, scope of automated retrieval, database retention, public display, derivatives, attribution and commercial-use rights. Do not treat the HPU/YouGov co-branded poll as blanket permission to reuse either party's material.

Official sources:
- Public Data License: https://yougov.com/about/terms/public-data-license
- US website terms: https://yougov.com/en-us/about/terms/website
- Methodology: https://yougov.com/en-us/about/methodology

## SurveyUSA

### Poll-result reuse language

SurveyUSA's current Terms & Conditions state that its websites are for personal and non-commercial use, and generally prohibit downloading, copying, distributing, publishing, licensing or creating derivative works from website information without prior written permission. A specific exception says that **opinion-poll results appearing on its websites are deemed public domain and may be republished**, provided attribution is given to both SurveyUSA and the organization that commissioned the survey. The terms also state that other website content remains SurveyUSA property.

This is a meaningful permission for republishing poll results, but it does not clearly authorize automated scraping/crawling or bulk extraction from the site. Nor does it grant rights to the underlying questionnaires, crosstab documents, graphics, narrative copy, client logos or other third-party content. A separate SurveyUSA results portal repeats a credit requirement for any airing, citing, printing, broadcasting or referencing of results.

**Decision: results may be eligible for manual, item-by-item republication with dual attribution; automated ingestion remains blocked pending written clarification.** Do not assume the public-domain statement covers every associated document or enables systematic crawling. Ask SurveyUSA to confirm whether a documented API/feed or automated retrieval is permitted, and how to attribute the commissioning organization when it is not disclosed.

Official sources:
- Terms & Conditions: https://www.surveyusa.com/terms-and-conditions
- Polling history: https://results.surveyusa.com/client/contract.aspx

## Data for Progress

### Methodology and publication discovery

Data for Progress publishes a chronological polling archive and individual release pages. Its methodology disclosure describes SMS text-to-web sampling, commercial voter-file sampling frames, web-panel recruitment, quotas, weighting and nonresponse/measurement limitations. Its research-philosophy page says it publishes question wording, field dates, methodology, weighting, toplines and crosstabs, and that it is a Roper Center data provider.

No explicit open-data, Creative Commons, public-domain or automated-reuse licence was located in the official pages reviewed. Roper Center data-provider status and the availability of public release pages do not establish a redistribution licence for the poll values or downloadable materials.

**Decision: discovery and manual source review only; no automated ingestion, bulk storage or republication until written permission or an applicable licence is documented.** Ask about release-page metadata, topline values, crosstabs, historical retention, public display, derivative analysis, attribution, and any restrictions imposed by clients or data vendors.

Official sources:
- Methodology: https://www.dataforprogress.org/our-methodology
- Research philosophy and transparency: https://www.dataforprogress.org/our-research-philosophy
- Polling archive: https://www.dataforprogress.org/all-polling-copy

## High Point University Poll

### Release and provenance discovery

The official HPU Poll page states that the Survey Research Center posts press releases, summary memos describing methods and content, and presentations. It identifies AAPOR Transparency Initiative charter membership and links directly to recent releases and memo PDFs. The current archive includes an October 2026 HPU/YouGov poll with a U.S. Senate ballot test, demonstrating useful North Carolina Senate-race coverage.

The HPU page does not itself provide a clear open-data or redistribution licence. A co-branded HPU/YouGov release can involve distinct institutional, pollster, sponsor and document rights. AAPOR transparency membership is not a reuse licence.

**Decision: strong manual discovery candidate; automated extraction and republication remain blocked pending written permission/terms clarification.** For each release, record whether HPU, YouGov or another party conducted the fieldwork, who commissioned it, which entity owns the topline and crosstab materials, and what reuse terms apply. Do not infer that HPU's hosting grants rights to YouGov's data or vice versa.

Official source:
- HPU Poll archive: https://www.highpoint.edu/src/hpupoll/

## Updated source decisions

| Source | Technical / methodological value | Rights position | Operational decision |
|---|---|---|---|
| YouGov | Strong public survey methodology and public-data catalogue | CC BY-NC 4.0, but automated extraction expressly requires written permission; commercial dataset uses excluded without consent | **Blocked for automated ingestion pending written permission** |
| SurveyUSA | Public polling archive; results and commissioned-source attribution | Poll results expressly public domain for republication with dual attribution; site terms otherwise non-commercial and do not clearly permit automated extraction | **Manual result reuse may be eligible; automated ingestion blocked pending clarification** |
| Data for Progress | Strong methodology disclosures, archive, toplines/crosstabs | No explicit reuse licence found in reviewed official pages | **Discovery/manual review only; permission required** |
| High Point University Poll | Strong release/memo archive and relevant NC Senate polling | No explicit reuse licence found; co-branded releases require rights-holder-level review | **Discovery/manual review only; permission required** |

## Cross-source implementation rule

Do not change any pollster's ingestion whitelist or create adapters based on this research alone. For every source, record separate decisions for (1) manual fact citation, (2) automated discovery metadata, (3) automated extraction of poll values, (4) storage and retention, (5) public display/republication, and (6) commercial use. A permission for one category must not be silently expanded to the others.


---

# Additional source review — TIPP Insights, Saint Anselm College and Susquehanna Polling

**Research date:** 2026-12-06

## TIPP Insights

The official TIPP Insights site exposes a dedicated TIPP Polls archive with dated releases, stable article links and a navigation link to a TIPP Index and Data Store. The archive is useful for source discovery and contains current polling releases. However, the reviewed official pages did not establish an open-data licence or permission for automated extraction, bulk storage, or republication of toplines and crosstabs. The presence of a paid Data Store also means access to public article pages should not be confused with rights to the underlying structured dataset.

**Decision: manual discovery only; no automated ingestion or public database reuse until written permission or an applicable licence is documented.** Ask TIPP to identify the rights holder, permitted feed/API, reuse rights for toplines and crosstabs, historical retention, commercial scope and required attribution.

Official sources:
- TIPP Insights: https://tippinsights.com/
- TIPP Polls archive: https://tippinsights.com/tag/tipp-poll/

## Saint Anselm College Survey Center

The official Saint Anselm College page describes quarterly New Hampshire voter polls using web-based interviews targeted at known registered voters, with sampling and weighting based on a proprietary voter demographic model. It says weighted marginals, tables and analysis are publicly posted and that each poll releases a questionnaire, responses and methodology statement. The page lists dated releases, including 2026 federal-race polling.

This is strong methodological provenance and a valuable direct source for New Hampshire Senate coverage. But the page carries the College's copyright notice and no explicit open-data or redistribution licence was identified in the reviewed material. Publicly posted responses and tables do not themselves grant permission for systematic extraction, storage or republication.

**Decision: strong manual discovery candidate; automated extraction and republication remain blocked pending written permission or documented licence.** Request terms covering poll values, weighted tables, questionnaire, response data, archive retention, derived comparisons, attribution and any restrictions from funders or partners.

Official source:
- Polling and poll data: https://www.anselm.edu/about/offices-centers-institutes/centers-institutes/new-hampshire-institute-politics/programs/polling

## Susquehanna Polling & Research

The official company website describes a research firm conducting public-opinion polling, with in-house call-center execution and multiple collection modes. The reviewed public homepage is primarily a services/marketing page; it did not provide a public poll archive, structured release feed, or a clear polling-data reuse licence. A copyright notice is present.

**Decision: do not build an ingestion adapter from the current public evidence.** First establish whether the firm publishes public election polls on its own channels, identify individual source releases and their sponsors, and request permission for any automated collection or republication. Treat client-commissioned research as potentially confidential unless a specific public release and reuse right are established.

Official source:
- Company site: https://susquehannapolling.com/

## Updated decisions

| Source | Evidence value | Rights / technical finding | Decision |
|---|---|---|---|
| TIPP Insights | Current dated poll archive; data-store link | No public reuse licence or automated ingestion permission identified | **Manual discovery only; permission required** |
| Saint Anselm College | Detailed methods, questionnaires, weighted tables and response materials | Strong public transparency, but no open-data/republication licence identified | **Manual discovery only; permission required** |
| Susquehanna Polling & Research | Firm describes in-house public-opinion polling capabilities | No clear public election-poll archive or reuse licence identified in reviewed homepage | **No adapter; investigate direct partnership/source releases first** |

No registry flags or ingestion adapters were changed by this research. The correct result of a rights audit is often to keep a technically attractive source out of automated ingestion until the rights are explicit.


---

# Additional source review — EPIC-MRA, Fabrizio Ward and Impact Research

**Research date:** 2026-12-06

## EPIC-MRA

EPIC-MRA appears in third-party poll archives as a source of Michigan Senate and gubernatorial polling. The third-party archive reports several 2026 Michigan releases and links back to original releases, but this is not a licence from EPIC-MRA. During this review, the firm's listed HTTPS homepage failed certificate validation in the discovery source and the underlying site was reached through a non-canonical hosting redirect. The official source's current secure publication/archive path and applicable reuse terms were therefore not established.

**Decision: no adapter and no automated ingestion.** Resolve the official HTTPS domain and certificate issue, identify original release pages and sponsors, and request permission covering extraction, storage and public display. Do not rely on third-party archive rows as original source evidence or reuse authority.

Official/primary-source entry point:
- EPIC-MRA: https://www.epicmra.com

Discovery reference (not a rights source):
- Third-party pollster index: https://www.callthemap.com/polls/pollsters/epic-mra

## Fabrizio Ward / Impact Research

Fabrizio Ward's official site describes the firm as an opinion-research and strategy consultancy. Impact Research's official site describes a public-opinion research and consulting firm. Public AARP releases identify Fabrizio Ward and Impact Research as the bipartisan polling team for specific 2026 state polls, illustrating why pollster identity, sponsor and joint-firm attribution must be stored per release rather than inferred from one registry name.

The reviewed firm pages did not establish an open-data licence or an automated extraction/republication permission. AARP's public release pages may have their own publication terms and should be assessed independently; they do not automatically grant general rights to either pollster's underlying data.

**Decision: manual source discovery only; no automated ingestion or bulk republication pending written permission.** Split the current combined registry label into the actual conducting firms on each poll record where appropriate, and record AARP or other commissioning organisations as sponsors, not as pollsters. Ask each relevant rights holder to clarify rights for the exact release and its toplines/crosstabs.

Official sources:
- Fabrizio Ward: https://fabrizioward.com/
- Impact Research: https://impactresearch.com/
- AARP polling archive (example sponsor/release context): https://www.aarp.org/research/topics/life/info-2026/2026-midterm-election-polls.html

## Updated decisions

| Source | Finding | Decision |
|---|---|---|
| EPIC-MRA | Potential Michigan race coverage; official HTTPS/archive path and rights not established in this pass | **No adapter; resolve official source and rights first** |
| Fabrizio Ward | Commercial research firm; public releases can be co-produced with Impact Research and sponsored by AARP | **Manual discovery only; permission and per-release rights review required** |
| Impact Research | Public-opinion research firm; appears as joint pollster on specific releases | **Manual discovery only; permission and per-release rights review required** |

The pollster registry should not collapse joint polling teams into a single generic label when the source release credits multiple firms. The normalized poll record should preserve each conducting organisation's role and the separate sponsor/client identity.


---

# Verification addendum — exact terms and source corrections

**Verified:** 2026-12-06

This addendum records the exact official terms text fetched during the follow-up review and corrects several source-level details.

## YouGov — explicit automated extraction prohibition

The current US Public Data License page states that public website data is licensed CC BY-NC 4.0, but separately says automated scraping/crawling by bots, crawlers or scripts is not permitted without express written permission. It also prohibits use for AI/ML training and commercial dataset integration without consent. The licence was last updated March 7, 2025.

This is stronger than a generic absence of permission: the automated extraction restriction is express. Keep `automatedIngestionAllowed=false`. The project must also not train or fine-tune models on YouGov public data. A non-commercial editorial exception does not remove the automated collection restriction.

Official source: https://yougov.com/en-us/about/terms/public-data-license

## SurveyUSA — exact current terms URL and scope

The current official terms are available at https://www.surveyusa.com/terms-and-conditions. They identify SurveyUSA as the trade name of Hypotenuse Inc. The terms say the websites are for personal, non-commercial use and generally prohibit downloading, copying, distributing, reproducing, publishing, licensing or creating derivative works without prior written permission, except as expressly stated.

The specific exception says opinion-poll results appearing on the websites are public domain and may be republished if attribution is given to both SurveyUSA and the commissioning organization. This supports a narrow manual republication path for poll results, not a blanket right to reuse every page asset, questionnaire, PDF, graphic or third-party contribution. The terms do not expressly grant permission for systematic automated extraction or bulk database ingestion.

**Decision unchanged:** manual republication of eligible poll results may be possible with both attributions; keep automated ingestion disabled until SurveyUSA confirms it in writing. If a poll does not disclose its commissioning organization, do not omit that attribution requirement—seek clarification or do not republish.

Official source: https://www.surveyusa.com/terms-and-conditions

## Data for Progress — explicit non-commercial and automated-access conditions

The current official Terms and Conditions grant permission to use and copy website material solely for non-commercial purposes, subject to retaining marks and copyright notices. They require prior consent for other uses. They also restrict automated systems that access the website at a rate exceeding what a human could reasonably produce with a conventional browser. The intellectual-property section reserves rights in website content and does not provide an open-data licence.

This is not a public data licence for a commercial polling database. The automated-system clause is not affirmative permission to scrape, store and republish poll values. The general non-commercial limitation and prior-consent requirement still apply.

**Decision unchanged:** no automated ingestion, bulk storage or republication for this project absent written permission specifying the permitted use. Do not treat the public release archive, Roper Center data-provider status, or downloadable toplines as a data-reuse licence.

Official source: https://www.dataforprogress.org/terms-and-conditions

## High Point University / YouGov — cycle correction

The October 28, 2026 HPU/YouGov release is a **2026 North Carolina U.S. Senate ballot test**, not a 2028 Senate poll. The release identifies the Survey Research Center as survey-instrument author and YouGov as the online panel provider; likely-voter sample was 620. It is useful evidence of the quality and release structure of a potential North Carolina source, but it must not be loaded into a 2028 contest.

The HPU Survey Research Center page states that recent HPU polls were fielded with YouGov online panels and earlier surveys used live interviewers. HPU's hosting of a joint release does not establish a general reuse licence for either HPU or YouGov material.

Official sources:
- HPU Survey Research Center: https://www.highpoint.edu/communication/survey-research-center
- October 2026 release: https://www.highpoint.edu/blog/2026/10/hpu-yougov-poll-north-carolina-likely-voters-weigh-in-on-u-s-senate-race-and-more/

## Saint Anselm College — verified current archive path

The current official archive confirms that the Survey Center conducts quarterly New Hampshire voter polls using web-based interviews targeted at known registered voters, with sampling and weighting based on a proprietary voter demographic model. It says it publicly posts weighted marginals, tables and analysis and releases each poll's questionnaire, responses and methodology statement. This materially strengthens the source-provenance assessment, but it does not supply an explicit open-data or redistribution licence.

**Decision unchanged:** manual source discovery only; no automated extraction, storage or public republication without written permission or an applicable licence.

Official source:
- https://www.anselm.edu/about/offices-centers-institutes/centers-institutes/new-hampshire-institute-politics/programs/polling

## Susquehanna Polling & Research — client packet is not an open licence

The May 2024 prospective-client packet contains a section titled Terms and Conditions. The packet describes client deliverables and says they are SP&R property unless otherwise agreed in writing; clients may use deliverables for their intended purpose but may not reproduce, distribute or modify them without prior authorization. This is a strong reason not to infer reuse rights from a publicly downloadable sample packet or client-facing material.

The public site does not provide a clearly documented open public election-poll dataset. A future source relationship should begin with a direct agreement, not an adapter.

Official source:
- https://susquehannapolling.com/wp-content/uploads/2024/05/SPR-Prospective-Client-Packet.pdf

## Updated operational matrix

| Source | Explicit finding | Current decision |
|---|---|---|
| YouGov | CC BY-NC 4.0 plus express no-automated-scraping rule without written permission; commercial dataset/AI restrictions | **Blocked** |
| SurveyUSA | Poll results may be republished with SurveyUSA + commissioning-organization attribution; broader site terms remain restrictive | **Manual, narrow result reuse only; automation not approved** |
| Data for Progress | Non-commercial website-use grant; prior consent for other use; automated systems limited; no open-data licence | **Blocked pending written permission** |
| High Point University | HPU/YouGov 2026 Senate release verified; no general reuse licence found | **Manual discovery only** |
| Saint Anselm College | Detailed public poll materials; no open-data licence found | **Manual discovery only** |
| Susquehanna | Client deliverables restricted absent written agreement; no public poll data licence | **No adapter; direct permission required** |

No source has been granted automated-ingestion permission by this addendum. Registry rights gates remain closed.


---

# Additional source verification — NYT/Siena, EPIC-MRA and Impact Research

**Research date:** 2026-12-06

## New York Times / Siena Research Institute

### NYT content rights

The New York Times Terms of Service, last updated March 3, 2025, explicitly include RSS feeds and APIs within the covered Services. They state that content is for personal, non-commercial use; copying or storing content for other than personal use requires prior written permission. Section 4 prohibits, without prior written consent, automated data mining/scraping/collection, caching or archiving, and use of NYT content to develop or operate AI/ML systems, including grounding or retrieval-augmented generation. NYT's permissions guidance says prior written permission is generally required to use NYT content, with limited exceptions; headlines may be linked to NYT articles.

**Decision: hard block on automated extraction, storage and republication of NYT poll content absent express written permission.** Do not ingest NYT pages, article text, charts, graphics, toplines or crosstabs into the polling database. A headline/link-only reference may be used for source discovery subject to the applicable linking terms, but it is not a poll data record. Do not feed NYT content into Grok or other AI systems without explicit permission.

Official sources:
- NYT Terms of Service: https://help.nytimes.com/115014893428-Terms-of-Service/version/2?kb_language=en_US
- NYT permissions guidance: https://help.nytimes.com/4402896184468-Permissions/115014891408-Obtaining-and-using-Times-content

### Siena source and fieldwork lineage

The current Siena Research Institute page says SRI conducts the Siena New York Poll and regional/statewide/national surveys. It also reports that in 2026 SRI entered a strategic integration with ReconMR, combining SRI's research expertise with ReconMR's multimodal data collection capabilities. SRI's current public pages include dated 2026 polls and methodology material. This is a material provenance update: the registry's single label "Siena College Research Institute (NYT/Siena)" is not enough to represent the separate roles of the institution conducting/designing a survey, the fieldwork/data-collection provider, and the commissioning/publishing partner.

For every NYT/Siena release, the record must separately identify:
- Pollster / research institute credited in the release (Siena Research Institute)
- Fieldwork/data collection provider where stated (ReconMR, or other named provider for that specific release)
- Commissioning/publishing partner (The New York Times where applicable)
- Sponsor/client where separately named
- The original release URL and any NYT-hosted derivative page

The fact that Siena publicly posts its own releases does not grant rights to the NYT's separately published material, and the NYT terms do not automatically determine rights in an independent Siena-hosted release. Each exact release must be reviewed against the terms of the hosting site, the credited rights holder, client/sponsor conditions and any third-party fieldwork agreements.

**Decision: Siena-hosted releases remain manual discovery/review only pending release-specific reuse permission or a clear licence. NYT-hosted content is blocked as above.** No adapter or automated collection is approved.

Official sources:
- Siena Research Institute — About: https://sri.siena.edu/about-us/
- Siena Research Institute — Data Collection and Analysis: https://sri.siena.edu/data-collection-and-analysis/
- Siena public archive: https://sri.siena.edu/

## EPIC-MRA — source path correction

The earlier note that EPIC-MRA's official secure publication path was not established was too broad. Search discovery now identifies the official press room at https://epicmra.com/pressroom.htm and a 2026 survey archive with dated press releases and frequency-report PDFs. A direct content fetch of the press-room page was not successful in this pass, so the exact current page contents and all release-level terms remain to be verified. The official company page describes EPIC-MRA as a Michigan-based survey research firm.

This improves technical discovery but does not establish a reuse licence. Several releases identify media organisations that commissioned questions or surveys; client/sponsor rights must be preserved per release.

**Decision: official archive discovery candidate; no automated ingestion or republication until terms and exact release rights are confirmed.** Do not rely on third-party poll archives as evidence of permission.

Official sources:
- EPIC-MRA company page: https://epicmra.com/company.htm
- EPIC-MRA press room: https://epicmra.com/pressroom.htm

## Impact Research — joint pollster attribution

Impact Research's official April 9, 2025 announcement confirms a joint polling partnership with Republican pollster Fabrizio, Lee & Associates for the Wall Street Journal's national polling. The post links to the WSJ poll releases. This confirms that the registry should not collapse the two firms into one generic source label. A release record should capture each conducting firm and the commissioning/publishing partner separately.

No explicit open-data or automated extraction licence was found in the reviewed Impact Research pages. A publicly linked PDF or partner announcement does not authorize bulk extraction or republication.

**Decision: manual source discovery only; rights review required for each release and rights holder.**

Official source:
- Impact Research announcement: https://impactresearch.com/2025/04/09/impact-research-partners-on-wall-street-journal-poll

## Updated decisions

| Source | New evidence | Decision |
|---|---|---|
| New York Times | Terms expressly prohibit automated scraping, archiving and AI use without written consent; prior permission generally required for content reuse | **Hard block pending written permission** |
| Siena Research Institute | Current archive and methodology; 2026 strategic integration with ReconMR creates additional fieldwork lineage | **Manual review only; model roles per release** |
| EPIC-MRA | Official press room and dated 2026 release archive discovered; exact terms not verified | **Manual discovery only; no automated use** |
| Impact Research | Officially confirms joint WSJ polling with Fabrizio, Lee & Associates | **Manual discovery only; separate pollster/sponsor roles** |

No registry flags or ingestion adapters were changed by this research.


---

# Additional pollster verification — EPIC-MRA, InsiderAdvantage, Fabrizio Ward and HPU

**Research date:** 2026-12-06

## EPIC-MRA

Search discovery confirms an official press-room archive at https://epicmra.com/pressroom.htm. The indexed page lists 2026 surveys, including an August 2026 statewide media frequency report and an August 12 press release. Search-indexed results also identify a March 2026 statewide frequency report with field dates March 19–24, live interviewers, 80% cell-phone participation, and a sample of 600. Historical EPIC-MRA frequency reports identify commissioning media partners, illustrating why sponsor/client lineage must be captured.

Direct fetch of the official press room and company page failed with `target_unreachable` during this pass. Consequently, the current page terms, full archive and release contents were not independently inspected. No explicit open-data licence or automated access permission was found.

**Decision:** retain as a promising manual discovery source for Michigan polling, but no automated adapter or bulk reuse until the official site is accessible and rights are clarified. Search-engine snippets are discovery evidence only, not a basis for ingesting poll values.

Official discovery URLs:
- https://epicmra.com/pressroom.htm
- https://epicmra.com/company.htm

## InsiderAdvantage

The official About page describes a public-opinion polling operation active since 2000, with polls commissioned by television affiliates and print/online publications. The official poll page exposes dated survey summaries and a separate Michigan topline archive. A sample page lists field dates, likely-voter sample size, mixed text/panel mode, weighting variables and margin of error. This gives a viable manual discovery route and confirms that commissioned media work is common.

No public API/RSS feed or explicit open-data/republication licence was verified in this pass. The About and results pages do not establish that InsiderAdvantage or its media clients authorize bulk copying, storage, automated extraction or republication.

**Decision:** manual discovery only; obtain written permission for automation and clarify client/sponsor rights for each commissioned poll. Preserve InsiderAdvantage as pollster and the commissioning media organisation as a separate entity.

Official sources:
- https://insideradvantage.com/about-us-2
- https://insideradvantage.com/mi-top-line-tabs
- https://insideradvantage.com

## Fabrizio Ward

The official Our Polls archive lists recent surveys, including 2026 national and key-state work conducted for the Market Institute, plus earlier commissioned national and targeted congressional-district surveys. It provides field dates, sample sizes, geographies and commissioning organisations for many releases. The About page distinguishes Tony Fabrizio and Bob Ward and describes their separate professional backgrounds; the firm is also identified as one half of the Wall Street Journal's bipartisan polling team.

The archive is useful for source discovery and lineage, but no explicit open-data licence or permission for automated collection, storage or public redistribution was found. Many polls are commissioned by external organisations, so a public memo does not necessarily mean all underlying data rights belong to Fabrizio Ward.

**Decision:** manual discovery only; no automated ingestion or public republication without written permission covering both pollster and client/sponsor rights.

Official sources:
- https://fabrizioward.com/our-polls
- https://fabrizioward.com/about
- https://fabrizioward.com/contact/

## High Point University Poll — fieldwork and attribution refinement

The current HPU Survey Research Center page states that the HPU Poll has reported results since March 2010 and released Poll 128 in October 2026. It says recent polls have used YouGov online panels, while earlier polls used live interviewers at HPU. It also identifies the center's public-service role and AAPOR Transparency Initiative membership.

The October 2026 HPU/YouGov North Carolina poll included U.S. Senate and state Supreme Court ballot tests, but it is a **2026** poll and must not enter the 2028 dataset. The public page confirms that HPU's SRC is responsible for the poll program and that YouGov supplies the online panel for recent surveys. The precise release memo should be retained for per-poll sample frame, panel source and weighting details.

No HPU open-data or redistribution licence was found. YouGov's separate explicit automated-scraping prohibition remains relevant to the panel-provider relationship, but it does not automatically settle ownership of HPU's independently published survey report. Review the HPU release rights separately.

**Decision:** manual discovery only; 2026 Senate poll excluded from 2028; automated collection and republication remain disabled pending permission from the relevant rights holders.

Official sources:
- https://highpoint.edu/communication/survey-research-center
- https://highpoint.edu/blog/2026/10/hpu-yougov-poll-north-carolina-likely-voters-weigh-in-on-u-s-senate-race-and-more/

## Updated source matrix

| Source | Current technical/discovery evidence | Rights decision |
|---|---|---|
| EPIC-MRA | Official 2026 press-room archive found via search; direct fetch unavailable | Manual only; terms and client rights unresolved |
| InsiderAdvantage | Official About, Michigan topline archive and poll summaries | Manual only; no explicit reuse/automation licence found |
| Fabrizio Ward | Official archive with 2026 and commissioned national/CD surveys | Manual only; pollster/client rights unresolved |
| HPU Poll | Official SRC page, release archive and YouGov panel lineage | Manual only; 2026 poll not 2028; no open-data licence found |

All entries remain blocked from scheduled ingestion. No adapter, source approval or publication permission was added.


---

# Additional source review — SurveyUSA, Susquehanna Polling & Research and Data for Progress

**Research date:** 2026-12-06  
**Scope:** Official public-facing pages and reuse terms. This is an operational screen, not legal advice.

## SurveyUSA

### Discovery and methodology

SurveyUSA's official data page links to a public polling archive and crosstabs dating from 2002 to the present. The archive is a useful direct-source discovery route. Individual result pages may carry client/commissioner information and additional attribution language.

### Reuse terms — important public-domain exception

SurveyUSA's current Terms & Conditions contain two provisions that must be read together:

- The general permitted-use section says the websites are for personal, non-commercial use and restricts copying, distribution, publication and derivative use without prior written permission, except where expressly provided.
- A separate section expressly states that opinion-poll results appearing on the websites are deemed public domain and may be republished, provided attribution is given both to SurveyUSA and to the organization that commissioned the survey.

The public-domain clause is a meaningful exception for the poll results themselves. It does **not** automatically establish that every associated asset is reusable: page text, logos, charts, PDF layout, question wording, client materials and third-party material may have separate rights. The archive's own result pages also carry attribution language requiring credit to SurveyUSA.

### Decision

**Conditional manual results-use candidate.** For a specific result that appears on SurveyUSA's own public archive, the published terms support republication of the poll result with dual attribution to SurveyUSA and the commissioning organization. Keep the underlying source page and exact attribution with each record.

**Scheduled ingestion remains disabled** until SurveyUSA confirms in writing that automated retrieval, structured extraction, historical storage and repeated display of the poll-result fields are acceptable under its terms. Do not copy logos, page prose, graphics, full crosstabs or questionnaire assets under the poll-results carve-out without checking their separate status. Where a poll is commissioned, preserve the client/commissioner identity and check for third-party restrictions.

Official sources:
- Terms & Conditions: https://www.surveyusa.com/terms-and-conditions
- Public data/archive overview: https://www.surveyusa.com/data
- Poll history archive: https://results.surveyusa.com/PollHistory.aspx
- Example result/attribution page: https://results.surveyusa.com/client/contract.aspx

## Susquehanna Polling & Research

### Discovery and methodology

The official website identifies Susquehanna Polling & Research, Inc. and its Bartlett Group name, describes public-opinion polling and other research services, and outlines sample-frame design, survey modes and in-house execution. The inspected site does not provide a public polling archive, documented public API/RSS, or a release-level methodology/results repository in the reviewed pages.

The privacy policy describes personal-information handling and SMS survey messaging; it is not a data-reuse licence. The site carries a general copyright notice.

### Decision

**Manual contact/discovery only.** No automated source adapter or ingestion is approved. Request release-specific methodology, client/commissioner lineage, publication terms and written permission for any systematic collection or republication. Do not infer reuse rights from the fact that the firm describes public-opinion polling services.

Official sources:
- Official website: https://susquehannapolling.com/
- Privacy policy: https://susquehannapolling.com/privacy-policy/

## Data for Progress

### Discovery and methodology

Data for Progress maintains an official polling archive with dated releases and an extensive methodology page. The methodology page describes weekly national surveys, SMS text-to-web and web-panel recruitment, voter-file sampling, quotas, weighting, respondent-quality checks and release-specific modes. Each poll's methodology statement remains necessary; do not apply a generic method label to every survey.

Its public-facing mission and work explicitly serve progressive organizations and movement groups. This is relevant sponsor/organizational context, not a reason to discard a poll. The application should disclose pollster identity, sponsor/commissioner, target population, sample frame, mode and weighting separately.

### Rights decision

No explicit open-data, Creative Commons or general commercial redistribution licence was identified in the official pages reviewed for this pass. Public availability of the poll archive and methodology disclosures does not by itself grant permission for systematic extraction, storage or republication.

**Manual discovery only pending written permission.** Do not enable scheduled ingestion, copy full report text or crosstabs, or add the source to a public redistribution path until the rights holder confirms the permitted fields, storage, display, attribution, retention and commercial scope.

Official sources:
- Official polling archive/home: https://www.dataforprogress.org/
- Methodology: https://www.dataforprogress.org/our-methodology

## Registry and automation implications

- Keep `automatedIngestionAllowed=false` for SurveyUSA, Susquehanna and Data for Progress until the specific automated retrieval/storage/display scope is confirmed.
- SurveyUSA's poll-results public-domain clause may support carefully attributed manual republication of the actual poll results appearing on its site; it is not a blanket licence for all page assets or proof that scheduled scraping is permitted.
- Susquehanna remains manual because no suitable public archive/API and no reuse permission were verified.
- Data for Progress remains manual because methodology transparency is strong but a general reuse licence was not found.
- Continue to record sponsor/commissioner and pollster separately; organizational alignment must be transparent and must not be used as a substitute for methodological evaluation.


## Rights-evidence implementation update — 6 December 2026

The application now requires more than a licence label. Migration `db/migrations/008_source_rights_scope.sql` stores a private HTTPS rights-evidence URL, an optional public evidence URL, explicit permitted-use scopes and a permission-grant timestamp. Public poll output requires `public_display`; Grok evidence requires `model_input`; both require `internal_storage` and an approved record. A generic `permission` value without a recorded grant date is insufficient.

Private permission documents are retained behind the reviewer workflow. Only an explicitly public evidence URL may be exposed to visitors or included in Grok context. Existing rows without rights evidence remain ineligible until manually reviewed and backfilled. The migration is covered by isolated PostgreSQL integration tests and has not been applied to any live database.
