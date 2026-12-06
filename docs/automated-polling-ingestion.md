# Automated polling data: source audit and implementation plan

**Audit date:** 6 December 2026  
**Scope:** 2028 presidential, U.S. Senate and U.S. House polling  
**Status:** source discovery completed; no third-party feed is yet approved for production ingestion.

## Executive decision

Do not connect a broad aggregator feed directly to the production poll table yet. The available services are useful discovery and research sources, but the audit found important gaps between a feed being technically accessible and its rows being suitable for this site's 2028 polling dataset.

The current ingestion pipeline is deliberately conservative: a poll must map to a known race, pass arithmetic and metadata validation, and link to a source domain approved for the named pollster. Keep those controls. Add provider-level provenance and explicit licence metadata before accepting aggregator-supplied rows whose underlying pollster source differs from the feed host.

## Research-tool findings and confidence

A TinyFish deep-research report was used as a discovery aid (5 December 2026). It is useful for locating candidate providers, endpoints, licensing leads and implementation risks, but it is not itself a data source or legal opinion. Its broad summary describes several open APIs and 2028 coverage; those claims must be reconciled with direct endpoint inspection before implementation.

In particular, direct inspection of the ElectionsUSA sample feed found records marked `source_type=wikipedia`, while the research report describes broader structured coverage. The inspected ElectionsUSA data is therefore not approved for automatic poll ingestion. Use it only to discover candidate poll releases; verify each record against its original pollster/commissioning source and preserve the applicable attribution and share-alike obligations. Do not ingest provider-calculated averages as individual polls.

The live Polling Forecast data page documents `/api/us/polls` as the polls of the 2026 cycle and lists the 2028 Electoral College item separately as an early projection. A separate 2028 forecast method page says it uses early 2028 polls, but that does not establish a public, stable raw-poll endpoint. No Polling Forecast adapter is approved until a distinct endpoint, current 2028 records, row-level source grade, terms and update behaviour are independently reproduced and fixture-tested.

**Decision:** TinyFish is helpful for research and source discovery, not a substitute for source verification. No third-party aggregator is currently trusted as an unattended production import source. A source may be used only after its live records, original provenance, licence/terms and correction behaviour pass the acceptance checks below.

## Source findings

