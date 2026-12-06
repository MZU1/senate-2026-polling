# 2028 election data sources and readiness

This note records which official sources can support the 2028 election platform and what they do **not** establish. It is a source inventory, not a candidate or race forecast.

## Election coverage\n\nThe federal general election date is **November 7, 2028**. The Congressional Research Service confirms this date in its [Election Day: Frequently Asked Questions](https://www.congress.gov/crs_external_products/R/HTML/R46413.web.html). The application catalogue uses this date for all three federal offices; state primary dates and deadlines must be verified separately.

The application is being prepared for three separate 2028 election areas:

- President: national polling plus state-level polling and Electoral College geography.
- Senate: state-level contests, including regular and special elections when confirmed.
- House: congressional-district contests, using district identifiers such as `CA-01`.

The application must keep these datasets separate. A presidential state poll, a Senate contest poll and a House district poll are not interchangeable observations.

## Official reference sources

### Federal Election Commission (FEC)

- Election dates and ballot-access reference pages: https://www.fec.gov/introduction-campaign-finance/how-to-research-public-records/election-dates/
- 2028 presidential campaign-finance page: https://www.fec.gov/data/elections/president/2028/
- FEC API and data portal: https://www.fec.gov/data/

The 2028 presidential FEC page is already present, but its candidate/committee information is conditional: the page says it only shows candidates who have registered and filed a financial report, may not include the most recent filings, and currently marks exports as coming soon. This is useful for campaign-committee provenance, not as a complete ballot list and not as a source of polling numbers.

The FEC election-dates page currently links prior-cycle primary-date material; do not treat it as a complete 2028 state primary calendar until the relevant 2028 material is published.

### U.S. Census Bureau

- TIGER/Line Shapefiles: https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html
- Congressional district geography: https://www.census.gov/programs-surveys/decennial-census/about/rdo/congressional-districts.html

The Census Bureau released the 2026 TIGER/Line files on October 14, 2026. They describe legal boundaries and names as of January 1, 2026 and identify congressional districts as CD120 (the 120th Congress, January 2027–January 2029). The Census Bureau's congressional-district page says it collects state-submitted boundaries for each new Congress; the current geographic product documentation is explicitly for the 120th Congress and the 2026 election cycle. It does not establish a final 121st Congress boundary release for this application.

**Implementation decision (6 December 2026): do not ship 2026/CD120 district geometry as the definitive 2028 House map.** Keep the House map in setup state until the Census Bureau publishes/identifies the appropriate 121st Congress district products and state plans are checked for intervening legal changes. If an interim preview is ever shown, it must be visibly labelled 120th Congress / 2026 vintage and must not be used to assign 2028 poll geography. Preserve the exact TIGER vintage, file URL, retrieval date and checksum with every boundary dataset.

The Census Bureau also notes that TIGER/Line files provide geography and entity codes, not polling data or demographic estimates. The 2026 release had corrected congressional geography products in Missouri on November 10, 2026; any 2026 vintage used for historical work must be the corrected download.

TIGER/Line files provide geographic boundaries and entity codes; they do not provide polling data or demographic estimates.

### U.S. Senate seat classes

- Official Senate Class III roster: https://www.senate.gov/senators/Class_III.htm

The Senate identifies Class III terms as expiring January 3, 2029. The 34 Class III states are therefore the expected regular Senate seat cycle for the 2028 general election. This is a seat-cycle reference only; each state must confirm its actual 2028 contest, primary date, filing deadline and ballot certification. Possible special elections in other classes remain separate.

### State election authorities

State election offices are the primary reference for state-specific candidate filing, ballot access and certified election information. Use these directories to locate the relevant authority, then cite the state office itself for the fact being published:

- U.S. Election Assistance Commission state directory: https://www.eac.gov/voters/register-and-vote-in-your-state
- NASS Can I Vote directory: https://www.nass.org/can-I-vote
- USAGov voting portal: https://www.usa.gov/voting

The EAC explicitly notes that its state summaries are pulled from state websites and that users should verify timelines with the linked state and local sources. Use state sources to verify ballot access and official results, rather than inferring a candidate's ballot status from campaign-finance registration alone.

## Polling source rules

Polling records must come from the pollster's or commissioning organization's original release, questionnaire, topline, crosstab or a clearly attributed public source. Retain:

- pollster and sponsor/commissioner;
- exact source URL and publication date;
- field dates, sample size and population (LV/RV/A);
- margin of error and methodology, when published;
- candidate names, party labels and reported shares exactly as published;
- geography and office (president, Senate or House district).

Do not scrape or bypass paywalls, login walls, robots restrictions or other access controls. If a poll is only available in a restricted source, keep it out of automated ingestion and record the limitation.


### Polling methodology and AI transparency (AAPOR)

- AAPOR Code of Professional Ethics and Practices: https://aapor.org/standards-and-ethics/ (site identifies the current Code as revised June 2026).
- AAPOR Transparency Initiative disclosure elements: https://aapor.org/standards-and-ethics/transparency-initiative/

The revised June 2026 Code distinguishes human research participants from AI-generated/synthetic responses; generated or modelled responses are not human participants and must be identified as AI-created. The Code's disclosure section calls for the sampling method/frame (including opt-in/non-probability and AI-generated samples), human response counts, limitations, and disclosure of AI tasks and human oversight when AI is used for data collection or processing. The app should capture and display these details whenever the original pollster publishes them; missing information must be shown as unavailable, not inferred.

The AAPOR Transparency Initiative is a separate voluntary recognition programme for organizations that commit to method disclosure. AAPOR explicitly says the initiative does not judge the quality or rigor of disclosed methods. Do not treat TI membership as a poll-quality rating or as a substitute for assessing sampling, weighting, fieldwork and other methodological evidence.

## What must remain unpopulated until verified

- The final 2028 Senate contest roster, including any special elections.
- The final 2028 House district roster and any boundary changes relevant to the 121st Congress.
- Candidate lists and party labels for each contest.
- Polling values, race ratings and model inputs.
- State primary dates and ballot-access deadlines.

A missing value is preferable to a plausible-looking guess. The election catalogue in `config/elections.ts` defines the three offices and their geography levels only; it is not evidence that any race or poll is populated.


## Current provider decision register

The maintained source acceptance matrix is at [source-acceptance-matrix.md](source-acceptance-matrix.md). It distinguishes official reference directories from polling providers and records why no third-party provider is currently approved for unattended 2028 ingestion. Recheck provider endpoint, row-level licence, cycle coverage and source lineage before enabling any adapter.
