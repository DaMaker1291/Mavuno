# Mavuno downloads — files for farmers

Both files are free and work with no internet. This folder is included in the web deployment at `/download/`, and the app's **Save this app** page links to both files. The live site is **https://mavuno-phi.vercel.app/**.

| File | Size | What it is | How to use it |
|---|---:|---|---|
| `mavuno-offline.html` | 540,068 bytes | One file with the whole app inside (HTML, CSS, JS, verified WFP price series for Kenya, Ethiopia and Malawi, and icons). No internet or server needed. | Send it to a phone (WhatsApp, Bluetooth, USB, SD card). Open it from the phone's **Files** app and choose Chrome or another browser. Works straight from the file. |
| `Mavuno.apk` | 164,745 bytes | Real Android app (debug-signed) that wraps the same one-file app in a WebView. Package `com.mavuno.app`, **version 1.3 (versionCode 4)**, Android 5.0+ (API 21–34). **No permissions**, not even internet. | Copy it to an Android phone, tap it, and allow “Install unknown apps” for the app you used to open it. It installs as **Mavuno**. |

## Checksums (final build, Round 13)

```text
SHA-256  mavuno-offline.html  4612837f85bfa8e98e595227fa97c56db572abc9ae709553c6ba3b08f612e73f
SHA-256  Mavuno.apk            fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912
```

`Mavuno.apk` was **not rebuilt for Round 9, 10, 11, 12 or 13**. It still embeds the Round 8 copy of `mavuno-offline.html` (SHA-256 `9a045cad82aa58ad1271e77d97f45799c135bf29ff0c93ed337ffacbab0d5624`, 482,531 bytes). Round 9 changes (read-aloud, easy text, price sharing, simpler home), Round 10 (draft-language notice and reviewer list), Round 11 (install tip, offline queue, faster first load) and Round 13 (fixed offline label styling) are in the web app and in the one-file HTML only. Rebuild the APK with `scripts/build_apk.sh` (needs a JDK and Android SDK 34) to refresh it. The APK is signed with the Android debug key (v1, v2 and v3 signature schemes verified). Each APK rebuild creates a new debug key, so the APK checksum changes on every rebuild.

## What changed in Round 9 (21 December 2026)

Round 9 makes the app easier to use for farmers who read slowly, use a small phone, or want to pass a price on quickly. **No price data changed:** the WFP snapshot is still dated **15 November 2026**, retrieved **20 December 2026**, 300 rows (Kenya 76, Ethiopia 132, Malawi 92).

### 1. Simpler home screen

- **One obvious primary button:** a single green **“Record today's price”** button at the top of Home. The maize/tomato guide, saved-price list and spare-food links are now white secondary buttons so there is only one first choice.
- **Fewer, shorter lines:** each card says one thing in short sentences. The “Today's price” hero explains what to do: ask two traders, then save the price. It also says the price is saved only on this phone and works offline.
- **“This month in Kenya” card:** now shows each crop as a separate row with the crop name, big WFP price, unit, estimated price per kg, market, WFP date (15 Nov 2026), 3-month and 12-month change, and a short note that these are wholesale WFP prices, not today's local price.
- **Clearer wording:** “WFP market prices” replaces the old reference label, with a **“Not today's price”** badge and **“WFP data date: 15 Nov 2026”**.
- All labels and new text were added in **English and Kiswahili**. The five draft languages keep working through the English fallback and do not show Listen buttons.

### 2. Read aloud, with easy text when speech is not available

- **Listen buttons** (English and Kiswahili only) on Home, the month card, both growing guides and the WFP price section. A button changes to **Stop** while reading; switching tab, language or country stops it.
- **Short spoken sentences:** each script is one short sentence per line, and prices are spoken as words (“4,940 shillings”, “4,940 shilingi”, “8,500 birr”, “1,144.83 kwacha”). The month and price scripts are built from the bundled WFP data, so they always match the real date and market.
- **Easy-text fallback:** if the phone has no speech engine, has no English or Kiswahili voice, or speech fails, Mavuno opens an **Easy text** panel with the same short lines in large type and a plain note explaining why (“No English voice was found on this phone. Read the easy text below.”). No audio file is bundled and nothing is downloaded.
- **Speech is done by the phone's built-in voice.** Voice availability, pronunciation and whether a cheap phone speaks Kiswahili well were **not tested on a real phone**; automated checks cover the script text, the fallback panel and the queue/stop logic with a mock voice.

