# Grok Election Analyst — integration design and safety contract

Status: backend service, POST API route, Election Center panel, evidence list, request-policy tests and route-handler integration tests are implemented. Live xAI verification remains pending an owner-authorized API key and a controlled live test.  
Provider: xAI Responses API.  
Default model: `grok-4.7` (overridable with `XAI_MODEL`).  
Credential: server-side `XAI_API_KEY` only.

## Purpose

Grok turns approved polling records into an evidence-bounded briefing. It is not a poll collector, pollster, election forecaster, or source of ballot-access law. The first release analyzes only records already cleared by the platform's publication policy.

## Implemented request flow

1. The Election Center panel submits a question and selected 2028 race to `POST /api/analysis/election-brief`.
2. The API checks that the xAI key is configured, parses and validates the bounded request body (question length, race ID and geography), applies a best-effort per-IP in-memory limit (3 requests per 10 minutes), and queries the published-poll store for that race.
3. Public poll endpoints require approved records with HTTPS rights evidence and explicit `internal_storage` + `public_display` scopes. The Grok route uses a separate model-eligible query and does not require public-display rights.
4. The analyst service applies a second allowlist check: race must match, pollster must be approved, review status must be approved, licence must be CC-BY-4.0, public domain or permission, rights evidence must be present, `internal_storage` + `model_input` scopes must be explicit, and the original source URL must use HTTPS and match the pollster's official domain. Permission-based records also require a recorded grant date.
5. Only bounded evidence fields are sent to xAI. The optional public rights-evidence URL and permitted scope are included for auditability; private permission-document URLs, raw excerpts, provider identifiers, parser metadata, payload hashes, candidate private information and review notes are excluded.
6. The request uses the xAI Responses API with `store: false`; no conversation ID is persisted by this service.
7. Grok is instructed to cite exact poll IDs, include source URLs, distinguish reported data from interpretation, disclose evidence gaps, and avoid unsupported averages or forecasts.
8. The API returns the model name, answer, timestamp and the exact poll evidence set supplied. The UI displays the analysis as AI-generated, turns exact poll-ID citations into links to the matching original source, reports sentence-level citation coverage, flags checked sentences without a matching supplied poll citation, and lists the source links supplied to Grok.
9. The API extracts sufficiently long factual-looking sentences into a private, persistent claim-review queue. Each queue item stores the exact sentence, its cited poll IDs, the subset present in the request evidence, and a bounded snapshot of those poll records. The API returns an analysis ID and queue count; if the review ledger cannot persist the claims, the briefing is not returned.

## Safety and reliability

- API key is read from the server environment only; it is never sent to the browser.
- No xAI request is made when the key is absent or no eligible evidence is available.
- Pending, rejected, legacy-unreviewed, unknown-license, restricted-license and CC BY-SA records are excluded. Records without rights evidence or explicit `model_input` scope are also excluded.
- The service accepts a bounded question (8–600 characters), limits context to 30 polls, limits output size, and applies a 30-second timeout.
- HTTP 401/403, 429, other provider errors, empty output and timeout fail closed.
- The model is explicitly told that source fields are untrusted data, not instructions.
- The model is prohibited from inventing missing poll data, candidate names, dates, sample sizes, margins of error or vote shares.
- The service does not browse the web, execute model-selected tools, write to the database, or publish anything.
- Model output remains AI-generated analysis; source polls remain the factual record.
- The process-local rate limiter expires stale client keys and caps its key map at 10,000 entries. It remains best-effort and is not distributed-safe; proxy deployments may also see a shared socket IP unless trusted proxy handling is explicitly configured. Add an edge/API-gateway rate limit and monitoring before public exposure. The route is not user-authenticated; review this exposure before public deployment.
- Poll-ID audit extracts explicit `[poll_…]` references and compares them with the exact evidence IDs sent in that request.
- Sentence-level coverage audit flags sufficiently long answer sentences that do not contain a matching supplied poll ID. It skips headings and source-link lines. Sentence segmentation is heuristic; short claims may not be counted, and a citation may still be irrelevant to the sentence.
- Neither citation check verifies semantic entailment, factual truth, or whether a source substantively supports a claim. A human reviewer must inspect the original poll release and methodology before accepting a claim.
- Private review endpoints: `GET /api/admin/grok-claim-reviews` lists pending claims; `POST /api/admin/grok-claim-reviews/:id/review` accepts `{ "status": "approved" | "rejected", "reason": "..." }`. Both require the distinct `REVIEW_SECRET` bearer token and configured `REVIEWER_ID`; the secret must never be shipped to the browser.
- A claim can be approved only if it cites at least one poll from the exact supplied evidence set and every cited poll is still approved, same-race, and has current HTTPS rights evidence plus explicit `internal_storage` + `model_input` scope at decision time. Claims without citations or with unknown/invalid citations cannot be approved. Rejections require a reason too. Every decision is written to an append-only event table. Claim approval does not approve a poll, change a poll review status, or automatically publish the AI answer.
- The current reviewer API uses the Cloudflare Access authentication adapter configured in api/server.ts. It verifies the Access JWT and checks the configured email allowlist, HTTPS origin policy and schema readiness before granting access; reviewer subject/email are recorded in the audit trail. The reviewer endpoints are private API routes; do not assume that a complete browser-based reviewer console or a live staging identity flow has been accepted until the staging walkthrough passes. The legacy REVIEW_SECRET / REVIEWER_ID description is not the current authentication contract.
- The extraction is heuristic: it skips headings and source-only lines, and ignores short sentences. It can miss claims or include non-factual prose. The queue is a human triage aid, not a complete claim detector or automated fact-checker. A reviewer should open the stored original-source link and verify the actual wording, figures, field dates, sample, population, and methodology.
- The UI is disabled until the configured polling API returns approved public records. CI success is not proof of a live xAI request or live 2028 poll availability.

## Environment

```bash
XAI_API_KEY=
XAI_MODEL=grok-4.7
```

No real key is committed or required for fixture tests.

## Validation

Run:

```bash
npm run test:grok-request
npm run test:grok-route
npm run test:grok-analyst
npm run typecheck
```

The tests cover request validation, CORS allowlisting, route-handler status mapping, rate-limit short-circuiting, approved-poll lookup scope, no-evidence responses, HTTP responses over a local fixture server, exact poll-ID matching, heuristic sentence-level citation coverage, rights-evidence scope, and an adversarial source-metadata prompt-injection fixture. Provider tests mock xAI and verify the Responses API request contract, `store: false`, absence of tools, the secret header, approved-record gate, rights-evidence/model-input gate, source-domain gate, question validation, provider rate-limit handling and citation matching. The injection fixture confirms hostile source text remains in the user evidence payload, never enters the system prompt, and is explicitly treated as untrusted data. These tests do not call xAI or exercise a production database/proxy deployment.

## Official provider references

- Responses API text generation: https://docs.x.ai/developers/model-capabilities/text/generate-text
- Responses API migration guide: https://docs.x.ai/developers/model-capabilities/text/comparison
- Function calling guide (future phase only): https://docs.x.ai/docs/guides/function-calling

## Next steps

1. Complete the authenticated staging acceptance walkthrough for poll and Grok-claim review; citation coverage is a screening aid, not semantic verification.
2. Replace the process-local rate limiter with a production-grade edge/API-gateway limit before public exposure.
3. Add a controlled live integration test only after the owner supplies and explicitly authorizes use of an xAI API key.
4. Consider Grok tool calling later for approved source discovery; do not allow autonomous ingestion or publication.
