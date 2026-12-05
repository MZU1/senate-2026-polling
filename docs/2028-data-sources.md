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

The Census Bureau's 2026 TIGER/Line release describes legal boundaries as of January 1, 2026 and includes congressional-district geography for the 120th Congress. That is not automatically a definitive boundary set for the 2028 election, which elects the 121st Congress. Re-check the latest Census release and state legal boundary changes before publishing House district maps. Preserve the TIGER vintage and source URL with each boundary dataset.

TIGER/Line files provide geographic boundaries and entity codes; they do not provide polling data or demographic estimates.

### State election authorities

State election offices are the primary reference for state-specific candidate filing, ballot access and certified election information. The USAGov voting portal links users to official state election information:

- https://www.usa.gov/voting

Use state sources to verify ballot access and official results, rather than inferring a candidate's ballot status from campaign-finance registration alone.

## Polling source rules

Polling records must come from the pollster's or commissioning organization's original release, questionnaire, topline, crosstab or a clearly attributed public source. Retain:

- pollster and sponsor/commissioner;
- exact source URL and publication date;
- field dates, sample size and population (LV/RV/A);
- margin of error and methodology, when published;
- candidate names, party labels and reported shares exactly as published;
- geography and office (president, Senate or House district).

Do not scrape or bypass paywalls, login walls, robots restrictions or other access controls. If a poll is only available in a restricted source, keep it out of automated ingestion and record the limitation.

## What must remain unpopulated until verified

- The final 2028 Senate contest roster, including any special elections.
- The final 2028 House district roster and any boundary changes relevant to the 121st Congress.
- Candidate lists and party labels for each contest.
- Polling values, race ratings and model inputs.
- State primary dates and ballot-access deadlines.

A missing value is preferable to a plausible-looking guess. The election catalogue in `config/elections.ts` defines the three offices and their geography levels only; it is not evidence that any race or poll is populated.