### 3. One-tap price sharing

- **WhatsApp** and **SMS** buttons on every WFP market row in the month card and price section, and on every saved own-price card.
- **Short, honest messages.** WFP example: “Maize: KSh 4,940 for 90 kg bag at Kibuye (Kisumu). WFP price from 15 Nov 2026. Not today's local price. Sent from Mavuno.” Own price example: “My price: Maize, KSh 4,200 per 90 kg bag at Nakuru (21 Dec 2026). Sent from Mavuno.” Kiswahili versions are included; units are localised (“gunia la kilo 90”, “kreti ya kilo 64”).
- Buttons are ordinary `wa.me` and `sms:` links; Mavuno still sends nothing by itself and needs no new permissions.

### 4. Bigger text and touch targets

- Body text is now **19px** (up from 18px). The main Home button is **64px** tall, Listen buttons are **52px**, `.top-btn` and `.icon-btn` are **48×48px**, source links and check labels are at least **48px**, and citation buttons have a **48px** tap area.
- WhatsApp buttons use a dark green (`#0f6b3a`) with white text for stronger contrast. Share buttons sit in a two-column row that wraps cleanly at 320px.
- The old 18px/44px targets are kept only where the earlier round checks intentionally test them; new CSS is at the end of `styles.css` under “Round 9”.

### 5. Offline cache and files

- Service worker cache bumped from `mavuno-v9` to **`mavuno-v10`**, so returning users get the new shell on next online visit. The same 10 app-shell files are cached.
- `download/mavuno-offline.html` rebuilt: **504,030 bytes**, SHA-256 `38ed91feed7384bef65ddbcfbf4aec52445d76bdb87a4d5b6063f57af1ff6bef`. Contains the new Home, easy-text panel, read-aloud code, share links and CSS.
- Current raw sizes: `app.js` **375,703 bytes**, `styles.css` **49,818 bytes**, `index.html` **60,684 bytes**, `prices-snapshot.js` **11,913 bytes** (unchanged).
- `download/Mavuno.apk` unchanged (still Round 8, 164,745 bytes; no JDK/Android SDK in this workspace to rebuild it).

### 6. Round 9 checks

- **New dependency-free check:** `node scripts/r9-check.js` (no browser, no Playwright). It checks the WFP snapshot invariants (countries, licence, dates, row counts 76/132/92, latest Kibuye values), every `index.html` translation key, all new English/Kiswahili strings, short-sentence limits for read scripts, exactly one primary button on Home, CSS size/tap rules, cache `mavuno-v10` and all 10 shell files, offline HTML markers and README checksum, then loads `app.js` in a Node `vm` sandbox and tests voice selection, spoken money, share texts, month/reference/own-price/guide/home rendering, no-voice and speech-error fallback, the easy-text panel, speech queueing and stopping, and honest no-data read scripts.
- **Round 8 check made partly runnable without a browser:** `scripts/r8-check.js` now skips only its Playwright browser section (with a clear note) when `.test-tools` is absent, and still runs the snapshot and download/checksum checks. `scripts/r6-check.js` and `scripts/r7-check.js` are historical round checks with stale expectations (for example cache `mavuno-v7`, “no speech or audio code”, retrieved date 17 December 2026); they are not expected to pass after later rounds and were not edited.
- **Not verified in Round 9:** real-phone speech voices or pronunciation, real WhatsApp/SMS hand-off on a phone, the Android APK (not rebuilt), and native-speaker review of the new Kiswahili wording. Browser screenshots and real-device tests need a browser/device not present in this workspace; the app logic is covered by the sandbox check above.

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
- **Draft languages:** Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali need review by fluent local speakers before wider sharing. Round 8 and Round 9 strings are not translated in those languages; new Home, price and read-aloud text falls back to English and Listen buttons are hidden.
- **Prices:** WFP values are real dated market prices (**15 November 2026**), not farmgate prices, not today's prices and not the farmer's local market. Where WFP has gaps, the app says “not enough data”. Own prices and harvests are the farmer's own notes, not official prices. Mavuno has no live price feed.
- **Weather and aflatoxin:** the rain calendar is normal season timing, not this week's forecast. Mavuno cannot know the weather or test for aflatoxin, and says aflatoxin cannot be seen or smelled.
- **Contacts:** only the verified Ministry and KALRO contacts listed above are shown. Phone numbers and opening hours can change; the app links the official source pages. Mavuno does not run these lines.
- **Sharing:** nothing is sent automatically. A post stays on the phone until the farmer taps WhatsApp, SMS or copies the message. Anyone with the link or QR code can see the phone numbers on the shared list. Keep backup text private because it contains phone numbers and records.
- **QR codes:** drawn in the app and tested by decoding the rendered screen for all 77 country-language pairs. On a very long list that exceeds one QR code's capacity, the app shows a message to use the link instead. Real phone-camera scanning was not tested on a physical phone.
- **No real farmer or native speaker has reviewed this round yet.** Automated checks, an emulator and emulated profiles show the interface works; they do not prove that farmers understand or trust it, or that the five draft languages read naturally.
- **APK:** debug-signed, tested on an Android 14 emulator only. **A real cheap-phone test is still needed.** Each run of `scripts/build_apk.sh` creates a fresh debug key; uninstall an older copy before installing a newer rebuild (`adb uninstall com.mavuno.app` removes app data). The APK has **no internet permission** and loads only `file:///android_asset/mavuno-offline.html`.
- **Read aloud:** since Round 9, English and Kiswahili offer Listen buttons that use the phone's built-in speech engine (`speechSynthesis`). No audio files are bundled, nothing is downloaded, and draft languages do not offer Listen. If no matching voice exists or speech fails, the app shows the easy-text panel instead. Real-phone voice availability, pronunciation and the easy-text fallback on a device were not tested on a physical phone in this round.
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

