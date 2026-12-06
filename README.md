# U.S. Election Center

An interactive election-data platform being prepared for the 2028 U.S. presidential, Senate and House elections. The repository contains a React/Vite frontend and a TypeScript polling-data service backed by PostgreSQL. The 2026 Senate cycle is retained as historical material.

## Election scope

The 2028 catalogue defines three separate election areas:

- **President:** national and state-level geography.
- **Senate:** state-level contests.
- **House:** congressional-district contests.

These datasets must never be mixed in one polling average. The catalogue is setup metadata only; it intentionally contains no invented candidates, ratings, race rosters or polling numbers. State and district race records must be loaded from verified election-reference data before they are presented as active.

The 2026 Senate map and its polling snapshot are historical and must not be used as a fallback for 2028. The per-office source-readiness registry records which official evidence is still required; it intentionally keeps all 2028 publication gates closed until a human verifies the relevant cycle-specific source material.

## Data sources and automation status

- [2028 official-source inventory](docs/2028-data-sources.md) documents election-reference sources and boundary caveats.
- [State election authority directory](docs/state-election-authorities.md) records the FEC directory seed for all 50 states plus DC, with page-level and 2028-calendar verification still pending.
- [Senate 2028 expected regular contest roster](docs/senate-2028-regular-contests.md) tracks the 34 expected Class III seats separately from state-certified ballot rosters and special elections.
- [2028 presidential primary calendar](docs/presidential-primary-calendar.md) records a verified subset of official state dates; unverified states remain unknown and all entries remain non-publishable.
- [2028 Democratic early window](docs/democratic-early-window-2028.md) records the six DNC-approved party dates separately from state-run election dates.
- [2028 Democratic delegate-selection rules](docs/democratic-delegate-selection-rules-2028.md) records state-plan submission and approval milestones and the national calendar window.
- [DNC state implementation checks](docs/democratic-state-implementation-2028.md) compares the six early party dates with current state law and identifies conflicts or unresolved implementation choices.\n- [2028 presidential candidate access](docs/presidential-candidate-access-2028.md) records official filing, petition and fee requirements for the six DNC early states, with unknown 2028 details explicitly flagged.
- [2028 Republican early-state framework](docs/republican-early-window-2028.md) records the RNC-approved four-state order and current Rule 16 timing without inventing exact dates.
- [Source acceptance matrix](docs/source-acceptance-matrix.md) is the current compact decision register for official references and polling providers.
- [Automated polling source audit](docs/automated-polling-ingestion.md) documents feed availability, licensing constraints and the phased implementation plan.

**Automated 2028 polling is not live yet.** Emerson College is the only implemented pollster adapter, and it is deliberately restricted to the historical 2026 Senate dataset. ElectionsUSA publishes limited 2028 presidential matchup/primary data and its dataset includes mixed row-level source types and licence obligations; each row needs primary-source and licence review before import. Polling Forecast's documented poll API is labelled for the 2026 cycle, while its 2028 Electoral College item is an early projection, not a poll feed. FiveThirtyEight documents current-cycle and historical poll CSVs and its repository identifies CC BY 4.0, but a complete 2028 feed has not been verified. No third-party 2028 provider is approved for unattended production ingestion.

The ingestion service has a PostgreSQL store, validation, deduplication and ingestion-status reporting. Its pass runner now enumerates configured database races across election cycles; individual adapters still enforce their own supported-cycle boundaries. However, the recurring GitHub Actions schedule is disabled until a deployed API URL and matching secrets are configured. The workflow can be started manually, but that is not a live public polling service.

The active frontend currently presents a 2028 setup shell and is not connected to a live 2028 poll feed. It must show the absence of verified polling rather than reuse 2026 results or present projections as polls.

The readiness source-link checker (`scripts/check-readiness-sources.ts`) deduplicates official election-readiness and polling-provider URLs from both source registries and records HTTP reachability, response status, final URL and check timestamp. It is intentionally a link-health check only: it does not assert that 2028 data is published, current, licensed or accurate. Run it locally with `npx tsx scripts/check-readiness-sources.ts`. The manual GitHub Actions workflow `Readiness source link check` can run against this branch and uploads a 30-day JSON artifact. It is manual-only while this work remains isolated on its feature branch; scheduled monitoring is not enabled.

## Repository layout

| Path | Purpose |
| --- | --- |
| `web/` | React/Vite election-center frontend |
| `adapters/` | Pollster-specific source adapters |
| `config/elections.ts` | Election-year and office catalogue |
| `config/election-readiness.ts` | Per-office official-source gates and publication readiness checks |
| `config/state-election-authorities.ts` | Official election authority directory for 50 states plus DC; seeded entries remain unverified |
| `config/senate-2028-regular-contests.ts` | Provisional 34-seat Class III roster; all seats remain non-publishable pending state confirmation |\n| `config/presidential-candidate-access-2028.ts` | Official-source presidential candidate filing and ballot-access facts for six DNC early states; all non-publishable pending 2028 notices |
| `config/pollsters.ts` | Pollster allowlist, source domains and ingestion metadata |
| `ingestion/` | Ingestion pipeline, pass runner and scheduler |
| `validation/` | Poll validation and duplicate detection |
| `polling-average/` | Poll aggregation and weighting |
| `api/` | HTTP API and response contracts |
| `db/` | PostgreSQL schema, connection and storage |
| `docs/` | Source inventories, methodology and implementation notes |
| `test/` | Automated test suites and fixtures |
| `.github/workflows/` | Continuous integration and optional ingestion scheduler |

