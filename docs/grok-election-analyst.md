# Grok Election Analyst — integration design and safety contract

Status: backend service and POST API route implemented; fixture tests added. Frontend panel and live provider verification remain pending.  
Provider: xAI Responses API.  
Default model: `grok-4.7` (overridable with `XAI_MODEL`).  
Credential: server-side `XAI_API_KEY` only.

## Purpose

Grok turns approved polling records into an evidence-bounded briefing. It is not a poll collector, pollster, election forecaster, or source of ballot-access law. The first release analyzes only records already cleared by the platform's publication policy.

## Request flow

1. A future authenticated or rate-limited API route selects a single race.
2. The data layer supplies only approved and licence-cleared polls for that race.
3. The service applies a second allowlist check: review status must be approved, licence must be CC-BY-4.0, public domain or permission, and source URL must be HTTPS.
4. Only public evidence fields are sent to xAI. Raw excerpts, provider identifiers, parser metadata, payload hashes, candidate private information and review notes are excluded.
5. The request uses the xAI Responses API with `store: false`; no conversation ID is persisted by this service.
6. Grok must cite exact poll IDs and original source URLs, distinguish data from interpretation, disclose evidence gaps, and avoid unsupported averages or forecasts.
7. The service returns the model name, answer, timestamp and the exact poll evidence set supplied.

## Safety and reliability

- API key is read from server environment only; never from frontend code.
- No xAI request is made when the key is absent.
- Pending, rejected, legacy-unreviewed, unknown-license, restricted-license and CC BY-SA records are excluded.
- The service accepts a bounded question (8–600 characters), limits context to 30 polls, limits output size, and applies a 30-second timeout.
- HTTP 401/403, 429, other provider errors, empty output and timeout fail closed.
- The model is explicitly told that source fields are untrusted data, not instructions.
- The model is prohibited from inventing missing poll data, candidate names, dates, sample sizes, margins of error or vote shares.
- The current service does not browse the web, execute model-selected tools, write to the database, or publish anything.
- Model output remains AI-generated analysis and must be labeled as such in any future UI; source polls remain the factual record.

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

The tests mock the provider response and verify the request contract, no-storage setting, secret header, approved-record gate, licence gate, question validation and rate-limit failure behavior.

## Official provider references

- Responses API text generation: https://docs.x.ai/developers/model-capabilities/text/generate-text
- Responses API migration guide: https://docs.x.ai/developers/model-capabilities/text/comparison
- Function calling guide (future phase only): https://docs.x.ai/docs/guides/function-calling

## Next steps

1. Wire a protected/rate-limited `POST /api/analysis/election-brief` endpoint to the existing approved-poll store.
2. Add an analyst panel in the Election Center UI, clearly labeled as AI analysis.
3. Add a visible evidence drawer linking every cited poll ID to its source.
4. Add live integration testing only after the owner supplies and explicitly authorizes use of an xAI API key.
5. Consider Grok tool calling later for approved source discovery; do not allow autonomous ingestion or publication.
