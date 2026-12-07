# Local synthetic demo — rehearsal and recording checklist

**Project:** U.S. Election Center 2028  
**Status:** headless Chromium browser acceptance and screenshots/video reviewed from CI #47717070949; manual narrated walkthrough remains an owner-side action  
**Scope:** local-only, fictional fixtures; no public deployment or cloud staging required

## Purpose

Create a short, reproducible product demonstration for the Grok for Builders application without launching a public election website. The demo must make it impossible to confuse fictional fixture data with real polling.

## 1. Preconditions

- [ ] Work from the reviewed feature branch `improve/polling-map-quality`.
- [ ] Install dependencies from the lockfile; do not upgrade packages as part of recording.
- [ ] Start the frontend from `web` with `VITE_SYNTHETIC_REVIEW_MODE=true npm run dev`.
- [ ] Confirm the persistent warning `SYNTHETIC TEST DATA — NOT REAL POLLING` is visible before interacting with the page.
- [ ] Confirm synthetic poll cards are labelled as fixtures and use fictional pollsters/candidates and `.example` source URLs.
- [ ] Confirm the election UI does not call the polling API and the live Grok question action is disabled. The automated synthetic-mode tests are part of root `npm test`.
- [ ] Open `/review` in the same synthetic build. Confirm it displays the explicit offline reviewer notice, disables refresh/decisions, does not claim the queue is clear and makes no reviewer API requests. This is a UI guard, not a database-isolation claim for a live deployment.
- [ ] Use a clean browser profile/window with no personal account data, API keys, reviewer identities or sensitive browser notifications visible.

## 2. Browser acceptance — desktop and mobile

The CI workflow runs a pinned headless Chromium acceptance script against the actual Vite dev server in offline synthetic mode. This passed in [CI #47717070949](https://github.com/MZU1/senate-2026-polling/actions/runs/47716747073): desktop 1440×1000 with a 1440px document width; mobile 390×844 with a 390px document width; zero API requests and zero uncaught browser errors. The test verifies the warning, synthetic poll labels, disabled Grok action, Senate tab interaction and reviewer-route offline guard. The workflow artifact (retained for 90 days) contains desktop/mobile screenshots, a reviewer offline-guard screenshot, a short browser video and the network-free Grok evaluation dry-run JSON. This is automated CI browser evidence, not a manual narrated recording.

For both desktop and a mobile viewport:

- [x] Landing/election view renders without uncaught browser errors in CI.
- [x] Synthetic-data warning remains visible at tested desktop and mobile widths.
- [x] Election selector changes the visible Senate context in CI.
- [x] Interactive 50-state + DC map rendered with keyboard/click selection, zoom, pan, reset, pinch gestures and quick state selection.
- [x] Map colours are neutral and no partisan rating is inferred; Senate state context is shown without claiming certified ballot status.
- [ ] House district/county maps remain out of scope until 121st Congress boundaries and official plans are confirmed.
- [x] Selecting the Senate race updates the visible synthetic context correctly in CI.
- [x] Poll cards retain their synthetic fixture labels in CI.
- [ ] No real polling, forecast or candidate result is implied.
- [ ] Grok panel clearly indicates that live Grok requests are disabled in offline synthetic mode.
- [x] No polling, analyst or reviewer API request is made in CI.
- [ ] Layout has no clipped critical text, overlapping controls or horizontal overflow.

Record browser, viewport dimensions, commit SHA and date for the evidence log.

## 3. Five-minute recording sequence

1. **Problem and product (0:00–0:40):** introduce the fragmented election-information problem and the evidence-first approach.
2. **Election interface (0:40–1:30):** show the map/race navigation and call out the persistent synthetic-data warning.
3. **Evidence and rights (1:30–2:10):** open a fictional poll card; explain provenance and the separation between factual review and reuse rights.
4. **Grok architecture (2:10–3:00):** show the Grok panel and explain bounded eligible evidence, `store:false`, no tools and no automatic publication. Do not claim a live request unless a separately approved test has actually succeeded.
5. **Human review and database integrity (3:00–4:00):** use the reviewer browser workflow only if it can be run locally with a synthetic-only database. Otherwise show the actual passing PostgreSQL/reviewer HTTP CI evidence and say the reviewer console was verified by integration tests, not by this browser recording.
6. **Engineering proof and roadmap (4:00–5:00):** show passing CI links, limitations and the local-first plan. Explain that public production launch is intentionally out of scope for the application demo.

## 4. Optional live Grok segment

A live xAI API call is not part of offline synthetic UI mode. It is a separate, owner-approved test:

- [ ] Obtain explicit owner approval for use of an xAI API credential and any expected API cost.
- [ ] Keep the credential in a secure environment variable/secret store; never paste it into source, browser code, screenshots, logs or chat.
- [ ] Use only the bundled fictional evaluation evidence.
- [ ] Use the existing smoke/evaluation harness; request `store:false`, disable tools, and keep the timeout bounded.
- [ ] Record model ID, prompt/evaluation version, evidence IDs, response, latency and usage/cost metadata where available.
- [ ] Human-score factuality, abstention, citation precision, race isolation, prompt-injection resistance and rights isolation.
- [ ] If the test fails or is not approved, do not imply that Grok has been live-verified. Use a clearly labelled mock/recorded example only if useful.

## 5. Reviewer workflow evidence

The offline UI mode does not by itself make the reviewer console synthetic or offline. Do not imply otherwise.

Preferred order:
1. Use a local disposable PostgreSQL database/schema populated only with synthetic test records if the local environment supports it.
2. Otherwise rely on the actual PostgreSQL 16 integration and signed-JWT reviewer HTTP workflow CI evidence.
3. Never copy production data, real reviewer credentials or private permission documents into the demo.

## 6. Evidence bundle

Store only non-secret evidence in the application packet:

- [x] Desktop screenshot of the election view with synthetic banner visible (CI artifact).
- [x] Desktop screenshot of synthetic poll cards (CI artifact).
- [x] Mobile screenshot with banner visible and no horizontal overflow (CI artifact).
- [x] Screenshot of Grok panel clearly showing offline/disabled status (CI artifact).
- [x] Screenshot of the reviewer route's offline guard; no reviewer records or personal data are loaded (CI artifact).
- [ ] Short screen recording (target 4–5 minutes) with the full narrated product/architecture/evidence walkthrough. The CI browser video is supplementary and does not replace the narrated recording.
- [ ] Commit SHA, date, browser/version and viewport dimensions.
- [ ] Links to the exact CI runs being shown.
- [ ] A short limitations note distinguishing implemented code, automated tests, live API proof and browser-demo proof.

Do not create screenshots from mockups and present them as application captures. Do not record secrets, access tokens, personal data or private rights evidence.

## 7. Exit criteria

The local demo is accepted only when all applicable desktop/mobile checks pass, the synthetic warning is visible, the offline network isolation is confirmed, all screenshots come from the actual running local build, and the narration does not overstate live Grok or reviewer-console capabilities.

A public launch, cloud staging environment, production DNS, production database or real poll feed is not required for this demo.
