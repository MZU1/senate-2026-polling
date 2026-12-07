# U.S. Election Center 2028 — final voice-over

**Target duration:** approximately 4:55 at a measured pace  
**Language:** English (for the Grok for Builders application)  
**Visuals:** use the local synthetic demo with the yellow synthetic-data banner visible; then switch to repository and CI evidence.  
**Disclosure:** the accompanying MP3 is generated text-to-speech narration, not a human voice recording.

## Voice-over text

U.S. Election Center 2028 is an evidence-first election information project. Its purpose is to make polling and election information easier to explore without losing sight of where each fact came from, what it actually represents, and whether it is reliable enough to use.

The first thing to notice is the separation between the presidential, Senate and House views. Each election type has its own context. A poll, a candidate filing, an election-law deadline and a forecast are not interchangeable pieces of information, and the product is designed to keep those distinctions visible.

Here is the interactive state map. I can select a state directly, or use the state selector below the map. I can zoom in, pan around the map, reset the view, and use touch gestures on a mobile screen. Selecting Arizona, for example, opens a state-specific information panel. Switching to New Hampshire updates that context immediately. The map uses Census-derived state outlines from the 2017 cartographic boundary vintage for geographic orientation, including Alaska and Hawaii in separate insets.

The map deliberately uses neutral state colours. A highlighted state means that it is selected; it does not mean that a party is leading there. We do not invent a red or blue rating, a forecast, or an election result when there is no verified evidence to support it. State-level poll counts appear only when records match that geography. In this demonstration, the records are fictional fixtures, and the persistent warning makes that explicit. The House view does not pretend to show 2028 congressional districts: those boundaries remain gated until the legally applicable 121st Congress geography and state plans are confirmed.

This is the evidence-first principle behind the entire project. A public webpage or feed is not automatically permission to store, republish or send its contents to an AI model. The data pipeline separates source provenance, source quality, reuse rights and human approval. Records without the required evidence and permissions stay out of public views and out of Grok's evidence set.

Grok is intended to act as a bounded synthesis layer, not as the source of truth. The implemented server-side integration selects eligible records for the requested race, builds a constrained briefing request, disables tools and sets storage off. The model cannot browse for its own evidence, change the database, approve its own claims or publish an answer. Its citations are checked against the exact records supplied to it, and factual-looking claims can be sent to a separate human-review workflow.

The engineering safeguards are tested as well. Continuous integration runs the automated test suite, a network-free Grok evaluation dry-run, PostgreSQL integration tests and an authenticated reviewer HTTP workflow. Those tests cover transaction rollback, concurrent review decisions, audit history and the offline synthetic demo. The browser acceptance checks desktop and mobile layouts and confirms that the demo does not call the live polling API.

One limitation is important to state clearly: the integration is implemented and automatically tested, but no live xAI API request has been made with a project key. We therefore do not claim live provider verification or model-quality scores. The current interface uses fictional data only. Scheduled ingestion is disabled, real polling sources remain subject to specific rights checks, and this is not a production election service.

We are applying to Grok for Builders because we want to evaluate how Grok can explain conflicting and incomplete election evidence while remaining disciplined about citations, uncertainty, source rights and abstention. Our evaluation plan focuses on citation integrity, race isolation, prompt-injection resistance, rights isolation and whether the model knows when the available evidence is insufficient.

The goal is not to make an AI model the authority on an election. It is to make model-assisted analysis more traceable, bounded and accountable. U.S. Election Center 2028 is a demonstrable engineering project, with public deployment and real-data publication kept as separate decisions until the evidence, permissions and operational safeguards are ready.

**Companion audio:** `us-election-center-2028-final-voiceover.mp3` — 4:55, English (US), synthetic TTS, normalized mono MP3. The downloadable transcript is `us-election-center-2028-final-voiceover.txt`.

## Recording and visual cue sheet

| Time | Visual |
|---|---|
| 0:00–0:35 | Homepage and election selector |
| 0:35–1:35 | Interactive state map: select Arizona and New Hampshire, zoom, pan, reset |
| 1:35–2:10 | Fictional poll card and source/methodology fields |
| 2:10–3:05 | Grok integration architecture and network-free evaluation dry-run |
| 3:05–3:50 | Reviewer workflow and PostgreSQL CI evidence |
| 3:50–4:30 | Source-rights audit and limitations |
| 4:30–5:00 | Builders feedback plan and closing |

## Claims that must remain explicit

- The map is a state-level locator map, not a 2028 congressional district or county map.
- State outlines are derived from the Census-based us-atlas 2017 cartographic boundary dataset; the map labels this vintage visibly, and Alaska and Hawaii are inset.
- Neutral map fills are intentional; no unverified partisan lean or forecast is implied.
- The on-screen poll records are fictional synthetic fixtures, not real polling.
- Grok integration is implemented and CI-tested, but has not been live-tested with a project xAI key.
- The project is not deployed as a public production election service, and scheduled ingestion is disabled.
