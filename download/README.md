# Mavuno downloads — files for farmers

Both files are free and work with no internet. This folder is included in the web deployment at `/download/`, and the app's **Save this app** page links to both files. The live site is **https://mavuno-phi.vercel.app/**.

| File | Size | What it is | How to use it |
|---|---:|---|---|
| `mavuno-offline.html` | 482,531 bytes | One file with the whole app inside (HTML, CSS, JS, verified WFP price series for Kenya, Ethiopia and Malawi, and icons). No internet or server needed. | Send it to a phone (WhatsApp, Bluetooth, USB, SD card). Open it from the phone's **Files** app and choose Chrome or another browser. Works straight from the file. |
| `Mavuno.apk` | 164,745 bytes | Real Android app (debug-signed) that wraps the same one-file app in a WebView. Package `com.mavuno.app`, **version 1.3 (versionCode 4)**, Android 5.0+ (API 21–34). **No permissions**, not even internet. | Copy it to an Android phone, tap it, and allow “Install unknown apps” for the app you used to open it. It installs as **Mavuno**. |

## Checksums (final build, Round 8)

```text
SHA-256  mavuno-offline.html  4e0d29d172be54d095e946d9cfb122ff99fd1f52d3718d41dc9af1c1c28851bb
SHA-256  Mavuno.apk            fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912
```

`Mavuno.apk` still embeds the earlier Round 8 copy of `mavuno-offline.html` (SHA-256 `9a045cad82aa58ad1271e77d97f45799c135bf29ff0c93ed337ffacbab0d5624`). The only difference is the page description text. Rebuild the APK with `scripts/build_apk.sh` (needs a JDK and Android SDK 34) to refresh it. The APK is signed with the Android debug key (v1, v2 and v3 signature schemes verified). Each APK rebuild creates a new debug key, so the APK checksum changes on every rebuild.

## What changed in Round 8 (20 December 2026)

Round 8 makes Mavuno region-ready. The app now asks for a **country** and an optional **market** on first run (default **Kenya**). Advice sources, rain and harvest calendar, prices, government contacts, currency and units all follow the chosen country. Where a country has no verified local data, the app shows a plain honest state: **“No verified local data yet. Record your own prices.”** in every language. It never shows Kenyan prices, seasons or contacts under another country.

### 1. Country and market setting

- **First run:** the welcome screen has a **Choose your country** grid with 11 countries. Each button says **Verified local data** or **No verified local data yet**. Kenya is selected by default. A market field below is optional.
- **Later changes:** **About → Country and market** has a country picker and a market field. The choice is saved on the phone and is kept offline.
- **Country list (in order):** Kenya, Uganda, Tanzania, Ethiopia, Rwanda, Zambia, Malawi, Mozambique, Ghana, Nigeria, India.
- **Language:** country names are translated in all 7 languages. Official organisation names, source titles and phone numbers stay in English as proper names.
- **Currency and units:**
  - Kenya: `KSh`, units 1 kg, 50 kg bag, 90 kg bag; maize default 90 kg bag.
  - Ethiopia: `Br`, units 1 kg, 50 kg bag, 100 kg bag; maize default 100 kg bag.
  - Malawi: `MK`, units 1 kg, 50 kg bag, 90 kg bag; maize and tomato default 1 kg.
  - Other countries: `USh`, `TSh`, `FRw`, `ZK`, `MT`, `GH₵`, `₦`, `₹`; units 1 kg, 50 kg bag, 90 kg bag.
