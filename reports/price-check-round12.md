# Price data check — Round 12 (21 December 2026)

## Outcome

**No newer official WFP market price data was available, so the prices were not changed.**
`prices-snapshot.js` is unchanged (retrieved 2026-12-20, data date 2026-11-15). Every one of
its 300 price rows was traced to a real row in the HDX source file on 21 December 2026.

## Sources checked (downloaded 2026-12-21)

| Country | HDX dataset page | CSV download URL | HDX last modified | Latest date in CSV | Snapshot data date |
|---|---|---|---|---|---:|
| Kenya | https://data.humdata.org/dataset/wfp-food-prices-for-kenya | https://data.humdata.org/dataset/e0d3fba6-f9a2-45d7-b949-140c455197ff/resource/517ee1bf-2437-4f8c-aa1b-cb9925b9d437/download/wfp_food_prices_ken.csv | 2026-12-13T08:57:11.238088 | 2026-11-15 | 2026-11-15 |
| Ethiopia | https://data.humdata.org/dataset/wfp-food-prices-for-ethiopia | https://data.humdata.org/dataset/2e4f1922-e446-4b57-a98a-d0e2d5e34afa/resource/87bac18e-f3aa-4b29-8cf8-76763e823dc5/download/wfp_food_prices_eth.csv | 2026-12-13T08:48:47.253007 | 2026-11-15 | 2026-11-15 |
| Malawi | https://data.humdata.org/dataset/wfp-food-prices-for-malawi | https://data.humdata.org/dataset/75ecb747-717e-4ce5-b7af-0e13cc95ba63/resource/da3ed5da-d6ad-4a86-b4bc-b77e74d01ab7/download/wfp_food_prices_mwi.csv | 2026-12-06T09:00:04.139299 | 2026-11-15 | 2026-11-15 |

HDX metadata API used on 2026-12-21: `https://data.humdata.org/api/3/action/package_show?id=wfp-food-prices-for-kenya`
(and the same for `-ethiopia` and `-malawi`).

The Kenya dataset's `last_modified` (2026-12-13T08:57:11.238088), its CSV resource's
`last_modified`, and its licence (CC BY-IGO) were identical to what the snapshot recorded on
2026-12-20. The file still ends on 15 November 2026.

## Kenya: what the source file says on the latest date (2026-11-15)

Downloaded CSV: 3,829,679 bytes, 29,566 rows. Rows for the two snapshot commodities on the
latest date (all KES, wholesale, actual):

| Market | Maize (white, dry), 90 KG | Tomatoes, 64 KG |
|---|---:|---:|
| Kathonzweni (Makueni) | 4,320 | 3,200 |
| Kibuye (Kisumu) | 4,940 | 8,448 |
| Eldoret town (Uasin Gishu) | 4,879 | 5,035 |

The snapshot's Kenya figures are the same (Kibuye maize KSh 4,940, Kibuye tomato KSh 8,448).

## Row-by-row trace (all three countries)

| Country | CSV rows | Snapshot rows | Traced to a source row | Missing from snapshot | Region mismatches |
|---|---:|---:|---:|---:|---:|
| Kenya | 29,566 | 76 | 76 | 0 | 0 |
| Ethiopia | 68,004 | 132 | 132 | 0 | 0 |
| Malawi | 91,508 | 92 | 92 | 0 | 0 |
| **Total** | | **300** | **300** | **0** | **0** |

A row counts as traced only when the source file has a row with the same date, market,
commodity, currency, price type, price flag, unit weight and region, and a price equal to the
snapshot price (to 2 decimals).

## How to repeat

```bash
node scripts/r12-check.js            # row validity + live HDX and helpline-page checks
node scripts/r12-check.js --offline  # structure, row validity, helplines shown in the app, README only
```

On 2026-12-21 the live run checked HDX for all three countries and reported no failures.

## Re-run on 2026-12-22

The live check was run again on 2026-12-22 while finishing Round 15 (no app price data was
touched). Result: **595/595 checks passed, nothing skipped**. HDX still shows no newer WFP
price data: the Kenya dataset was last modified 2026-12-13 and the latest price date in the
source file is still 2026-11-15, matching the snapshot. All 300 snapshot rows (Kenya 76,
Ethiopia 132, Malawi 92) were traced again with 0 missing and 0 mismatches, and the official
Kilimo and KALRO helpline pages still show the listed numbers. **Prices unchanged.**