| Source | Machine-readable access | What the audit confirmed | 2028 suitability |
|---|---|---|---|
| [Polling Forecast](https://pollingforecast.com/us/data) | Public CSV/JSON downloads and API; no key reported | Its current data page describes the 2026 polls dataset separately from a **2028 Electoral College early projection**. A separate research note claims its internal database includes polls from the 2028 cycle, but this is not equivalent to a documented, downloadable 2028 poll endpoint with a verified row-level fixture. The 2026 polls table mixes direct-release/commissioned rows with Wikipedia-derived CC BY-SA 4.0 rows. | **No-go for automated 2028 ingestion for now.** Require the exact 2028 poll endpoint, real sample rows, row-level licence/source grade and terms to be independently reproduced before writing an adapter. Never ingest the early Electoral College projection as polls. |
| [ElectionsUSA](https://electionsusa.org/data) | Public CSV/JSON downloads and static JSON endpoints; descriptive User-Agent requested | It publishes limited 2028 presidential matchup and primary endpoints. The data page documents poll-level CSV rows with pollster, sponsor, fieldwork dates, sample/population, candidate shares and source URLs, and lists `source_type` values including `seed`, `wikipedia` and `manual`. Its terms state that the compilation is CC BY 4.0 while Wikipedia-derived rows are CC BY-SA 4.0. Actual 2028 row-level source types still need to be inspected before any import. The feed also exposes a weighted average/trend, which is not raw poll data. | Discovery and cross-checking only for now. Do not ingest its averages or trust every row automatically. A presidential-only adapter may be considered after verifying each underlying poll against its original release, preserving the row-level CC BY-SA attribution/share-alike requirements and resolving candidate matchup semantics. No equivalent verified Senate/House feed was found. |
| [Decision Labs](https://decisionlabs.ai/docs/api) | Public JSON API and OpenAPI 3.1; documented rate limits | The documented bulk poll export is for the 2026 cycle. Underlying source data remains subject to original licences. | Not a 2028 polling source at present. |
| [FiveThirtyEight poll data](https://github.com/fivethirtyeight/data/blob/master/polls/README.md) | Publicly documented CSV URLs for presidential, Senate, House and other poll categories | The README documents current and historical CSV locations, and the repository identifies a CC BY 4.0 licence. The current files are defined relative to the most recent election; this does not by itself establish a verified, complete 2028 poll dataset or settle attribution/provenance for every underlying record. | **Research only** until current CSV content, actual 2028 cycle coverage, source lineage and attribution requirements are verified. Useful historical research candidate. |
| [YouGov](https://yougov.com/en-us/topics/topic/Elections) | Public reports; no confirmed open polling API in this audit | Its public-data terms and anti-automation restrictions need to be respected; do not scrape it without written permission. | Manual/source-link workflow only unless permission or a documented licensed feed is obtained. |
| [PollResults.org](https://pollresults.org/api/) | Public API documented for president, Senate and other poll categories | The API describes itself as synced from The New York Times and says its access is free for non-commercial use under CC BY 4.0. This is a third-party service's description, not a verified NYT direct licence or a commercial redistribution grant. | **No-go for this project's production data layer** until commercial use, source terms, attribution obligations and the exact poll-level provenance are clarified in writing. |
| Direct pollster releases | Usually HTML, PDF or press releases rather than stable feeds | Availability, automation permissions and reuse terms vary by pollster. Some providers explicitly restrict automated access or redistribution. | Build individual adapters only after source-specific terms and robots rules are checked. |

The endpoints and terms above were checked on 5–6 December 2026. The current provider-specific cycle and licence decisions are summarized in [the source acceptance matrix](source-acceptance-matrix.md). The ElectionsUSA sample endpoint reported 20 total underlying polls (7 included in its weighted average) as of 5 December 2026; this is a source inventory, not a count of verified 2028 election polls for our product. The sample records included original source links, but the inspected CSV rows were marked `wikipedia`, and the API response did not supply all fields our normalized poll model expects (notably a consistently structured margin of error). A public URL is not, by itself, evidence that the underlying poll figures may be republished. Keep a dated source/terms review with each production connector.

## 6 December 2026 — primary-source verification update

### Census / House geography

The Census Bureau's 2026 TIGER/Line page says that the 2026 files were released on October 14, 2026 and represent legal boundaries as of January 1, 2026. The congressional-district products are explicitly for the 120th Congress (CD120), not the 121st Congress elected in 2028. The Bureau's current congressional-district page describes the 120th Congress products and says district boundaries are collected from state liaisons for each new Congress.

**Decision:** keep the House map in setup state. Do not silently use CD120 as the definitive 2028 district layer. Revisit the Census page when the Bureau publishes the 121st Congress product set; verify state-submitted plans and preserve vintage, download URL, retrieval date and checksum. For historical 2026 display, use the corrected November 10, 2026 files, not the original release.

### AAPOR / methodology disclosure

AAPOR's official Standards and Ethics page identifies its Code as **revised June 2026**. It states that participants/respondents are human beings; AI-generated, inferred or modelled responses are not research participants and must be identified as AI-created. Its disclosure section requires information about sampling method and frame (including opt-in/non-probability and AI-generated samples), human response counts, study limitations, and disclosure of AI tasks and human oversight when AI is used for data collection or processing.

AAPOR's Transparency Initiative is a separate voluntary disclosure programme. AAPOR explicitly says it does not judge the approach, quality or rigor of methods being disclosed. Therefore, the product must not use TI membership as a pollster quality score or quality certification.

**Implementation implication:** extend poll metadata and the public poll detail view to capture AI involvement, sample type/frame, human response count, AI task and oversight where reported. Missing values remain explicitly unknown; these are disclosures to retain from source methodology, not values we infer.

### NYT / third-party API lead

A third-party API called PollResults.org documents president-cycle endpoints and says its data is synced from The New York Times, while also stating that its service is provided for free on a non-commercial basis under CC BY 4.0. This does **not** establish an unrestricted commercial reuse grant from the NYT or PollResults.org. It is not approved for production ingestion. The direct NYT data source and terms remain unverified in this audit; do not describe PollResults.org as an official NYT API.

### Decision

No external aggregator has passed the full production gate as of this update. Continue with primary pollster releases and manually reviewed, fixture-backed records. Do not enable a scheduled third-party feed based only on an accessible endpoint or a provider's own licence summary.

## Production acceptance rules

A source connector must not be enabled until all of these are true:

1. **Cycle and race are explicit.** Only rows that identify an eligible 2028 contest can enter a 2028 dataset. A date alone is not enough to determine the election cycle.
2. **Pollster identity is resolved.** Preserve the named pollster separately from the aggregator/provider that supplied the row. Never label the aggregator as the pollster.
3. **Primary source is retained.** Store the pollster's release URL where available, plus the provider URL, provider row ID and retrieval timestamp.
4. **Licence is row-aware.** Retain the source grade and licence. Exclude rows with unknown, incompatible or unclear reuse terms pending review. CC BY-SA material must not silently be mixed into a differently licensed export.
5. **No unsupported inference.** Missing sponsor, sample size, population, field dates, margin of error or candidate share stays null. Do not infer candidate identities from a matchup label.
6. **Race/candidate matching is deterministic.** Unknown candidates, ambiguous race labels, non-election issue polls and approval/favorability polls go to a review queue rather than a contest average.
7. **Arithmetic is checked.** Candidate shares and undecided/other values must pass validation. Re-uploads and corrections must be recorded, not silently overwritten.
8. **Attribution is visible.** Show the provider and pollster attribution required by the applicable licence alongside the poll details and in downloadable datasets.
9. **Fetch policy is respected.** Respect published rate limits, robots directives and terms. Treat 401, 403, 429 and 503 as a stop/manual-review condition; never work around a block.
10. **Audit trail is durable.** Preserve a content hash, retrieval timestamp, parser version and correction/supersession relationship for each accepted source record.

## Recommended phased rollout

### Phase 1 — safe foundations (current branch)

- Keep the 2028 election catalogue separate from historical 2026 Senate records.
- Keep the Emerson adapter restricted to its known 2026 Senate scope.
- **Implemented on 6 December 2026:** the normalized poll model and PostgreSQL schema now distinguish provider from original pollster and retain provider record ID/URL, original source URL, row-level licence, source grade/type, retrieval time, optional payload SHA-256/parser version, review state and superseded-poll pointer.
- **Implemented on 6 December 2026:** an additive migration is available at `db/migrations/002_poll_provenance.sql`; existing rows are explicitly marked `unknown` licence and `legacy_unreviewed`, not silently treated as cleared.
- **Implemented on 6 December 2026:** validation rejects unknown/restricted licences, incomplete aggregator lineage, Grade C aggregator rows, unreviewed aggregator records and CC BY-SA records. Share-alike rows are quarantined until a separately licensed storage/publication layer is implemented.
- Fixture tests cover accepted Grade A/B CC BY-4.0 aggregator lineage and the rejection/quarantine cases above.
- **Implemented on 6 December 2026:** public poll endpoints and weighted averages now select only explicitly approved records with CC BY-4.0, public-domain or documented permission reuse rights; pending, rejected, legacy-unreviewed, unknown-rights and CC BY-SA records are excluded.
- **Implemented on 6 December 2026:** a private review API supports a pending queue and reasoned approve/reject decisions behind a separate server-side `REVIEW_SECRET`; approval policy blocks unknown/restricted/share-alike rights, Grade C aggregators, incomplete aggregator lineage and synthetic AI-only samples.
- **Implemented on 6 December 2026:** each review decision is written to an append-only `poll_review_events` audit table with reviewer identity, timestamp and reason. The secret must not be embedded in the public frontend; an admin UI needs a server-side authentication proxy.
- Remaining before a provider adapter: direct verification of live 2028 rows and provider terms, a parser fixture from the real endpoint, and a separate share-alike data layer if those records are ever to be supported.
- Keep the UI honest: show "No verified 2028 polling yet" rather than reusing 2026 polls or displaying hypothetical projections as polls.

### Phase 2 — first approved feed

- Treat ElectionsUSA's 2028 matchup endpoints as a discovery index, not a trusted bulk import.
- Start with a narrowly scoped presidential adapter only after independently verifying each underlying poll against its primary release, recording its original pollster, sponsor, source URL, field dates, sample/population and licence lineage.
- Route Senate and House feeds separately; do not assume the provider has adequate coverage because presidential endpoints exist.
- Add a corrections log and provider freshness status to the API.

### Phase 3 — broader coverage

- Add direct pollster adapters only after a written source/terms review and a fixture from the real release.
- Seed Senate contests and House districts from authoritative election-reference data, including special elections and the correct congressional-district vintage.
- Keep House projections in a separate model/projection type. A projection must never be rendered or exported as a poll.
- Publish source notes, methodology, data freshness and a downloadable provenance manifest.

## Current repository status (important)

The repository has an adapter-based ingestion pipeline, PostgreSQL storage, validation, deduplication and an ingestion-status API. Emerson is the only implemented pollster adapter, and it is intentionally limited to the historical 2026 Senate race.

The recurring GitHub Actions ingestion schedule is currently disabled because there is no configured deployed API URL or ingestion secret. The workflow can be run manually, but that is not the same as a live automated polling service. The 2028 frontend is currently a safe setup shell and is not yet connected to an active 2028 poll feed.

**Therefore: automated 2028 polling is not live yet.** Provider/original-source provenance, row-level licence fields, methodology disclosures, race-aware ingestion, approval-only public queries and a private review API are already implemented. The current blocking milestone is to verify a real 2028 poll source and its rights at row level, then build a narrowly scoped adapter with real-source fixtures and negative tests. The cycle-aware runner enumerates configured database races, while each adapter remains responsible for refusing unsupported cycles. Do not claim that polls update automatically on the public site until the API, database, scheduler and frontend connection have all been deployed and verified end to end.


### Public provenance and methodology endpoint — implemented 6 December 2026

- `GET /api/polls/details?raceId=...` returns approved, reuse-cleared poll records with original source URL, pollster/sponsor, field dates, sample/population, margin of error, candidate shares, AAPOR-aligned methodology fields, licence, source grade, review state and correction lineage.
- Omit `geographicId` to return all geographies for the race; pass `geographicId=` for national-only records or a geography code (for example `IA`) to filter to one geography. The response includes `geographyScope` (`all`, `national` or `specific`) so an all-geographies result is not confused with national polling.
- The response is built through a strict public projection. Internal provider identifiers, raw excerpts, parser versions, raw payload hashes and private provider URLs are not exposed.
- A fixture-backed test verifies attribution and methodology retention and checks that internal ingestion metadata is excluded.
- The 2028 screen now explains the public disclosure standard, but it remains an honest setup view: the frontend is not yet connected to a live 2028 polling feed.

 
## 6 December 2026 — explicit rights evidence and scope

The initial provenance model stored a licence label, but that alone was not enough to prove the exact permission relied on by the application. Migration db/migrations/008_source_rights_scope.sql adds:

- rights_evidence_url: private/internal HTTPS link to the applicable licence terms or written permission record.
- rights_evidence_public_url: optional public HTTPS link, used only when the evidence itself is intended for public access.
- rights_scope: explicit allowed uses, including internal_storage, public_display, model_input, automated_retrieval, commercial_use, crosstab_use and questionnaire_use.
- permission_granted_at: required timestamp for records relying on an individual permission grant.

The gates are intentionally separate:

1. Ingestion validation requires rights evidence and internal_storage scope for records carrying a reusable licence.
2. Human review can approve the factual/source record once its storage rights are documented; this does not itself make the record public.
3. Public poll endpoints require public_display in addition to internal_storage, HTTPS rights evidence and human approval.
4. Grok evidence selection and claim approval require model_input in addition to internal_storage, HTTPS rights evidence and human approval.
5. Permission-based records also require a recorded grant date. A bare permission string is not sufficient.
6. Scheduled ingestion remains separately blocked unless the pollster registry's automatedIngestionAllowed flag is true. Record-level rights scope does not automatically grant a source-wide automation permission.

Private permission documents are not exposed through the public poll API or sent to Grok. Only the optional rights_evidence_public_url may be shown publicly or included as model context. Existing records with no rights evidence or scope are not silently upgraded. They remain excluded from public display and Grok input until the evidence is reviewed and backfilled. Migration 008 is additive and has been included in isolated PostgreSQL integration tests; it has not been applied to any live database.

This is an operational rights-control mechanism, not a legal determination that any particular licence covers a specific use. The evidence URL and scope must be reviewed against the actual source terms and, where needed, written permission.