## Round 13 (21 December 2026): last audit before export

### 1. Price script now writes all three countries

- `scripts/update_prices.py` was rewritten. It now writes the full three-country `PRICE_SNAPSHOTS` object (Kenya `ke`, Ethiopia `et`, Malawi `mw`) plus the `PRICE_SNAPSHOT = PRICE_SNAPSHOTS.ke` alias the app uses. It stops with an error if any of the three countries is missing from the output, so a run can no longer drop Ethiopia and Malawi.
- Options: a cache folder holding the three CSV files (`wfp_food_prices_ken.csv`, `_eth.csv`, `_mwi.csv`) and optional `<dataset-slug>.meta.json` files; `--offline` (uses only the cache folder, never the network); `--out FILE` (default `prices-snapshot.js`); `--retrieved YYYY-MM-DD`; `--check` (writes nothing, exits 1 if the file differs from what the source generates).
- Tested on 21 December 2026 against live HDX. `python3 scripts/update_prices.py --check` printed "OK: …/prices-snapshot.js matches what the script generates from the source (retrieved 2026-12-20)." Generating with `--retrieved 2026-12-20` (online, and offline from the cache folder) produced a file byte-identical to `prices-snapshot.js` (11,913 bytes, SHA-256 `4807df7207fa7e9dff192745e674498e38e797618a149692577b50467b6fb1fc`). A fresh run without `--retrieved` changed only the retrieved date (2026-12-21) in each country entry and the header comment; every price series was identical, so the repository snapshot was left unchanged. No newer WFP data exists since the Round 12 check.

### 2. Phone-width end-to-end pass, all 7 languages

Checked in headless Chromium at 360×640 with touch, as a farmer would use it: welcome (7 languages, 11 countries), switching through all seven languages (English, Kiswahili and the five draft languages, including each draft notice), Home, Harvest, Prices, Surplus, About, the growing guide and the Save page. Also: recorded a maize price (Nakuru, KSh 4,200) and a spare-food post (Tomatoes, 3 crates, Kawangware), shared the whole list (WhatsApp and SMS links, two QR codes drawn, copy message), read the About helplines, saw the install tip, dismissed it and confirmed it stayed hidden after reload. Offline: reloaded with the server shut down and network off, recorded a price (Eldoret, KSh 4,300), saw "Saved on this phone, not sent yet" stay after another offline reload, then went back online and saw the label clear and "Back online. Your saved items are ready."

