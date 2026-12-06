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
