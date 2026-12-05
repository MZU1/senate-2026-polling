# U.S. Election Center

An interactive U.S. election platform being prepared for the 2028 presidential, Senate and House elections. The project includes a React/Vite frontend and a Node.js/TypeScript polling-data service backed by PostgreSQL. The 2026 Senate cycle is retained as historical material.

## Election scope\n\nThe 2028 catalogue defines three separate election areas: president (state-level geography, with an explicit national `US` geography), Senate (state-level races), and House (congressional-district races). These are separate datasets and must not be mixed in one polling average. The catalogue is setup metadata only: it intentionally contains no invented candidates, ratings, race rosters or polling numbers. State and district race records must be loaded from verified election-reference data before they are presented as active.\n\nThe 2026 Senate map and its polling snapshot are historical and must not be used as a fallback for 2028.\n\n## 2028 source policy\n\nThe official-source inventory and availability caveats for presidential, Senate and House data are documented in [docs/2028-data-sources.md](docs/2028-data-sources.md). Do not populate the 2028 race roster, candidate lists, district boundaries, ratings or polling figures until they are verified against the cited primary sources.\n\n## Project status

The active frontend entry point now loads a clean 2028 election-center shell. The previous 2026 Senate map component is retained as legacy historical material and is no longer rendered by the active entry point; its embedded snapshot must not be presented as current 2028 polling. When the polling API is configured and reachable, it overlays records returned by the ingestion service for the pollsters that have an implemented adapter.

The ingestion registry contains 13 pollsters. **Emerson College is currently the only pollster with an implemented automated adapter.** Other pollsters remain in the registry for validation and source attribution, but their records are not automatically collected by this pipeline. Do not interpret the registry as a list of fully automated sources.

There is no public production deployment configured by this repository at present. A successful local build or CI run does not mean that a live database, scheduled ingestion service or public API is running.

## Repository layout

| Path | Purpose |
| --- | --- |
| `web/` | React/Vite map application |
| `adapters/` | Pollster-specific source adapters |
| `config/pollsters.ts` | Pollster allowlist, source domains and ingestion metadata |
| `ingestion/` | Ingestion pipeline, pass runner and scheduler |
| `validation/` | Poll validation and duplicate detection |
| `polling-average/` | Poll aggregation and weighting |
| `api/` | HTTP API and response contracts |
| `db/` | PostgreSQL schema, connection and storage implementation |
| `test/` | Automated test suites and fixtures |
| `.github/workflows/ci.yml` | Automated test, type-check and frontend build workflow |

## Requirements

- Node.js 22 or a compatible current LTS release
- npm
- PostgreSQL for the API and ingestion service

## Install and verify

Install the root dependencies and run the automated checks:

```bash
npm ci
npm test
npm run typecheck
```

Install the frontend dependencies and create a production build:

```bash
cd web
npm ci
npm run build
```

The test suites use local fixtures and do not require a live polling source or database. The root TypeScript check covers the API and ingestion code; the Vite build checks the frontend separately.

## Run the data service locally

Create a PostgreSQL database, then apply the schema:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Seed the pollster registry and Senate races from the map's race definitions:

```bash
npx tsx db/seed.ts web/src/SenateMagicWall.tsx
```

Set the database connection string and start the API:

```bash
export DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
export PORT=4001
export INGEST_SECRET="$(openssl rand -hex 32)"
export ALLOWED_ORIGINS="http://localhost:5173"
npx tsx api/server.ts
```

The API exposes:

- `GET /health` — process liveness
- `GET /api/races` — configured races
- `GET /api/polls?raceId=senate_2026&geographicId=IA` — polls for one geography
- `GET /api/polls/emerson?raceId=senate_2026` — Emerson records grouped by state
- `GET /api/polls/average?raceId=senate_2026&geographicId=IA` — weighted average
- `GET /api/ingestion-status?raceId=senate_2026` — ingestion and database status
- `POST /api/ingest` — manually run ingestion; requires `Authorization: Bearer $INGEST_SECRET`

For the frontend, set `VITE_POLLING_API_BASE` to the API origin at build time. For local Vite development, for example:

```bash
cd web
VITE_POLLING_API_BASE=http://localhost:4001 npm run dev
```

The county boundary files are loaded on demand from `/data/counties` by default. Configure `NEXT_PUBLIC_COUNTY_DATA_BASE` if they are hosted elsewhere.

## Automated ingestion

The recurring worker can be started as a long-running process:

```bash
DATABASE_URL="$DATABASE_URL" INGEST_INTERVAL_MS=1800000 npx tsx ingestion/scheduler-daemon.ts
```

The worker runs immediately and then repeats every 30 minutes by default. It must be kept alive by the host. The API's `POST /api/ingest` endpoint can instead be called by an external scheduler. Both paths use the same ingestion-pass implementation.

The ingestion service only fetches sources for which an adapter is registered. It validates records against the pollster allowlist, official source domains and known races, then checks for duplicates before storing them. Failed and rejected records are logged for inspection.

## Data and methodology notes

- Source links, pollster identity, field dates, sample size, population and margin of error should be retained when available.
- Pollster registry entries do not imply that automated collection is implemented.
- The frontend's compiled snapshot remains available when the live API is not configured or cannot be reached. The interface should distinguish that baseline from successfully fetched records.
- Poll averages and race ratings are estimates, not guarantees. Review the underlying poll details and methodology before drawing conclusions.
- Historical pollster adjustments should only be used when their source and definition are documented; missing values should not be inferred.

## Continuous integration

The GitHub Actions workflow runs the six existing test suites, checks the root TypeScript code and builds the frontend on pushes to `main` and `improve/**`, and on pull requests targeting `main`.

## Contributing

Add or update tests when changing parsing, validation, deduplication or weighting behavior. For a new automated source, implement and fixture-test its adapter, then register it in `adapters/index.ts` and `config/pollsters.ts`. Keep source attribution and failure handling explicit; do not silently substitute synthetic or stale records for a failed fetch.
