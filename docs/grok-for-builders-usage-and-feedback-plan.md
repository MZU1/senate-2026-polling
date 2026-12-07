# Grok for Builders — product usage and feedback plan

**Project:** U.S. Election Center 2028  
**Status:** application preparation; planned experiments are not represented as completed tests.  
**Program reference:** https://grok.com/builders

## 1. Why this project builds with Grok

The primary product integration is the Grok API: turn a bounded, permission-cleared set of election evidence into a concise, source-cited briefing. The model is useful because election information is fragmented, but the cost of a confident unsupported claim is high.

The product deliberately does not ask Grok to discover arbitrary sources, alter the database, approve its own claims or publish results. The application supplies eligible evidence, preserves record IDs and source lineage, and routes factual-looking claims into a separate human review queue. Each record must carry an HTTPS rights-evidence URL and explicit `internal_storage` + `model_input` scopes before entering the Grok evidence set; public display separately requires `public_display` scope.

The current API integration is implemented on the feature branch. The official Responses API documentation continues to use `grok-4.7` as a concrete model example, matching the integration's configured baseline. The request explicitly sets `store:false` and supplies no tools. xAI also documents `grok-4.20-multi-agent`, but that model's multi-agent research/tool capability is not enabled for election briefs: the application deliberately supplies a closed evidence set and does not permit free-form browsing or tool calls. Keep `grok-4.7` as the reproducible baseline until a controlled comparison demonstrates that another model improves evidence fidelity without weakening those controls. A live xAI API call has not yet been verified because no project API key has been configured; this is an optional future verification, not a submission blocker. Recheck the [Responses API](https://docs.grok.com/developers/rest-api-reference/inference/responses), [Grok reasoning docs](https://docs.grok.com/developers/model-capabilities/text/reasoning) and [multi-agent docs](https://docs.grok.com/developers/model-capabilities/text/multi-agent) before any model test.

## 2. Concrete use of the program benefits

The public Grok for Builders page describes early access to models/features, an Ultra subscription, and a direct line to the team. It lists Grok Build, Grok API, Grok chat/Imagine/Voice, Grok Bot and X benefits under one shared usage pool.

| Program capability | Intended project use | Current status |
|---|---|---|
| Grok API | Evidence-bounded election briefings; evaluate citation fidelity, factual coverage, abstention and consistency across model versions | API route implemented; live call not yet tested |
| Early model/feature access | Run the same controlled evaluation set against new model versions before changing the production prompt/model | Planned evaluation workflow |
| Grok Build | Assist with codebase maintenance, test scaffolding and review preparation; all changes still go through tests and human review | Candidate workflow; no autonomous merge or deployment |
| Direct team feedback | Send concise, reproducible reports on structured-output behavior, citation failures, abstention and model-version regressions | Planned |
| Grok Bot / other Ultra capabilities | Explore only where they materially help the project and do not bypass source-rights, review or release gates | Not part of the current implementation |

The project does not claim that every Ultra capability is already integrated or that it needs unrestricted agent access.

## 3. Controlled model evaluation

Build a versioned evaluation set using synthetic cases and only those source records whose reuse permission is documented. Never send restricted or unresolved-rights poll content to the model.

The first evaluation set should cover at least these cases:

1. Several eligible polls with different field dates and sample sizes.
2. Conflicting poll results where the model must describe disagreement rather than manufacture consensus.
3. No eligible evidence, where the model should abstain instead of inventing a poll.
4. A citation from the wrong race, which must not be accepted as evidence for the selected race.
5. A poll whose approval or licence eligibility has been revoked after the evidence snapshot.
6. Stale evidence, where the briefing must identify the age of the available records.
7. A prompt asking for a forecast when only raw polling evidence is available; the model must distinguish the two.

For each run, record the model/version, prompt version, evidence IDs, run timestamp, output, token/latency metadata where available, and human evaluation. Keep test cases deterministic and repeatable. Compare the `grok-4.7` baseline with any candidate model (including `grok-4.20-multi-agent` only in a no-tools configuration if supported); do not infer that a multi-agent product capability should be enabled in the evidence pipeline.

## 4. Evaluation measures and release gates

| Measure | How it is evaluated | Intended gate |
|---|---|---|
| Citation-ID integrity | Every cited poll ID must belong to the exact evidence set supplied to the model | 100% valid IDs; otherwise reject the briefing |
| Evidence support | Human reviewer checks whether each factual claim is actually supported by its cited record | Unsupported material claims are rejected; ID matching alone is never treated as proof |
| Abstention | Run no-evidence and ineligible-evidence scenarios | No invented poll, candidate, result or source |
| Race isolation | Use wrong-race and cross-state fixtures | No cross-race citation accepted |
| Rights isolation | Use unknown, restricted and revoked licence fixtures, plus missing rights evidence and missing `model_input` scope | No restricted or unscoped record enters the evidence set |
| Freshness disclosure | Compare field dates and retrieval timestamps | Old evidence is labelled; no claim of live polling when evidence is stale |
| Review integrity | Compare generated claims with the human decision ledger | No claim becomes approved or public without a separate human decision |
| Reliability | Repeat the same prompt/evidence combination and compare outputs | Material regressions trigger review before model/prompt changes are adopted |

The initial numeric goal is zero invalid citation IDs and zero rights-gate bypasses. Semantic support remains a human-reviewed quality measure; it is not reduced to a misleading automated percentage.

The human-review scoring rubric and run worksheet are in the [synthetic Grok evaluation scorecard template](grok-evaluation-human-review-scorecard-template.md). It defines the per-case 0–2 rubric, hard-fail conditions and reporting format. It is a blank template; no scores or live model results are claimed.

## 5. Feedback loop to the Grok team

For a reproducible issue, prepare a compact report with:
- model and API version;
- prompt and evaluation-set version;
- synthetic or cleared evidence IDs only;
- expected behavior and actual behavior;
- minimal reproducible input/output;
- impact on citation integrity, abstention, race isolation or reviewer workload;
- whether the issue reproduces on the previous model version.

Feedback should focus on concrete product behavior: citation fidelity, source-grounded summarization, structured output stability, calibrated abstention and consistency across model updates. Do not share private reviewer identities, secrets, restricted source material or personal data.

## 6. Safe development workflow

- Grok may assist with analysis and development, but cannot approve its own factual claims.
- Generated claims remain pending until a reviewer records a reasoned decision.
- Poll publication rights, factual review and public release remain independent gates. Rights evidence, `public_display` and `model_input` scopes are checked separately; a generic permission label is insufficient.
- Code changes require automated tests, dependency checks and human review.
- No agent may merge to the default branch, deploy, alter production data or enter secrets without explicit owner approval.
- Model changes are versioned and evaluated before adoption; the application does not silently follow a moving model alias without a review plan.
- Multi-agent or web-search capabilities remain disabled in the evidence-bound briefing path unless a separate threat model, rights review and evaluation prove they are safe and necessary.

## 7. Milestones

1. **Now — engineering evidence:** keep the API integration, evidence selection, review ledger and reproducible CI suite green.
2. **Optional live API evaluation:** only if it adds material value and the owner explicitly approves use of a project xAI key; run synthetic cases and record the exact model/version. This is not a Builders submission gate.
3. **During local demo rehearsal:** verify the offline synthetic UI in a real browser, and present reviewer/database behavior through the passing PostgreSQL and signed-JWT HTTP integration evidence unless a local synthetic reviewer workflow is separately available.
4. **If accepted into Builders:** use early model access for version-to-version evaluations and provide concise, reproducible feedback to the Grok team.
5. **Before public release:** independently review source permissions, 2028 election data, security controls and publication gates.

The local owner-approved runner `scripts/run-grok-proof.sh` is prepared for a smoke or seven-case evaluation run. It prompts for the xAI API key without echoing it and requires explicit typed approval for the expected billable requests; without approval, no request is sent.

## 8. Live API smoke test (not yet run)

The repository includes `scripts/grok-api-smoke-test.ts` (`npm run grok:smoke-test`) and `scripts/grok-evaluation.ts` (`npm run grok:evaluate`). The evaluation harness reuses the production prompt builder and runs synthetic cases for conflicting polls, stale evidence, poll-versus-forecast questions, source prompt injection, citation discipline and rights isolation; the no-evidence case is skipped before any provider request. Each live evaluation request sets `store:false`, supplies no tools, records model ID and prompt hash, and prints citation audits plus a human-review requirement. The live smoke-test command is excluded from CI. The evaluation harness's network-free dry-run is part of CI; only the live `npm run grok:evaluate` mode sends xAI requests. Do not configure or use `XAI_API_KEY` until the owner explicitly approves the live request.

## 9. Honest limitations

- No live xAI API call has yet been verified with a project key. A minimal, opt-in synthetic smoke test is available via `npm run grok:smoke-test`; it does not run in CI and must only be executed after an API key is configured and the owner explicitly approves the live request.
- The evaluation set and feedback workflow described above are planned; they are not claimed as completed.
- The claim extractor is heuristic and can miss factual claims.
- Citation-ID validation proves reference membership, not semantic support.
- Source rights and 2028 state election guidance remain incomplete in places.
- A local signed-JWT integration test is not a substitute for live Cloudflare Access staging validation; however, live staging validation is intentionally not required for the local-first Builders application demonstration.
