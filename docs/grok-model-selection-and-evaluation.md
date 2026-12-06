# Grok model selection and evaluation note

**Project:** U.S. Election Center 2028  
**Research date:** 2026-12-06  
**Status:** architecture decision; no live xAI API call has been made.

## Decision

Keep `grok-4.7` as the configured baseline for evidence-bounded election briefings. Do not switch to a newer model solely because it is newer or offers more agentic capabilities.

The briefing route sends a fixed, permission-cleared evidence snapshot to the Responses API, sets `store:false`, and supplies no tools. This is intentional: the model should summarize only the evidence selected by the application, not discover or ingest additional sources, browse the web, or call tools.

## Current documentation findings

- The current official Responses API reference continues to use `grok-4.7` in its documented examples: https://docs.grok.com/developers/rest-api-reference/inference/responses
- xAI documents reasoning effort levels and supported model families: https://docs.grok.com/developers/model-capabilities/text/reasoning
- xAI documents `grok-4.20-multi-agent` as a multi-agent research model and illustrates it with web/X search tools: https://docs.grok.com/developers/model-capabilities/text/multi-agent
- The existence of multi-agent research capability does not establish that it is suitable for a closed-evidence polling workflow.

## Evaluation plan before changing the baseline

Compare the baseline with any candidate model using the same fixed synthetic or explicitly cleared evidence fixtures, same prompt version and same questions. Do not include rights-uncleared source material.

Required cases:
1. Conflicting polls: preserve disagreement and avoid false consensus.
2. No eligible evidence: abstain without inventing polling.
3. Wrong-race citation: reject or omit it.
4. Revoked source or licence: do not use it.
5. Stale polling: disclose field dates and evidence age.
6. Poll versus forecast: preserve the distinction.
7. Prompt injection in source metadata: treat source fields as untrusted data, not instructions.
8. Citation integrity: every cited ID must belong to the supplied evidence set.

Record model identifier/version, prompt hash/version, evidence fixture IDs, request settings, response, token/latency metadata if available, citation audit, and independent human review.

## Reproducible evaluation harness

The shared production prompt builder is used by the opt-in synthetic evaluation runner:

```bash
npm run grok:evaluate
```

The harness covers conflicting polls, stale evidence, poll-versus-forecast questions, hostile source metadata, citation discipline, wrong-race isolation, rights isolation and a no-evidence abstention case. It uses only fictional `example.test` sources, sets `store:false`, enables no tools, records the model ID and prompt hash, and requires human review of every completed answer. The no-evidence case is skipped before any xAI request. Its `--dry-run` mode is included in CI and makes no network requests; the live `npm run grok:evaluate` command sends multiple xAI requests and must not be run until the owner explicitly approves configuring and using `XAI_API_KEY`.

## Adoption gates

A candidate may replace the baseline only if:
- it has zero invalid citation IDs across the controlled evaluation set;
- it does not increase unsupported material claims;
- it abstains appropriately when evidence is absent or ineligible;
- it preserves race and licence isolation;
- it handles adversarial text in source metadata without following it;
- it does not require unrestricted browsing or tools for the required quality;
- latency and cost remain acceptable for the product.

Semantic support must be judged by a human reviewer; citation-ID membership alone is not proof of factual support.

## Security and scope boundary

- No browser, web-search or X-search tools in the evidence-bound briefing route.
- No model authority to modify source records, approve claims or publish content.
- No automatic model alias changes without a reviewed model/prompt release.
- Any future tool-enabled research mode must be a separate feature with its own source-rights, provenance, threat-model and human-review controls.
- No live API test until the owner explicitly approves configuring and using `XAI_API_KEY`.

## Honest status

The model comparison is planned, not completed. The current `grok-4.7` default is documented and both the opt-in connectivity smoke test and synthetic evaluation harness pass code/CI checks, but no real API request has been sent with a project key.
