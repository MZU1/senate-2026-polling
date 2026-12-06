# FEC candidate registry integration

## Purpose

The FEC is the authoritative federal campaign-finance filing source. Its candidate search API can identify federal candidates registered for the 2028 election cycle. This is a candidate-registration and finance reference layer, not a poll feed and not a state ballot-access certification feed.

The FEC defines a federal candidate for reporting purposes as an individual who raises or spends more than $5,000. The individual must file Form 2 within 15 days after becoming a candidate. The FEC separately instructs House and Senate candidates to consult the relevant state election authority for ballot access.

Sources:
- [OpenFEC API documentation](https://api.open.fec.gov/developers/)
- [FEC candidate registration guidance](https://www.fec.gov/help-candidates-and-committees/filing-reports/registering-candidate/)
- [FEC ballot access guidance](https://www.fec.gov/help-candidates-and-committees/registering-candidate/gaining-ballot-access/)
- [FEC Senate candidate browser](https://www.fec.gov/data/candidates/senate/)

## Implemented

- `integrations/fec/candidates.ts` queries `/v1/candidates/search/` with `cycle=2028`, `office=S`, a state abbreviation and 100 records per page.
- Pagination is bounded to prevent an unexpectedly large run.
- Candidate IDs are the stable identity key; malformed records, other offices and other states are excluded.
- HTTP errors (including 429 rate limiting), network errors and malformed JSON fail closed.
- The API key is supplied by the caller or read from server-only `FEC_API_KEY`; it is never hard-coded or exposed to the browser.
- Candidate data is typed separately from polls and from state ballot-access requirements.
- Every normalized candidate defaults to `stateBallotStatus: unknown` and `publishable: false`.
- `db/migrations/005_fec_candidate_registry.sql` creates a separate table; FEC candidates never enter the polls table or poll averages.
- Airtable has a separate `FEC Candidate Registry` table. No speculative candidate names have been seeded.

## Operational safeguards

1. Never infer ballot qualification from FEC registration, FEC candidate status, a committee ID or campaign receipts.
2. Keep state ballot evidence URL and state ballot status independent from FEC fields.
3. Do not publish a candidate as ballot-qualified until the state election authority's official filing or certification source verifies it.
4. Store the API key only as a server-side secret. Do not put it in Vite variables, browser code, Airtable records, commits or logs.
5. Respect FEC API rate limits. Stop and retry later on HTTP 429; do not rotate keys or bypass throttling.
6. Treat FEC candidate and committee information as a financial filing registry, not a comprehensive list of every person considering a campaign.
7. Do not interpret absence from the FEC API as proof that a person is not running or cannot access a ballot.

## Not yet active

The client is fixture-tested but is not scheduled, connected to a live API key, or writing to production storage. The Airtable table is a review destination, not an active sync. No candidate records are fabricated or pre-populated.
