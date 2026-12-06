# 2028 source acceptance matrix

**Review date:** 6 December 2026  
**Purpose:** distinguish official election references, methodology standards, discovery indexes and poll providers before any automated ingestion.

This matrix is an engineering source register, not a legal opinion. A reachable URL, public API or provider's own licence statement is not sufficient approval for production use.

## Official election reference sources

| Source | Appropriate use | Guardrail |
|---|---|---|
| [Federal Election Commission](https://www.fec.gov/data/) | Federal candidate/committee campaign-finance filings | Registration is not the same as state ballot certification. Do not use as a complete candidate roster or polling source. |
| [U.S. Election Assistance Commission state directory](https://www.eac.gov/voters/register-and-vote-in-your-state) | Find official state and local election offices | Follow through to the state authority; the EAC says its summaries should be checked against linked state/local sources. |
| [NASS Can I Vote](https://www.nass.org/can-I-vote) | Additional directory to official state election websites | Directory only; record the actual state authority as the source for each contest/date. |
| [Census congressional districts](https://www.census.gov/programs-surveys/decennial-census/about/rdo/congressional-districts.html) | Congress-specific House geography | CD120 / 2026 is not definitive 2028 geography. Wait for 121st Congress products and verify state plans and legal changes. |
| [AAPOR Standards and Ethics](https://aapor.org/standards-and-ethics/) | Methodology and AI transparency expectations | Professional standard, not a poll feed, licence or quality certification. |

## Polling source candidates

| Source | What current documentation says | Decision |
|---|---|---|
| [ElectionsUSA](https://electionsusa.org/data/) | Publishes limited 2028 presidential matchup/primary JSON, CSV poll records, and computed averages/trends. Its terms state compilation CC BY 4.0 and Wikipedia-derived rows CC BY-SA 4.0. | Discovery only. Preserve row-level source type/licence; verify every underlying poll against its original release. Never ingest averages as raw polls or silently mix CC BY-SA rows into a CC BY-only dataset. |
| [Polling Forecast](https://www.pollingforecast.com/us/data) | Documents `/api/us/polls` as polls of the 2026 cycle, separately from a 2028 Electoral College early projection. It describes row-level licences, including Wikipedia-derived Grade C CC BY-SA rows. | Blocked for 2028 polling adapter until a distinct raw 2028 endpoint and real records are verified. The 2028 projection is not a poll feed. |
| [FiveThirtyEight poll data](https://github.com/fivethirtyeight/data/blob/master/polls/README.md) | README lists current-cycle and historical CSVs for President, Senate and House; repository identifies CC BY 4.0. Current files are defined relative to the most recent election. | Research only until actual 2028 rows, current vintage, provenance and dataset-specific reuse requirements are checked. |

## Acceptance gates for any polling adapter

1. Confirm the record is a poll, not an average, forecast, projection, approval series or election result.
2. Confirm election cycle, office, contest and geography.
3. Preserve pollster separately from provider/aggregator.
4. Store original poll release URL and provider record URL/ID.
5. Preserve row-level licence, source grade, attribution and any share-alike obligations.
6. Retain field dates, publication date, sample size, population, sample frame/method, margin of error and candidate shares as reported.
7. Record AI use/tasks/oversight and human response count when disclosed; unknown remains unknown.
8. Preserve retrieval timestamp, payload hash, parser version and correction/supersession lineage.
9. Respect terms, rate limits, robots directives and access controls; blocked sources go to manual review, never circumvention.
10. Require a fixture-backed parser test and human approval before production publication.

## Current implementation boundary

- No third-party 2028 poll source is approved for unattended production ingestion.
- The existing Emerson adapter remains limited to the historical 2026 Senate scope.
- The public poll API exposes only approved records with cleared reuse rights.
- Airtable is the human source-review and intake workspace; PostgreSQL remains the application's data store.
- The recurring ingestion schedule remains disabled until deployment and secrets are configured.
