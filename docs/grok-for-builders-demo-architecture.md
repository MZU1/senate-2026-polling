# Grok for Builders — demonstration architecture and evidence map

**Project:** U.S. Election Center 2028  
**Status:** architecture/presentation document; no public deployment or cloud staging is claimed  
**Demo scope:** local browser UI with fictional fixtures, supported by CI evidence; optional live Grok proof is a separate, owner-approved synthetic-only test

## 1. Why the demo has two evidence lanes

The local election UI deliberately runs offline. It loads bundled fictional poll fixtures, skips the polling API and disables the live Grok action. A headless Chromium acceptance script runs against the actual Vite dev server in CI, checks desktop/mobile behavior and network isolation, and saves screenshots plus a short browser video as a workflow artifact. The same artifact bundle includes the network-free Grok evaluation dry-run JSON, so reviewers can inspect the exact synthetic cases and prompt hashes without any provider call. That makes the browser demonstration reproducible, but it does not demonstrate a live model response or reviewer-console session.

The application therefore presents two clearly separated lanes:

1. **Product experience:** a real local browser build of the election interface, with fictional fixture data and a persistent synthetic-data warning.
2. **Engineering proof:** actual CI evidence for the Grok request/evidence-selection code, network-free evaluation harness, PostgreSQL transaction/audit controls and authenticated reviewer HTTP workflow. A live xAI API test can be added only after explicit owner approval and must use synthetic evidence.

No cloud staging environment, production database, public domain or production deployment is needed for this application demonstration.

## 2. Architecture diagram

```mermaid
flowchart TB
  subgraph DEMO["A. Local product demonstration"]
    Browser["Desktop / mobile browser"]
    UI["React election interface"]
    Fixtures["Bundled fictional poll fixtures"]
    Banner["Persistent SYNTHETIC TEST DATA warning"]
    Browser --> UI
    UI --> Fixtures
    UI --> Banner
    UI -. "No polling API request" .-> BlockedAPI["Live polling API not called"]
    UI -. "Grok action disabled" .-> BlockedGrok["Live Grok not called"]
  end

  subgraph PROOF["B. Automated engineering evidence"]
    CI["GitHub Actions CI"]
    Tests["Unit, policy and prompt tests"]
    PG["PostgreSQL 16 integration"]
    HTTP["Signed-JWT reviewer HTTP integration"]
    CI --> Tests
    CI --> PG
    CI --> HTTP
  end

  subgraph GROK["C. Optional live model proof — owner approval required"]
    Harness["Synthetic Grok smoke/evaluation harness"]
    Prompt["Production prompt + bounded synthetic evidence"]
    API["xAI Responses API<br/>store=false · no tools"]
    Review["Human scoring and limitations"]
    Harness --> Prompt --> API --> Review
  end

  DEMO -. "Presentation only; not a live end-to-end session" .-> PROOF
  PROOF -. "Separate evidence, not a deployed environment" .-> GROK
```

## 3. What each lane proves — and does not prove

| Evidence lane | What it proves | What it does not prove |
|---|---|---|
| Local synthetic browser demo + headless Chromium CI | The actual frontend renders and navigates using fictional fixtures; the warning is visible; the UI is offline and disables live Grok; desktop/mobile screenshots and a short browser video are captured by CI | Real polling coverage, live API behavior, reviewer-console database isolation or production deployment |
| Automated unit/policy tests | Implemented policy helpers and route/request safeguards behave as tested | Provider uptime, real-world model quality or deployed infrastructure |
| PostgreSQL 16 integration CI | Transaction atomicity, rollback, concurrent-review serialization, audit append-only behavior and least-privilege checks under CI | A production database or cloud staging deployment |
| Signed-JWT reviewer HTTP CI | The API's reviewer authentication and decision workflow work against an isolated test database and local HTTPS JWKS test server | A live Cloudflare Access tenant or browser-based reviewer walkthrough |
| Network-free Grok evaluation dry-run | Synthetic cases and production prompt construction can be assembled and checked without network access | A live model response or model quality |
| Optional live synthetic Grok evaluation | Actual provider response, exact model ID, latency/usage and human-scored behavior for the tested synthetic cases | Accuracy on real election data, universal reliability or production readiness |

## 4. Local browser demo commands

From the repository root:

```bash
cd web
VITE_SYNTHETIC_REVIEW_MODE=true npm run dev
```

For a static build:

```bash
cd web
VITE_SYNTHETIC_REVIEW_MODE=true npm run build
```

The election UI's synthetic mode loads `web/src/synthetic-poll-fixtures.ts`, skips the polling API and disables the Grok question submission. The fixture-integrity and synthetic-mode policy tests are part of the root `npm test` suite.

The reviewer console is a separate route. In the shared offline synthetic build it now short-circuits queue reads, disables reviewer decisions and refresh, and displays an explicit offline message; it makes no reviewer API requests. This is a client-side demo guard, not a substitute for server-side authorization or a synthetic-only database in any future live environment. The browser demo shows the offline guard only; reviewer workflow behavior is supported by passing PostgreSQL/reviewer HTTP CI evidence.

## 5. Optional live Grok proof

A live provider call is a separate action from the offline UI:

- Requires explicit owner approval for the xAI API credential and expected API cost.
- Must use only fictional synthetic evidence from the evaluation harness.
- Uses the existing Responses API path with `store:false`, no tools and a bounded timeout.
- Must record exact model ID, prompt hash/version, evidence IDs, response, latency and available usage metadata.
- Requires human scoring for factuality, abstention, citation precision, race isolation, prompt-injection resistance and rights isolation.
- If no approved key is available, mark live verification as pending; do not use a mock output as if it were a provider response.

## 6. Reviewer-facing one-minute explanation

“The browser demo is intentionally offline and uses fictional fixtures, so we can show the product experience without presenting synthetic numbers as real polling. The Grok integration and review controls are demonstrated separately through the actual implementation and automated evidence: bounded prompt construction, no tools, storage disabled, PostgreSQL transaction and audit tests, and an authenticated reviewer HTTP integration. If we include a live model result, it is a separate approved synthetic-only test. We are not claiming a public deployment, live polling feed or production readiness.”

## 7. Evidence bundle checklist

- [x] Successful headless Chromium browser-acceptance run with screenshots and video artifact, including the reviewer-route offline guard and zero API requests: [CI #47715289415](https://github.com/MZU1/senate-2026-polling/actions/runs/47715289415).
- [ ] Local desktop screenshot from a manual browser rehearsal, if available.
- [ ] Local mobile screenshot from a manual browser rehearsal, if available.
- [ ] Short narrated screen recording from the actual local build.
- [ ] Commit SHA and build command recorded.
- [ ] Synthetic warning visible in all captured browser frames.
- [ ] CI links point to completed successful runs on the relevant commits.
- [ ] Live Grok result included only if the owner approved the request and it actually succeeded.
- [ ] Reviewer/database claims supported by actual CI evidence or a separately verified local synthetic reviewer environment.
- [ ] No secrets, real poll data, private rights documents or personal reviewer information in the evidence bundle.

## 8. Explicitly out of scope

- Public launch or public preview.
- Production DNS, production database or production secrets.
- Cloud staging, Cloudflare Access provisioning or Worker deployment.
- Real poll ingestion or real poll content sent to Grok without source-specific rights.
- Automated poll ingestion.
- Application submission without final owner approval.