## Requirements

- Node.js 22 or compatible current LTS
- npm
- PostgreSQL for the API and ingestion service

## Install and verify

```bash
npm ci
npm test
npm run typecheck

cd web
npm ci
npm run build
```

The test suites use local fixtures and do not require a live polling source or database. The root TypeScript check covers the API and ingestion code; the Vite build checks the frontend separately.

## Run the data service locally

Create a PostgreSQL database and apply the schema:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

For an existing database created before the provenance update, apply the additive migration instead of recreating tables:

```bash
psql "$DATABASE_URL" -f db/migrations/002_poll_provenance.sql
psql "$DATABASE_URL" -f db/migrations/003_methodology_disclosures.sql
psql "$DATABASE_URL" -f db/migrations/004_poll_review_audit.sql
```

The migration preserves existing records and marks their source rights as `unknown` and review state as `legacy_unreviewed`; it does not retroactively grant reuse permission.

Seed the legacy Senate registry and races from its historical map definitions:

```bash
npx tsx db/seed.ts web/src/SenateMagicWall.tsx
```

Set the database connection string and start the API:

```bash
export DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
export PORT=4001
export INGEST_SECRET="$(openssl rand -hex 32)"
export ALLOWED_ORIGINS="http://localhost:5173"
export REVIEW_SECRET="$(openssl rand -hex 32)"
export REVIEWER_ID="editorial-reviewer"
npx tsx api/server.ts
```

The API exposes:

- `GET /health` — process liveness
- `GET /api/races` — configured races
- `GET /api/polls?raceId=senate_2026&geographicId=IA` — compact map rows for one geography
- `GET /api/polls/details?raceId=president_2028` — approved-only poll details across all geographies; pass `geographicId=` for national-only records or a code such as `IA` for one geography. The response includes `geographyScope` (`all`, `national` or `specific`). Public records include original-source attribution, licence, methodology and AI disclosures.
- `GET /api/polls/emerson?raceId=senate_2026` — Emerson records grouped by state
- `GET /api/polls/average?raceId=senate_2026&geographicId=IA` — weighted average
- `GET /api/ingestion-status?raceId=senate_2026` — ingestion and database status
- `GET /api/admin/review-queue` — private pending-review queue; requires `Authorization: Bearer $REVIEW_SECRET`
- `POST /api/admin/polls/:pollId/review` — approve/reject with a reason; requires `REVIEW_SECRET` and a configured `REVIEWER_ID`
- `POST /api/ingest` — run ingestion; requires `Authorization: Bearer $INGEST_SECRET`

For the frontend, set `VITE_POLLING_API_BASE` to the API origin at build time. For local Vite development:

```bash
cd web
VITE_POLLING_API_BASE=http://localhost:4001 npm run dev
```

## Ingestion architecture

The long-running worker can be started with:

```bash
DATABASE_URL="$DATABASE_URL" INGEST_INTERVAL_MS=1800000 npx tsx ingestion/scheduler-daemon.ts
```

It runs immediately and then repeats every 30 minutes by default. Alternatively, an external scheduler can call the authenticated `POST /api/ingest` endpoint. Both paths use the same ingestion-pass implementation.

Only sources with a registered adapter are fetched. Records are checked against the pollster allowlist, official source domains and known races, then validated and deduplicated before storage. Failed and rejected records are logged for inspection. See the [automation source audit](docs/automated-polling-ingestion.md) before adding a provider.

## Data and methodology principles

- Retain source links, pollster identity, field dates, sample size, population, margin of error and attribution when supplied.
- Keep provider identity separate from the original pollster, with row-level licence, source grade, retrieval timestamp, parser version, payload hash and correction lineage where available.
- Aggregator rows require an approved licence, Grade A/B provenance, a primary-source URL and explicit human approval. CC BY-SA rows are quarantined until a separately licensed storage/publication layer exists.
- `GET /api/polls/details` uses a strict public projection: it omits internal provider IDs, parser versions, raw excerpts and payload hashes while retaining original-source links and public methodology disclosures.
- Public poll endpoints and weighted averages include only `approved` rows with `CC-BY-4.0`, `public-domain` or explicit `permission` reuse clearance. Pending, rejected, legacy-unreviewed, unknown-rights and CC BY-SA rows remain private.
- Human review decisions are written to the append-only `poll_review_events` audit table with reviewer identity, timestamp and reason. Keep `REVIEW_SECRET` server-side; never embed it in the public frontend. An admin UI must use a server-side authentication proxy.
- Retain AAPOR-aligned methodology disclosures where the original release provides them: sample method/frame, human response count, AI use/tasks/oversight, weighting, data-quality procedures and limitations. Unknown fields remain unknown; synthetic responses are never represented as human poll participants.
- Missing source data stays null; it is never silently inferred.
- Pollster registry entries do not imply that automated collection is implemented.
- Keep polls, model projections, forecasts and certified election results as distinct data types.
- Display freshness and source provenance; never imply that stale or unavailable data is live.
- Add fixture-backed tests for every new parser and negative tests for wrong-cycle, unknown-race and unapproved-source records.

## Continuous integration

GitHub Actions runs the automated test suites, root TypeScript check and frontend production build on pushes to `main` and `improve/**`, and on pull requests targeting `main`.

## Contributing

Changes should include tests and source documentation. Keep all work on the improvement branch until it is reviewed; do not merge or deploy without explicit approval.