- **Own prices** are stored with the country and currency. The price list and Home summary show only the active country's own prices, so a Kenyan price never appears under Ethiopia or Uganda. Old prices from earlier versions default to Kenya.
- **Market suggestions** come only from verified markets for the three verified countries. No-data countries have **no suggested markets** (nothing is invented).
- **Advice:** Kenya uses all 10 sources, including Kenya-specific KALRO and CIMMYT material. Other countries use only the four global FAO sources (4, 5, 6, 10). For other countries the guide hides the Kenya trial step, hides the Kenya quick answer, removes citations to inactive sources, hides the Kenya harvest note, and shows: **“This general storage guide uses FAO sources. It is not specific to [country].”**
- **No-data state:** Home month card, Price board reference section, Guide rain calendar, About contacts and About price source all show a plain no-data message with the same large buttons and accessibility. The own-price form still works, in the local currency.

### 2. Verified countries and real sources

A country is included only when a real source online was checked with a clear licence and date. **Verified: Kenya, Ethiopia, Malawi.**

All three price datasets are **WFP VAM food prices via the Humanitarian Data Exchange (HDX)**, licence **CC BY-IGO** (Creative Commons Attribution for Intergovernmental Organisations 3.0 IGO, https://creativecommons.org/licenses/by/3.0/igo/legalcode). All were retrieved on **20 December 2026**. All series end on **15 November 2026**.

| Country | WFP HDX dataset page | HDX last modified | Bundled rows | Markets and series |
|---|---|---|---:|---|
| Kenya | https://data.humdata.org/dataset/wfp-food-prices-for-kenya | 2026-12-13 | 76 | Maize (white, dry), wholesale, actual, 90 kg bag, KES; Tomatoes, wholesale, actual, 64 kg crate, KES. Markets: Eldoret town (Uasin Gishu), Kathonzweni (Makueni), Kibuye (Kisumu). |
| Ethiopia | https://data.humdata.org/dataset/wfp-food-prices-for-ethiopia | 2026-12-13 | 132 | Maize (white), retail, actual, 100 kg bag, ETB; Tomatoes, retail, actual, 1 kg, ETB. Markets: Abaala, Asayta, Awash arba (all Afar), 22 monthly points each. |
| Malawi | https://data.humdata.org/dataset/wfp-food-prices-for-malawi | 2026-12-06 | 92 | Maize, retail, aggregate (market average), 1 kg, MWK; Tomatoes, retail, aggregate, 1 kg, MWK. Markets: Chimbiya, Chinakanaka, Dzaleka (inside Camp). |

**Latest bundled values (all dated 15 November 2026):**

- **Kenya:** Eldoret maize KSh 4,879 / 90 kg bag; Kathonzweni KSh 4,320; Kibuye KSh 4,940. Eldoret tomatoes KSh 5,035 / 64 kg crate; Kathonzweni KSh 3,200; Kibuye KSh 8,448.
- **Ethiopia:** Abaala maize Br 8,500 / 100 kg bag; Asayta Br 7,500; Awash arba Br 8,500. Abaala tomatoes Br 130 / kg; Asayta Br 120; Awash arba Br 100.
- **Malawi:** Chimbiya maize MK 1,144.83 / kg; Chinakanaka MK 1,346.55; Dzaleka MK 1,217.24. Chimbiya tomatoes MK 750 / kg; Chinakanaka MK 2,400; Dzaleka MK 1,200.

Each market includes every real monthly WFP point from January 2025 to the latest date where WFP reports it. All 300 bundled rows (76 + 132 + 92) match the downloaded WFP CSV rows one by one. Where the exact same calendar day 3 or 12 months earlier is missing, the app says **“not enough data”** instead of guessing. Wholesale/retail WFP values are not farmgate prices, not today's prices and not the farmer's local market.

`prices-snapshot.js` is **11,913 bytes** and stores the source URL, CSV URL, licence, HDX last-modified date, data date and retrieved date for each country. The app shows the dataset URL, licence, data date and checked date in **Prices** and **About**.

**Rain and harvest calendars:**

- **Kenya:** Kenya Meteorological Department, *State of the Climate in Kenya 2023*, https://meteo.go.ke/documents/105/SoC_Kenya_2023_final.pdf. Long rains March–May; short rains October–December; some areas also get June–August rain.
- **Ethiopia:** Ethiopian Meteorology Institute, *State of Climate 2023*, https://www.ethiomet.gov.et/documents/705/State_of_climate_2023.pdf. Belg (short rains) February–May; Kiremt (main rains) June–September; Bega (dry season) October–January. Some southern and south-eastern lowlands can still get rain.
- **Malawi:** Malawi Department of Climate Change and Meteorological Services (DCCMS), *State of Malawi Climate in 2025*, https://www.metmalawi.gov.mw/documents/1144/The_State_of_Malawi_Climate_in_2025__FINAL_DOC_02072026_PRINT.pdf. Rainy season October–April; dry season May–September.

These calendars give normal season timing, **not this week's forecast**. The met publications are public official documents; no explicit open-data licence was found for the PDFs, so Mavuno uses only a short factual season summary and links to the original document. The price datasets are the only data under a clear open licence (CC BY-IGO).

**Government contacts (shown in About with click-to-call buttons and source links):**

- **Kenya:** Ministry of Agriculture and Livestock Development, https://kilimo.go.ke/contact-us — 0800 724 891 (toll free), info@kilimo.go.ke. KALRO Contact Centre, https://kalro.org/contact-us — 0800 721 741 (toll free), 0111010100, info@kalro.org. Verified 17 December 2026. (kalro.org returned HTTP 403 to an automated recheck on 20 December; the page opens in a normal browser.)
- **Ethiopia:** Ministry of Agriculture, https://www.moa.gov.et/contact-us — +251 11 646 21 99, info@moa.gov.et. Verified 20 December 2026. A later direct automated request timed out from this build machine; the details come from the official contact page and search listing.
- **Malawi:** Ministry of Agriculture, https://www.agriculture.gov.mw/contacts — +265 (0) 1 789 033, +265 (0) 988 558 115, agriculture@agriculture.gov.mw. Verified 20 December 2026 (page returned HTTP 200).

Mavuno does not run these lines. If a number does not work, open the official source page. No other phone number is invented or shown. Automated checks confirm that only these six verified `tel:` numbers exist in the app and each country shows only its own.

### 3. Countries left out, and why

These countries are selectable but show only the honest no-data state. They have **no** bundled prices, seasons or contacts. Their WFP HDX datasets were checked on 20 December 2026:

| Country | Why it failed verification |
|---|---|
| Uganda | WFP data has no tomato series for Uganda; only older wholesale maize. No complete current pair for maize and tomatoes. |
| Tanzania | WFP tomato series ends 15 December 2022; maize ends 15 September 2026. |
| Rwanda | WFP tomato series ends in 2015. |
| Zambia | WFP data has no tomato series. |
| Mozambique | WFP maize series ends in 2024. |
| Ghana | WFP series are stale (latest 2023). |
| Nigeria | WFP maize series ends in 2021. |
| India | WFP has tomatoes only, no maize series. |

No guessed numbers, nearby-month prices, old prices presented as current, or made-up contacts were added for these countries. A country can be added later only when fresh openly licenced price data for both crops, a national met rain source and an official ministry/research contact are verified.

### 4. Usefulness gaps kept and checked

- **Own-price records** in the local currency and units, with region isolation. Wrong input (empty, zero, non-number, too high, future date) is rejected with a clear message and nothing is saved.
- **Harvest records and checklists:** crop, amount, unit, date, dry/fresh, due-date checklist with ticks, sell/store note using own price plus verified WFP data. Units include 100 kg bag for Ethiopia. Checklist citations follow the active country's sources.
- **Spare food sharing:** WhatsApp, SMS, copy message, link and in-app QR. The share message names the active country in the active language. QR codes and messages were checked for **all 11 countries × 7 languages (77 pairs)**.
- **Backup export/import:** now includes `region` and `market`; import restores them, and the country changes at once. Old backups without a region default to Kenya.
- **Offline reload:** service worker cache **`mavuno-v9`** caches the 10 app-shell files. Offline reload was checked in all 7 languages, including a no-data country, and offline switching to a no-data country.
- **One-file offline HTML from `file://`:** checked in all 7 languages, including first-run country choice from `file://`, verified and no-data states, QR decoding, and zero external requests.
- **APK re-signed and tested on an Android emulator:** rebuilt as **version 1.3 (versionCode 4)**, 164,745 bytes, debug-signed (v1/v2/v3 verified). It was installed and launched on an **Android 14 (API 34) emulator** (WebView 113). The first-run country screen showed all 11 countries; Ethiopia was selected; the app opened Home with **“This month in Ethiopia”**, Bega dry season and **“Maize · Abaala · Br 8,500 per 100 kg bag”**. After a force-stop and restart, the app reopened on Ethiopia. No crash appeared in logcat. **A real cheap-phone test is still needed:** the emulator has no real memory limit, slow flash, small screen or phone WebView bugs, and is not a substitute for a physical 1 GB RAM phone.

### 5. Size and speed

- Raw sizes: `app.js` **358,527 bytes** (about 95 KB gzipped), `styles.css` **45,711 bytes**, `index.html` **60,062 bytes**, `prices-snapshot.js` **11,913 bytes**. Core app with gzip is about **118 KB**. The one-file HTML is **482,125 bytes**.
- **Emulated small slow phone profile:** 360×640, Android 8 WebView user agent, `navigator.deviceMemory` 1 GB and `hardwareConcurrency` 2 (overrides), 6× CPU throttle, 3G network (400 kbps, 400 ms RTT). On the local uncompressed server (worst case): first load **9.99 s**, home usable **10.14 s**, 4 requests, **476,213 bytes decoded**, **1,499 DOM nodes**; guide opens in **0.08 s**; offline reload to usable home in **0.31 s**. Results vary a little between runs. This is an emulated profile, not a real 1 GB RAM phone.

### 6. Languages: complete and draft status

English and Kiswahili are complete. The other five languages are **draft translations awaiting review by a local speaker**. The language picker marks them **Draft**, and About shows the draft notice (in the farmer's language).

| Code | Language (own name) | Status | Checked by a native speaker? |
|---|---|---|---|
| `en` | English | Complete | Yes (earlier rounds); Round 8 strings checked |
| `sw` | Kiswahili | Complete | Yes (earlier rounds); Round 8 strings checked |
| `ki` | Gĩkũyũ (Kikuyu) | Draft | **Not yet** |
| `luo` | Dholuo (Luo) | Draft | **Not yet** |
| `kam` | Kikamba (Kamba) | Draft | **Not yet** |
| `bxk` | Lubukusu (Bukusu, Luhya) | Draft | **Not yet** |
| `so` | Soomaali (Somali) | Draft | **Not yet** |

All Round 8 country names, region labels, no-data messages, calendar texts, source notes and share strings exist in all 7 languages. Automated checks prove key/placeholder completeness, country × language states, messages and decoded QR codes, layout and tap targets. They **cannot judge meaning, grammar or tone**. The five draft languages still need fluent local speakers, and the new region words (for example Bega, Belg, Kiremt) need a native check.

### 7. Round 8 tests

- The automated script is [`scripts/r8-check.js`](../scripts/r8-check.js). Run it with Playwright from the repo root:
  `source .test-tools/env.sh && node scripts/r8-check.js https://mavuno-phi.vercel.app/`
- What it covers: data invariants and CSV cross-check for Kenya, Ethiopia and Malawi; README and source facts; every **country × language** pair (77) for month card, reference prices, units, currency, calendar, sources, contacts, no-data state and no cross-country leaks; list QR decode, WhatsApp/SMS text and post share message in all 77 pairs; first-run country/market flow at phone and desktop; wrong price input; own-price isolation; backup with region/market; layout at 320 and 412 px across 3 text sizes for every language plus the 360 matrix; overflow and 44 px tap targets; offline reload in 7 languages; one-file HTML from `file://` in 7 languages; slow-phone profile; shell, APK and offline HTML checks.
- The local run and live run results are saved in `r8-check-result.json` at the repo root (not committed) and in the Round 8 test report under `reports/playtests/`. The final counts, commit hash, live file match and HTTP 200 checks are recorded there.
- **Emulator walkthrough:** APK installed with `adb install`, launched, country chosen by tap, started, force-stopped, relaunched and screenshotted. This is an emulator check, not a real phone check.

## Important notes and honest limits

- **Not a substitute for extension officer advice.** Mavuno is a simple guide for maize and tomatoes. It does not replace an extension officer, a vet, a market survey or a soil test.
- **Only three countries have local data.** Kenya, Ethiopia and Malawi have verified prices, calendars and contacts. The other eight countries show the no-data state and still let farmers record their own prices, harvests and surplus food.
- **Draft languages:** Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali need review by fluent local speakers before wider sharing. Round 8 strings in those languages are also drafts.
- **Prices:** WFP values are real dated market prices (**15 November 2026**), not farmgate prices, not today's prices and not the farmer's local market. Where WFP has gaps, the app says “not enough data”. Own prices and harvests are the farmer's own notes, not official prices. Mavuno has no live price feed.
- **Weather and aflatoxin:** the rain calendar is normal season timing, not this week's forecast. Mavuno cannot know the weather or test for aflatoxin, and says aflatoxin cannot be seen or smelled.
- **Contacts:** only the verified Ministry and KALRO contacts listed above are shown. Phone numbers and opening hours can change; the app links the official source pages. Mavuno does not run these lines.
- **Sharing:** nothing is sent automatically. A post stays on the phone until the farmer taps WhatsApp, SMS or copies the message. Anyone with the link or QR code can see the phone numbers on the shared list. Keep backup text private because it contains phone numbers and records.
- **QR codes:** drawn in the app and tested by decoding the rendered screen for all 77 country-language pairs. On a very long list that exceeds one QR code's capacity, the app shows a message to use the link instead. Real phone-camera scanning was not tested on a physical phone.
- **No real farmer or native speaker has reviewed this round yet.** Automated checks, an emulator and emulated profiles show the interface works; they do not prove that farmers understand or trust it, or that the five draft languages read naturally.
- **APK:** debug-signed, tested on an Android 14 emulator only. **A real cheap-phone test is still needed.** Each run of `scripts/build_apk.sh` creates a fresh debug key; uninstall an older copy before installing a newer rebuild (`adb uninstall com.mavuno.app` removes app data). The APK has **no internet permission** and loads only `file:///android_asset/mavuno-offline.html`.
- **Sound:** there is no sound, speech or read-aloud code anywhere in the app. No audio was played during checks.
- The one-file HTML works on more phones (Android and iPhone) and is the safer default to share widely.
- Prices, posts, harvests and settings stay on the phone in `localStorage`. Clearing browser data removes them; use the backup text to move them to a new phone.

## Sources listed in the app (About screen)

1. KALRO — Harvesting and Post-harvest Management in Maize (Maize TIMPs)
2. IITA and Aflasafe, 2018 — Management of Aflatoxins in Maize and Groundnuts in Kenya: A Farmers' Training Manual
3. CIMMYT, 9 November 2018 — Affordable grain drying and storage technologies cut down aflatoxins (Kenya trial at Kiboko, 2017–2018, with KALRO and Purdue)
4. FAO — Farm structures. Chapter 9: Grain drying
5. FAO, 2002 (G. Paltrinieri; uploaded 2014) — Handling of fresh fruits, vegetables and root crops – A Training Manual for Grenada
6. FAO, 2018 — Post-harvest management of tomato for quality and safety assurance
7. KALRO and NAVCDP, 2020 — Climate Smart Agricultural Technologies, Innovations and Management Practices for Tomato, Module 11
8. Kenya Ministry of Agriculture, Livestock and Fisheries and SHEP PLUS (JICA), 2019 — Tomato Production Training Materials
9. Muasya, R. et al., Research Square preprint, 25 March 2026 (not peer reviewed) — Baseline Survey on Postharvest Handling Practices by Maize Grain Growers and Traders in Lower Eastern Kenya
10. FAO — Farm structures. Chapter 9: Grain storage

Kenya shows sources 1–10. All other countries show only the four global FAO sources: 4, 5, 6 and 10.

**Price data (all CC BY-IGO, https://creativecommons.org/licenses/by/3.0/igo/legalcode):**

- Kenya: https://data.humdata.org/dataset/wfp-food-prices-for-kenya — data date 15 November 2026, HDX last modified 13 December 2026, retrieved 20 December 2026.
- Ethiopia: https://data.humdata.org/dataset/wfp-food-prices-for-ethiopia — data date 15 November 2026, HDX last modified 13 December 2026, retrieved 20 December 2026.
- Malawi: https://data.humdata.org/dataset/wfp-food-prices-for-malawi — data date 15 November 2026, HDX last modified 6 December 2026, retrieved 20 December 2026.

**Rain seasons:**

- Kenya: Kenya Meteorological Department, *State of the Climate in Kenya 2023*, https://meteo.go.ke/documents/105/SoC_Kenya_2023_final.pdf.
- Ethiopia: Ethiopian Meteorology Institute, *State of Climate 2023*, https://www.ethiomet.gov.et/documents/705/State_of_climate_2023.pdf.
- Malawi: Department of Climate Change and Meteorological Services, *State of Malawi Climate in 2025*, https://www.metmalawi.gov.mw/documents/1144/The_State_of_Malawi_Climate_in_2025__FINAL_DOC_02072026_PRINT.pdf.

**Official contacts:**

- Kenya: Ministry of Agriculture and Livestock Development, https://kilimo.go.ke/contact-us (0800 724 891, info@kilimo.go.ke); KALRO, https://kalro.org/contact-us (0800 721 741, 0111010100, info@kalro.org).
- Ethiopia: Ministry of Agriculture, https://www.moa.gov.et/contact-us (+251 11 646 21 99, info@moa.gov.et).
- Malawi: Ministry of Agriculture, https://www.agriculture.gov.mw/contacts (+265 (0) 1 789 033, +265 (0) 988 558 115, agriculture@agriculture.gov.mw).

## Rebuild from source

```bash
# 1. Refresh the WFP price snapshot (network needed; Python 3 only). Writes prices-snapshot.js
#    Optional: pass a cached folder with the three WFP CSV files: python3 scripts/update_prices.py /path/to/folder
python3 scripts/update_prices.py

# 2. One-file offline app (Python 3 only). Inlines prices-snapshot.js and app.js
python3 scripts/build_offline.py

# 3. Android debug APK (needs JDK 17+, Android SDK platform 34, build-tools 34.0.0, platform-tools)
ANDROID_HOME=/path/to/Android/Sdk JAVA_HOME=/path/to/jdk17 bash scripts/build_apk.sh

# 4. Automated Round 8 checks (needs Playwright, jsqr and pngjs in .test-tools; see scripts/r8-check.js)
source .test-tools/env.sh && node scripts/r8-check.js http://localhost:3000/

# 5. Install on a phone with USB debugging enabled
adb install download/Mavuno.apk
```

Android source is in `android/` (`AndroidManifest.xml`, `res/`, `src/com/mavuno/app/MainActivity.java`). Build files are produced by the scripts; no Gradle or Android Studio is needed. The app source is `index.html`, `styles.css`, `app.js`, `prices-snapshot.js`, `sw.js`, `manifest.webmanifest` and `icons/`.