- **No console errors, page errors or failed requests.** No empty text, raw translation key, `{placeholder}`, `undefined`, `NaN` or `Invalid Date` in any of the 7 languages.
- **No horizontal overflow or cut-off text** at 360 px on any view in any language; tabs measured 72×68 to 72×71 px and other buttons were at least 48 px tall. The small `[1]`/`[2]` source markers in the guide keep a 48 px invisible tap area.
- **Dates matched the data everywhere:** "WFP data date: 15 Nov 2026" on the Prices view and "Source checked: 20 Dec 2026" in About (with the localised month name in draft languages, for example "15 Nof 2026" and "20 Dis 2026" in Somali).
- **One visual defect found and fixed:** the dashed offline label "Saved on this phone, not sent yet" wraps to two lines on a 360 px phone, and its fully rounded border (`border-radius: 999px`) curved into the first letters. `.offline-pill` in `styles.css` is now a rounded rectangle (`border-radius: 14px`, padding 4px 12px). After the fix the label reads cleanly: `reports/playtests/round13/06-prices-offline-en.png`.
- Raw results and screenshots are kept as a record in `reports/playtests/round13-audit.json` and `reports/playtests/round13/` (the temporary audit script itself was deleted).

### 3. Rebuilt files and checks

- Service worker cache bumped from `mavuno-v12` to **`mavuno-v13`**, because the cache-first worker would otherwise keep serving the old `styles.css` to phones that installed Mavuno earlier. Same 11 app-shell files.
- `download/mavuno-offline.html` rebuilt because `styles.css` changed: **540,068 bytes**, SHA-256 `4612837f85bfa8e98e595227fa97c56db572abc9ae709553c6ba3b08f612e73f`. `download/Mavuno.apk` is unchanged (still the Round 8 build, 164,745 bytes).
- `EXPORT.md` in the repository root lists every file added or changed since the project was imported (Rounds 9–13), one line each. No files were deleted.
- Check scripts updated for this round: `r9-check.js`, `r10-check.js` and `r11-check.js` now expect cache `mavuno-v13`; `r11-check.js` accepts the checksum heading `(final build, Round 13)`, reads the current offline size and SHA-256 from this Round 13 section, and still requires the Round 11 notes to mention `mavuno-v12` and `129,602`.
- `prices-snapshot.js`, `app.js`, `index.html` and `lang-packs.js` were not changed in Round 13.
- Final re-run on 21 December 2026: **r8 1,558/1,558** (browser, 0 console/page errors, cache `mavuno-v13`, 11 shell files), **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 595/595** (online, nothing skipped), and `python3 scripts/update_prices.py --check` printed OK.

### 4. Still not verified

- A real phone: home-screen install, standalone launch, real speech voices, and the WhatsApp/SMS hand-off into the real apps.
- The Android APK was not rebuilt (no JDK or Android SDK in this workspace; it is still the Round 8 build with the Round 8 offline file inside).
- The five draft languages have not been checked by fluent local speakers.

## Round 12 (21 December 2026): price data check and helplines

### Price data: checked, no newer data, prices unchanged

On **21 December 2026** the WFP price datasets on HDX were checked again. **No newer data was available, so the prices were not changed:** `prices-snapshot.js` still has data date **2026-11-15** and was retrieved 2026-12-20.

- Kenya dataset page: https://data.humdata.org/dataset/wfp-food-prices-for-kenya
- Kenya CSV downloaded for the check: https://data.humdata.org/dataset/e0d3fba6-f9a2-45d7-b949-140c455197ff/resource/517ee1bf-2437-4f8c-aa1b-cb9925b9d437/download/wfp_food_prices_ken.csv
- HDX metadata API: https://data.humdata.org/api/3/action/package_show?id=wfp-food-prices-for-kenya
- HDX last modified: 2026-12-13T08:57:11.238088 (same as the snapshot); licence CC BY-IGO.
- The Kenya CSV (3,829,679 bytes, 29,566 rows) still ends on **2026-11-15**. The Ethiopia and Malawi CSVs also still end on 2026-11-15.
- All **300** price rows in the snapshot (76 Kenya, 132 Ethiopia, 92 Malawi) were traced to real rows in those source files (same date, market, region, commodity, unit, currency, price type, price flag and price). None were missing and none were invented.

Full record: `reports/price-check-round12.md`. `download/mavuno-offline.html` and `download/Mavuno.apk` were not rebuilt because no app file changed (the offline file still embeds the same snapshot).

