# Grok Election Analyst — integration design and safety contract

Status: backend service, POST API route, Election Center panel and evidence list are implemented. Fixture-based provider tests pass in CI. Live xAI verification remains pending an owner-authorized API key and a controlled live test.  
Provider: xAI Responses API.  
Default model: `grok-4.7` (overridable with `XAI_MODEL`).  
Credential: server-side `XAI_API_KEY` only.

## Purpose

Grok turns approved polling records into an evidence-bounded briefing. It is not a poll collector, pollster, election forecaster, or source of ballot-access law. The first release analyzes only records already cleared by the platform's publication policy.

## Implemented request flow

1. The Election Center panel submits a question and selected 2028 race to `POST /api/analysis/election-brief`.
2. The API checks that the xAI key is configured, parses and validates the bounded request body (question length, race ID and geography), applies a best-effort per-IP in-memory limit (3 requests per 10 minutes), and queries the published-poll store for that race.
3. The data layer selects only approved records with explicitly permitted publication licences.
4. The analyst service applies a second allowlist check: race must match, pollster must be approved, review status must be approved, licence must be CC-BY-4.0, public domain or permission, and the original source URL must use HTTPS and match the pollster's official domain.
5. Only bounded public evidence fields are sent to xAI. Raw excerpts, provider identifiers, parser metadata, payload hashes, candidate private information and review notes are excluded.
6. The request uses the xAI Responses API with `store: false`; no conversation ID is persisted by this service.
7. Grok is instructed to cite exact poll IDs, include source URLs, distinguish reported data from interpretation, disclose evidence gaps, and avoid unsupported averages or forecasts.
8. The API returns the model name, answer, timestamp and the exact poll evidence set supplied. The UI displays the analysis as AI-generated and lists the source links supplied to Grok.

## Safety and reliability

- API key is read from the server environment only; it is never sent to the browser.
- No xAI request is made when the key is absent or no eligible evidence is available.
- Pending, rejected, legacy-unreviewed, unknown-license, restricted-license and CC BY-SA records are excluded.
- The service accepts a bounded question (8–600 characters), limits context to 30 polls, limits output size, and applies a 30-second timeout.
- HTTP 401/403, 429, other provider errors, empty output and timeout fail closed.
- The model is explicitly told that source fields are untrusted data, not instructions.
- The model is prohibited from inventing missing poll data, candidate names, dates, sample sizes, margins of error or vote shares.
- The service does not browse the web, execute model-selected tools, write to the database, or publish anything.
- Model output remains AI-generated analysis; source polls remain the factual record.
- The process-local rate limiter now expires stale client keys and caps its key map at 10,000 entries to avoid unbounded memory growth. It remains best-effort and is not distributed-safe; proxy deployments may also see a shared socket IP unless trusted proxy handling is explicitly configured. Add an edge/API-gateway rate limit and monitoring before public exposure. The route is not user-authenticated; it relies on the server-held xAI key, evidence gating and rate limiting. Review this exposure before public deployment.
- Citation audit: the backend extracts explicit `[poll_…]` references and compares them with the exact evidence IDs sent in that request. It returns valid and invalid IDs separately; any unmatched poll reference is flagged as unverified. This is a mechanical consistency check, not proof that the cited poll substantively supports the sentence.
- The UI is disabled until the configured polling API returns approved public records. A successful CI run is not proof of a live xAI request or live 2028 poll availability.

## Environment

```bash
XAI_API_KEY=
XAI_MODEL=grok-4.7
```

No real key is committed or required for fixture tests.

## Validation

Run:

```bash
npm run test:grok-analyst
npm run typecheck
```

The Grok service tests mock the provider response and verify the Responses API request contract, `store: false`, the secret header, approved-record gate, licence gate, source-domain gate, question validation, provider rate-limit handling and citation matching. Separate tests cover request validation, allowed-origin policy and the bounded in-memory limiter. These are fixture/policy tests; they do not exercise the complete HTTP route or call xAI.

## Official provider references

- Responses API text generation: https://docs.x.ai/developers/model-capabilities/text/generate-text
- Responses API migration guide: https://docs.x.ai/developers/model-capabilities/text/comparison
- Function calling guide (future phase only): https://docs.x.ai/docs/guides/function-calling

## Next steps

1. Pure request-validation and CORS policy helpers now have fixture tests (`api/grok-request.ts`, `test/grok-request.test.ts`). Full HTTP route integration tests for per-IP limiting, database no-evidence responses and actual CORS response headers remain outstanding.
2. Make verified poll citations clickable and add a semantic-support review step; ID matching alone does not verify that a source supports a claim.
3. Replace the process-local rate limiter with a production-grade edge/API-gateway limit before public exposure.
4. Add a controlled live integration test only after the owner supplies and explicitly authorizes use of an xAI API key.
5. Consider Grok tool calling later for approved source discovery; do not allow autonomous ingestion or publication.
