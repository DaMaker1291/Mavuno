# Draft review — Round 25 (Country choice and honest no-data states)

**These five language packs are machine drafts and need a native speaker's review.**
English and Kiswahili are checked. Kikuyu (`ki`), Dholuo (`luo`), Kamba (`kam`),
Bukusu (`bxk`) and Somali (`so`) are unchecked drafts for the five new `region.*` keys
below.

The manifest `DRAFT_REVIEW_ROUND25` in `lang-packs.js` lists these keys for all five codes.
The English and Kiswahili reference text is in `STRINGS.en` / `STRINGS.sw` in `app.js`.
Placeholders in braces (`{country}`, `{crop}`, `{source}`, `{dataset}`, `{date}`) are filled
by the app at run time and must stay in every draft, spelled exactly as in English.

## What the new strings are for

| Where it appears | Keys |
|---|---|
| About → Change country button and country sheet heading | `region.change` |
| Days-to-harvest card, Home countdown line and its read-aloud script (Ethiopia, Malawi) | `region.noDataHarvestTitle`, `region.noDataHarvest` |
| Prices card, About price source note, month card footer and read-aloud scripts | `region.snapshotLine` |
| Prices card, one plain line for a crop that has no verified rows in this country's snapshot | `region.noDataCrop` |

`region.snapshotLine` names the snapshot's source, dataset and "as of" date; `{source}` and
`{dataset}` are official dataset names and stay in English, as they do on Kenya's screens.
`{country}` and `{crop}` are passed already translated by the app.

## English and Kiswahili reference

| Key | English | Kiswahili |
|---|---|---|
| `region.change` | Change country | Badilisha nchi |
| `region.noDataHarvestTitle` | No verified days to harvest for {country} yet | Hakuna siku za kuvuna zilizothibitishwa kwa {country} bado |
| `region.noDataHarvest` | Mavuno has no verified days-to-harvest data for {country} yet. Nothing is guessed or copied from Kenya. Plantings saved on this phone stay here and show again if you choose Kenya. | Mavuno haina data ya siku za kuvuna iliyothibitishwa kwa {country} bado. Hakuna kinachokisiwa wala kunakiliwa kutoka Kenya. Upandaji uliohifadhiwa kwenye simu hii unabaki hapa na utaonekana tena ukichagua Kenya. |
| `region.snapshotLine` | Source: {source} ({dataset}). Snapshot as of {date}. | Chanzo: {source} ({dataset}). Picha ya data hadi {date}. |
| `region.noDataCrop` | No verified price data for {crop} in {country} yet. | Hakuna data ya bei iliyothibitishwa kwa {crop} nchini {country} bado. |

## Drafts awaiting review

### Kikuyu (`ki`)

| Key | Draft |
|---|---|
| `region.change` | Hindũra bũrũri |
| `region.noDataHarvestTitle` | Gũtirĩ mĩthenya ya kũgetha ĩmĩrĩtĩĩwe ya {country} nginya rĩu |
| `region.noDataHarvest` | Mavuno ndĩrĩ na data ya mĩthenya ya kũgetha ĩmĩrĩtĩĩwe ya {country} nginya rĩu. Gũtirĩ kĩrambĩrĩrio kana kũkopororwo kuuma Kenya. Mĩrĩma ĩrĩkĩo kũrĩ simu ĩno ĩgũikara haha na ĩgũoneka rĩngĩ rĩa thuurĩte Kenya. |
| `region.snapshotLine` | Kĩrui: {source} ({dataset}). Mũgathinĩ wa data nginya {date}. |
| `region.noDataCrop` | Gũtirĩ data ya thogora ĩmĩrĩtĩĩwe ya {crop} bũrũri-inĩ wa {country} nginya rĩu. |

### Dholuo (`luo`)

| Key | Draft |
|---|---|
| `region.change` | Lok piny |
| `region.noDataHarvestTitle` | Pok nitie ndalo mag keyo mokwano ne {country} |
| `region.noDataHarvest` | Mavuno pok nigi kwan mar ndalo mag keyo mokwano ne {country}. Onge gima ikwano kata gima iwako aa Kenya. Ikruok mokano e simu ni odong kae kendo nopondo ka iyiero Kenya. |
| `region.snapshotLine` | Kama oa: {source} ({dataset}). Kido mar data nyaka {date}. |
| `region.noDataCrop` | Pok nitie data mar nengo mokwano ne {crop} e {country}. |