### Helplines: all verified against official pages, none removed

Every phone number shown in the app was checked on **21 December 2026** against the official page the app links to:

| Country | Who | Numbers shown | Official page checked | Result |
|---|---|---|---|---|
| Kenya | Ministry of Agriculture and Livestock Development | 0800 724 891 (toll free), info@kilimo.go.ke, Mon–Fri 8 am–5 pm | https://kilimo.go.ke/contact-us | Verified: page shows "MINISTRY CALL-CENTRE - TOLL FREE 0800724891", the email and "Monday to Friday 8am to 5pm" |
| Kenya | KALRO Contact Centre | 0800 721 741, 0111010100, info@kalro.org | https://kalro.org/contact-us | Verified: page shows "Contact Centre: 0111010100 and 0800 721 741" and the email |
| Ethiopia | Ministry of Agriculture | +251 11 646 21 99, info@moa.gov.et | https://www.moa.gov.et/contact-us | Verified: page shows "+251 11646 21 99" and the email |
| Malawi | Ministry of Agriculture | +265 (0) 1 789 033, +265 (0) 988 558 115, agriculture@agriculture.gov.mw | https://www.agriculture.gov.mw/contacts | Verified: page shows both numbers and the email |

**No number was removed and no number was changed:** every number on screen matched its official page. The numbers were checked against the pages only; nobody called them. (The Ethiopia ministry page had an incomplete certificate chain when fetched from the test machine, so it was read with certificate checking relaxed; the content came from www.moa.gov.et.)

### New check

`node scripts/r12-check.js` verifies the snapshot structure and dates, every price row, the "as of" date wiring in the app, the helpline entries and strings, and the README notes. With network access it also fetches the HDX metadata and CSVs for all three countries (checking that the snapshot date equals the latest source date and that every price row traces to a source row) and the four official helpline pages. Use `node scripts/r12-check.js --offline` to skip the network part.

## What changed in Round 11 (21 December 2026)

- **Offline file rebuilt:** `download/mavuno-offline.html` is now **539,913 bytes** (under 600 KB), SHA-256 `de4112d0761ed670a46e317d617f3fdb80bcba48d755ee3fdaaf7fa5e1208350`. It now inlines `lang-packs.js` too.
- **Service worker:** cache bumped to `mavuno-v12`; the app shell now has 11 files (adds `./lang-packs.js`).
- **Lighter first load:** the five draft-language packs moved out of `app.js` (391,348 → 233,590 bytes) into `lang-packs.js`, which is only fetched when a draft language is picked. First-load bytes fell from 129,602 to 85,899.
- **Install tip:** "Add Mavuno to your home screen" shows once on Home and About, can be dismissed, and stays hidden when the app is installed.
- **Offline queue:** prices and spare-food posts recorded with no network get a small "Saved on this phone, not sent yet" label and an offline queue (`mavuno.v1.queue`). When the phone is back online the label clears and a "ready" message shows. There is no server: nothing is uploaded anywhere, items stay on the phone.

### Slow-phone measurement (Slow 3G + 6x CPU)

Measured in headless Chromium (Chromium 156) with Chrome DevTools Protocol network throttling (500 kbit/s down, 500 kbit/s up, 400 ms round trip) and 6x CPU slowdown, served from a local gzip server (the same harness for both rows). Each row is the median of two runs; times are from starting the page load.

| | First load (page `load` event) | "Record today's price" can be tapped | First-load bytes |
|---|---:|---:|---:|
| Before (Round 10) | 3,004 ms | 3,437 ms | 129,602 bytes |
| After (Round 11) | 2,277 ms | 2,741 ms | 85,899 bytes |
| Change | −727 ms (−24%) | −696 ms (−20%) | −43,703 bytes (−34%) |

Returning visit after Round 11 (no welcome screen): 2,183 ms to load, 2,269 ms to the button, same 85,899 bytes. First load now fetches only `/`, `/styles.css`, `/prices-snapshot.js` and `/app.js`; `lang-packs.js` is not requested until a draft language is chosen.

### Offline test (real browser, network cut)

In the same headless Chromium: loaded once online (service worker `mavuno-v12` cached all 11 files), then switched offline **and shut the local server down** so nothing could be fetched, then reloaded.

