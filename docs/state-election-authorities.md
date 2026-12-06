# State election authority directory

**Seed source:** [FEC — State Election Offices](https://www.fec.gov/introduction-campaign-finance/how-to-research-public-records/state-election-offices/)  
**Review date:** 6 December 2026  
**Scope:** 50 states plus a separately modelled District of Columbia entry.

## Purpose and limitations

The FEC directory is a discovery index for official state election offices. It is not a 2028 election calendar, candidate roster, contest roster or ballot certification feed. Every destination must be checked individually before the application relies on a state-specific fact.

For each jurisdiction and federal contest where applicable, capture:
- 2028 presidential primary date and relevant party-specific calendar;
- Senate primary date only where a 2028 Senate contest exists;
- House primary date and district-specific candidate filing information;
- candidate filing deadlines and official candidate lists;
- ballot certification and official election results URLs;
- date last checked, page-level evidence, source link health and legal/court caveats.

Unknown dates and candidate lists remain blank. Never copy a prior-cycle date forward as a 2028 date.

## Jurisdiction modelling

- The 50 states are stored as state jurisdictions.
- DC is separate and included for presidential election administration. Its non-voting House delegate is not one of the 435 voting House districts; DC has no U.S. Senate contest.
- Territories and commonwealths (Puerto Rico, Guam, USVI, American Samoa and Northern Mariana Islands) are not included in this 50-state seed. Add them as a separate territory dataset if the product scope includes their presidential primary or delegate contests.

## Current implementation state

- Directory records are seeded with FEC provenance.
- All entries start as not reviewed; this does not imply page-level verification or 2028 calendar publication.
- No primary dates or filing deadlines are populated from assumptions.
- The 2028 Senate contest roster and 121st Congress House district geography remain separate verification tasks.

## Airtable operations

The same directory is maintained in the State Election Authorities table in the Data Operations base. Airtable is a human review workspace; PostgreSQL and the application's checked-in source registry remain the public product's data sources.
