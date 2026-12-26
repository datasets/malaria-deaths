About 630,000 people died of malaria in 2025, up from a low of 550,000 in 2018. Annual WHO estimates of deaths due to malaria, with the lower and upper uncertainty bounds supplied by the source. The tables cover 2000–2025: 107 countries and territories, six WHO regions and the world. This is a frozen snapshot retrieved on 10 December 2026; the API records are dated 9 December 2026.

## What stands out

WHO estimates about 630,000 malaria deaths worldwide in 2025, with source uncertainty bounds of about 590,000–750,000. The point estimate is about a quarter below 2000. The global series contains estimated deaths, rather than a count of registered deaths. Country methods differ: WHO also uses reported indigenous deaths without adjustment for some countries.

![Global estimated malaria deaths, 2000–2025](charts/global-trend.svg)

## Stories from this data

- [Has the long fall in malaria deaths gone into reverse?](https://datahub.io/blog/malaria-deaths-rising): WHO estimates malaria killed about 630,000 people in 2025, 15% more than at the 2018 low, undoing more than a quarter of the progress made since 2000.

## Data

- `country-estimates.csv`: 2,782 country/territory-year observations, 107 locations with 26 annual observations each.
- `aggregate-estimates.csv`: 182 observations: six WHO regions and the source's global series, with 26 years each.

Each row identifies a location and year. Death estimates and uncertainty bounds are numbers of people, not rates. Bounds are blank where WHO supplies none; zero estimates remain zero. `source_display_value` preserves WHO's formatted original; `source_updated_at` preserves its record timestamp. Country codes and names come from WHO and can include territories. The source does not cover every country in the world: absence does not mean zero malaria deaths. Aggregates are supplied directly by WHO and are never reconstructed by adding country estimates. Rounding, uncertainty and coverage can prevent agreement between a sum of countries and a source total.

Historical estimates may be revised between WHO releases. This package preserves this particular API vintage and does not splice earlier releases. The [World Malaria Report 2026](https://www.who.int/publications/i/item/9789240127111), released 9 December 2026, provides current report context; the [WHO data explorer](https://www.who.int/teams/global-malaria-programme/world-malaria-report-data-explorer) provides related data. No confidence level for the supplied uncertainty bounds is inferred here.

## Source and licence

Source: WHO, Global Health Observatory, estimated number of malaria deaths (`MALARIA_EST_DEATHS`), 2026, accessed 10 December 2026. Acknowledgement is also due to the countries and territories providing the underlying data. [Primary API](https://ghoapi.azureedge.net/api/MALARIA_EST_DEATHS); [WHO country names](https://ghoapi.azureedge.net/api/DIMENSION/COUNTRY/DimensionValues).

The [WHO data terms and conditions](https://www.who.int/about/policies/publishing/data-policy/terms-and-conditions) apply. This is **not an open licence**. WHO grants use, reproduction, extraction, download, copying, distribution, display and inclusion in other products **for public health purposes**, subject to its terms. Attribution is required. Other alterations beyond minimal adaptation of figures and tables require WHO's prior written authorization. The terms prohibit commercial promotion, sale or transfer to third parties outside the permitted use, misrepresentation and implied endorsement; third-party materials may require separate permission. Consult the complete terms before reuse. No WHO endorsement is claimed; no WHO logo is used.

Only table formatting and location labels have been added here; the original estimates, bounds, display values and timestamps are retained. The complete raw API snapshot and a retrieved terms page are archived for audit.

## Reproduce

Run `node build.ts` with Node.js 22 or later. It reads only the checked-in archive, verifies SHA-256 hashes, validates row counts, annual coverage, keys, dimensions, bounds and literal source sentinels, and recreates the CSVs and chart. Run `node scripts/validate-datapackage.mjs .` to check every CSV value against its schema. Source URLs, retrieval time and hashes are in `archive/manifest.json`.