- The app opened from the cache with no server requests and `transferSize` 0. Screen showed "You are offline. Mavuno still works."
- Recorded a new maize price: Nakuru, KSh 4,200 per 90 kg bag. The form said **"Saved on this phone, not sent yet. It will sync later."** The price card showed **"Saved on this phone, not sent yet"**, with working WhatsApp and SMS share links ("My price: Maize, KSh 4,200 per 90 kg bag at Nakuru (21 Dec 2026). Sent from Mavuno.").
- Reloaded again offline: the price and its label were still there, still no server requests.
- Went back online: the label cleared at once and a message said **"Back online. Your saved items are ready."** The price stayed, with no label after another reload.
- No console errors, page errors or failed requests were recorded.

### Not verified

- Real phone: home-screen install, standalone launch, speech, and the WhatsApp/SMS hand-off into the real apps.
- The APK was not rebuilt (still the Round 8 build; see below).
- Kiswahili strings are written; the five draft languages are machine drafts and still need a native-speaker check.

## Rebuild the Android APK

The APK is **not rebuilt for Round 11**; `download/Mavuno.apk` is still the Round 8 build. To rebuild it on a machine with the Android tools:

1. Install **JDK 17**, Android SDK platform **android-34**, **build-tools 34.0.0** and **platform-tools**. Set `JAVA_HOME` and `ANDROID_HOME`.
2. Rebuild the offline HTML first: `python3 scripts/build_offline.py`
3. Build the APK: `bash scripts/build_apk.sh`
4. Output: `download/Mavuno.apk`. Update its size and SHA-256 in this README, and never claim a new APK until this has actually run.

## Rebuild from source

```bash
# 1. Refresh the WFP price snapshot (network needed; Python 3 only). Writes prices-snapshot.js
#    for Kenya, Ethiopia and Malawi (PRICE_SNAPSHOTS.ke/.et/.mw) and stops if any country is missing.
#    Check without writing (exit 1 on any difference):  python3 scripts/update_prices.py --check
#    Use a cache folder (3 CSVs named wfp_food_prices_ken.csv, _eth.csv, _mwi.csv, plus
#    <dataset-slug>.meta.json files) and never touch the network:  python3 scripts/update_prices.py /path/to/folder --offline
#    Other options: --out FILE, --retrieved YYYY-MM-DD
python3 scripts/update_prices.py

# 2. One-file offline app (Python 3 only). Inlines prices-snapshot.js, app.js and lang-packs.js
#    (lang-packs.js holds the five draft-language packs, so it must sit next to app.js)
python3 scripts/build_offline.py

# 3. Android debug APK (needs JDK 17+, Android SDK platform 34, build-tools 34.0.0, platform-tools)
#    Run step 2 first: the APK bundles download/mavuno-offline.html.
ANDROID_HOME=/path/to/Android/Sdk JAVA_HOME=/path/to/jdk17 bash scripts/build_apk.sh

# 4. Automated checks
node scripts/r9-check.js                     # dependency-free Round 9 checks (snapshot, strings, logic, offline file)
node scripts/r10-check.js                    # Round 10 checks (draft notice, draft bar, About notice, reviewer list, cache, offline hash, WFP data)
node scripts/r11-check.js                    # Round 11 checks (PWA manifest/icons, service worker shell, lazy lang-packs.js, install tip, offline queue, APK notes, offline file under 600 KB)
node scripts/r12-check.js                    # Round 12 checks (snapshot dates and every price row; live HDX trace and helpline pages when online; --offline skips the network part)
python3 scripts/update_prices.py --check     # Round 13: confirms prices-snapshot.js matches what the script generates from HDX (online; uses the recorded retrieved date)
source .test-tools/env.sh && node scripts/r8-check.js http://localhost:3000/   # Round 8 browser checks (Playwright etc. in .test-tools)

# 5. Install on a phone with USB debugging enabled
adb install download/Mavuno.apk
```

Android source is in `android/` (`AndroidManifest.xml`, `res/`, `src/com/mavuno/app/MainActivity.java`). Build files are produced by the scripts; no Gradle or Android Studio is needed. The app source is `index.html`, `styles.css`, `app.js`, `lang-packs.js`, `prices-snapshot.js`, `sw.js`, `manifest.webmanifest` and `icons/`. `app.js` and `lang-packs.js` are both needed; the offline file inlines both.