### Kamba (`kam`)

| Key | Draft |
|---|---|
| `region.change` | Ũthya ĩthembwa |
| `region.noDataHarvestTitle` | Ndĩ na mĩthenya ya kũyana ĩmĩtĩĩwe ya {country} nginya ĩndĩ |
| `region.noDataHarvest` | Mavuno ndĩ na data ya mĩthenya ya kũyana ĩmĩtĩĩwe ya {country} nginya ĩndĩ. Kĩndũ kĩthekanĩtwe kana kĩkopotwe kuuma Kenya. Mĩkalo ĩkĩtĩwe kũrĩ simu ĩno ĩkĩkaa vau na ĩkĩoneka ĩngĩ ũthyaa Kenya. |
| `region.snapshotLine` | Ũla ũlũ: {source} ({dataset}). Mwongo wa data nginya {date}. |
| `region.noDataCrop` | Ndĩ na data ya mbee ĩmĩtĩĩwe ya {crop} kũrĩ {country} nginya ĩndĩ. |

### Bukusu (`bxk`)

| Key | Draft |
|---|---|
| `region.change` | Kalukha enyika |
| `region.noDataHarvestTitle` | Bwakha enyanga tsa khuyana eshikhaliirwe tawe khu {country} |
| `region.noDataHarvest` | Mavuno shiyili nende data ya enyanga tsa khuyana eshikhaliirwe tawe khu {country}. Shibulaho eshihekanwa no eshiyerwa okhurula mu Kenya tawe. Ebirimwa ebikhurwe khu simu ino bikhalanga ano khandi bilolekha bia khukhala okhulora Kenya. |
| `region.snapshotLine` | Eshiribwa: {source} ({dataset}). Ifoto lya data okhula {date}. |
| `region.noDataCrop` | Shibulaho data ya pei eshikhaliirwe tawe khu {crop} mu {country}. |

### Somali (`so`)

| Key | Draft |
|---|---|
| `region.change` | Beddel dalka |
| `region.noDataHarvestTitle` | Weli ma jiraan maalmo goosasho oo la xaqiijiyay {country} |
| `region.noDataHarvest` | Mavuno weli ma haysato xog maalmo goosasho oo la xaqiijiyay {country}. Waxba lama qiyaaso lamana koobiyeo Kenya. Beero ku kaydsan taleefankan halkan ayay ku sii jiraan oo waxay soo muuqan doonaan haddii Kenya la doorto. |
| `region.snapshotLine` | Isha: {source} ({dataset}). Sawirka xogta ilaa {date}. |
| `region.noDataCrop` | Weli ma jiraan xog qiimo oo la xaqiijiyay {crop} gudaha {country}. |

## What a native speaker should check

- The words for **country** (`region.change`, and the country name in the no-data lines):
  the draft uses the everyday word for country/land, not a word for "region" or "district".
- The **no-data wording** stays honest and plain: it says Mavuno has no checked data yet,
  nothing is guessed or copied from Kenya, and saved plantings are not deleted.
- The **snapshot line** reads as "source … as of date" and `{source}` / `{dataset}` are left
  in English because they are official dataset names.
- **Placeholders** `{country}`, `{crop}`, `{source}`, `{dataset}` and `{date}` are unchanged.
- **Length**: the no-data sentences sit on a 320 px screen with the largest text size; a
  shorter natural phrasing is welcome if the meaning is kept.

## How the drafts are marked in the app

- Choosing any of these five languages shows the draft notice sheet, and the language sheet
  keeps the "draft" mark until the strings are reviewed.
- `DRAFT_REVIEW_ROUND25` in `lang-packs.js` is the machine-readable list of what changed in
  this round. Earlier manifests (`DRAFT_REVIEW_ROUND6` … `DRAFT_REVIEW_ROUND24`) stay in the file.
- After review, replace the strings in `lang-packs.js`, remove the keys from the manifest's
  `added` lists (or the manifest when all are reviewed) and run `node scripts/r25-check.js`.
