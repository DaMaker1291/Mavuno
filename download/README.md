# Mavuno downloads — files for farmers

Both files are free and work with no internet. This folder is included in the web deployment at `/download/`, and the app's **Save this app** page links to both files. The live site is **https://mavuno-phi.vercel.app/**.

| File | Size | What it is | How to use it |
|---|---:|---|---|
| `mavuno-offline.html` | 882,442 bytes | One file with the whole app inside (HTML, CSS, JS, verified WFP price series for Kenya, Ethiopia and Malawi, and icons). No internet or server needed. | Send it to a phone (WhatsApp, Bluetooth, USB, SD card). Open it from the phone's **Files** app and choose Chrome or another browser. Works straight from the file. |
| `Mavuno.apk` | 238,449 bytes | Real Android app (debug-signed) that wraps the same one-file app in a WebView. Package `com.mavuno.app`, **version 1.3 (versionCode 4)**, Android 5.0+ (API 21–34). **No permissions**, not even internet. | Copy it to an Android phone, tap it, and allow “Install unknown apps” for the app you used to open it. It installs as **Mavuno**. |

## Checksums (final build, Round 25)

```text
SHA-256  mavuno-offline.html  c2d6bde2b05584f476de6ade4cd3727707ac9b3536bea2c9394c617a9aa9e22b
SHA-256  Mavuno.apk            f03ccbd3738a16ea4f2b6b726593f32682a6bc32208ff5741cf10b1786f8a59c
```

`Mavuno.apk` was **not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24 or 25**. It still embeds the Round 8 copy of `mavuno-offline.html` (SHA-256 `9a045cad82aa58ad1271e77d97f45799c135bf29ff0c93ed337ffacbab0d5624`, 482,531 bytes). Round 9 changes (read-aloud, easy text, price sharing, simpler home), Round 10 (draft-language notice and reviewer list), Round 11 (install tip, offline queue, faster first load), Round 13 (fixed offline label styling), Round 14 (stale queue entry fix, dead `#netPill` lookup removed) and Round 15 ("Hear this page" help buttons and visible icon labels) and Round 16 (the "Sell now or store?" guide on Prices and Surplus), Round 17 (the keyboard and screen-reader audit), Round 18 (the "My sales" log), Round 19 ("Share prices"), Round 20 ("Days to harvest" — the harvest countdown), Round 21 ("Your farm today" — the daily summary card on Home) and Round 22 ("Back up my data" / "Restore my data"), Round 23 ("My buyers"), Round 24 ("My costs" - cost recording and the profit line) and Round 25 (country choice for Kenya, Ethiopia and Malawi with honest no-data states) are in the web app and in the one-file HTML only. Round 24 text says the APK embeds the 238,449-byte version 1.3 build as shipped outside this workspace. Rebuild the APK with `scripts/build_apk.sh` (needs a JDK and Android SDK 34) to refresh it. The APK is signed with the Android debug key (v1, v2 and v3 signature schemes verified). Each APK rebuild creates a new debug key, so the APK checksum changes on every rebuild.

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

## Round 25 (23 December 2026): country choice and honest no-data states

Mavuno now asks which country you are in and only shows data that was checked for that
country:

- **Country chooser:** the first-run welcome screen has a **Choose your country** group with
  three choices only — **Kenya**, **Ethiopia** and **Malawi** — each at least **48 px** tall,
  with a polite live note beside it. The choice is saved at once in
  **`mavuno.v1.country`** (and kept in step with the older `mavuno.v1.region` key), so an
  older phone that only has `mavuno.v1.region` still restores its country. Kenya is the
  default when nothing is saved.
- **Change country later:** the About screen shows the current country and a **Change
  country** button that opens a modal sheet with the same three choices. Focus moves to the
  current choice, **Tab** stays inside the sheet, **Escape**, Close and choosing a country
  close it and return focus to the button that opened it, and a polite live region announces
  the saved country. Anything saved as `ug`, `tz` and the other countries Mavuno does not
  cover falls back to Kenya and is never shown as a choice.
- **Prices follow the country:** the Prices screen shows only the crops and markets that have
  rows in that country's own verified **WFP** snapshot, in that country's own currency (KSh,
  Br, MK). A crop with no rows gets the plain line "No verified price data for {crop} in
  {country} yet." and is not offered in the price form.
- **Source and "as of" date:** each country's price card, its About price note and the month
  card carry the snapshot source, dataset name and **"as of"** date (WFP snapshot dated
  15 November 2026).
- **No verified data, said plainly:** Ethiopia and Malawi have no checked rain-season
  calendar and no checked days-to-harvest figures, so their season calendar, month card,
  Home countdown line and Harvest **Days to harvest** screen say "No verified data" in plain
  words. No Kenyan rules, dates, prices, phone numbers or the 105-day maize figure are shown
  for them. Plantings already saved on the phone stay in storage and show again if Kenya is
  chosen.
- **Helplines and currency follow the country:** About lists only that country's government
  contacts and sources, and amounts use that country's currency and units.
- **Backup and restore:** a new backup writes the chosen country as `settings.country` (and
  `settings.region`, backup version 4 unchanged). Restoring brings the country back in both
  Replace and Merge (Merge keeps the phone's current country). A backup made before Round 25,
  with no `settings.country`, still restores its `settings.region`; an old backup naming a
  country Mavuno no longer offers is ignored.
- **Words:** **5 new** `region.*` strings (`region.change`, `region.noDataHarvestTitle`,
  `region.noDataHarvest`, `region.snapshotLine`, `region.noDataCrop`) in English and
  Kiswahili. The Gikuyu, Dholuo, Kikamba, Lubukusu and Soomaali texts are **draft**
  translations that still need a native speaker's review - see
  `reports/draft-review-round25.md` and `DRAFT_REVIEW_ROUND25` in `lang-packs.js`.
- **Accessibility:** **48 px** targets, visible labels, focus trapped in the country sheet,
  real **keyboard** use (Tab containment in the sheet, focus returned through **Escape**),
  polite live regions on the welcome
  note, the country sheet and the saved announcement, and **Hear this page** covering the
  chooser, the general-FAO note for Ethiopia and Malawi, the snapshot source line and the
  no-data states; body-text **contrast** at least 4.5:1 (3:1 large) and no horizontal
  overflow at **320** px with **x-largest** text in **seven languages**, plus English at
  1280 px.
- **Files changed:** `app.js` (country store and key sync, regions trimmed to Kenya,
  Ethiopia and Malawi, no-data price/season/countdown branches, About country sheet, backup
  country), `index.html` (welcome country group and live note, About country card,
  `#countrySheet`, countdown no-data card, `#countryStatus`), `styles.css` (Round 25 country
  and no-data styles), `lang-packs.js` (five draft packs and `DRAFT_REVIEW_ROUND25`),
  `sw.js` (cache **`mavuno-v25`**, same 11 app-shell files), `scripts/r25-check.js`,
  `download/README.md`, `EXPORT.md`. The earlier suites r8-r23 still expect the older builds
  where noted below and were not re-run.
- **Rebuilt:** `download/mavuno-offline.html` = **882,442 bytes**, SHA-256
  `c2d6bde2b05584f476de6ade4cd3727707ac9b3536bea2c9394c617a9aa9e22b`.
  `download/Mavuno.apk` is unchanged (version 1.3 build, 238,449 bytes); it was not rebuilt
  for Round 25.
- **Checks:** `node scripts/r25-check.js` accepts `--out`, `--lang=<codes>`, `--audit`,
  `--contrast`, `--shots`, `--port`, `--base`, `--no-browser` and `--report-only`. It runs
  static checks (snapshot bytes and SHA-256 unchanged, only the three countries, no
  Ethiopia/Malawi calendar or season map, country sheet markup, 48 px CSS, the five new
  strings in seven languages with matching placeholders, the draft manifest), Node-sandbox
  rule tests (each country shows only its own prices and contacts; Ethiopia and Malawi show
  the no-data states with no Kenya values; a missing crop shows its no-data line; Kenya's
  prices, calendar, month card, countdown and read-aloud scripts are unchanged; country saved
  and announced; restore prefers `mavuno.v1.country`, falls back to `mavuno.v1.region`, then
  Kenya; new backups carry the country, old backups without it still restore, Merge keeps
  the current country, `ug` is ignored), and a real-browser pass in Chromium that walks the
  welcome country chooser, the Ethiopia no-data screens, the About **Change country** sheet
  (Tab, Escape focus return, live region), Malawi's screens, backup/restore and Kenya's
  full experience in all **seven languages** at 320x740 with **x-largest** text plus English
  at 1280 px. The workspace preview URL (`https://damaker1291-mavuno-sand.freecode.build/`)
  answered **401** (owner sign-in required) to the Linux sandbox, so the browser pass ran
  against the same workspace build served locally at `http://127.0.0.1:3024/`.
- **Count:** r25 340/340 (0 failures): static + Node-sandbox 167/167 plus real-browser and
  merged checks 173/173 across all seven languages. The static-only run is
  `node scripts/r25-check.js --no-browser` = 167/167. Evidence:
  `reports/playtests/round25/round25-check.json`, `reports/playtests/round25/round25-audit.json`,
  `reports/playtests/round25/r25-contrast.json`, and 57 JPEG screenshots in
  `reports/playtests/round25/` (8 per language: welcome with Ethiopia picked, Ethiopia Home,
  Prices, Countdown, About, the open country sheet, Malawi Home and Malawi Countdown, plus
  `desktop-sheet.jpg`): 125 flow steps, 63 mobile screens at 320 px with largest text and 3
  desktop screens, 77 distinct **contrast** pairs (0 failing), 0 page errors.
- **Earlier suite re-run:** `scripts/r24-check.js` was moved to the Round 25 cache, offline
  size/SHA and docs values (Round 25 docs, draft review and evidence checks were added; no
  Round 24 check was removed) and re-run in full on this build: **r24 775/775** (491 static +
  sandbox, 284 browser/merged), 0 failures. Its re-run browser audit is
  `reports/playtests/round25/r24-recheck-audit.json`. The r8–r23 suites were not re-run.
- **Not verified:** the five draft-language texts for the 5 new strings need a native
  speaker; the browser pass used headless Chromium against a local copy of the build (the
  preview URL answered 401 to the Linux sandbox), so nothing was checked on a real phone,
  with a real screen reader or with real speech voices; the Ethiopia and Malawi rain seasons
  and days to harvest are honestly absent and no official source was found for them; the
  earlier suites r8-r23 were not moved to the Round 25 build in this session and were not
  re-run here; the APK was not rebuilt or tested here; WFP snapshot date 15 November 2026.

## Round 24 (22 December 2026): "My costs" and the profit line

Home now has a **My costs** card that opens a **My costs** screen for recording what a farmer
spends on maize or tomato:

- **Record a cost:** crop (maize or tomato only), cost type in plain words (seed, fertiliser,
  labour, transport, other), amount in whole KES (1 to 1,000,000) and date (today by default).
  Bad input or a future date shows a clear inline message and saves nothing.
- **Cost list:** newest first, each row showing the amount, crop, type and date. Totals are
  shown for the **Last 30 days** (today and the 29 days before it) and for **All time**. With no
  costs the screen says **"No costs recorded yet."** and never shows 0 as if it were data.
- **Profit line:** on My costs for each crop, and as a heading inside each crop block on the
  Prices screen, the app shows money in (recorded sales), money out (recorded costs), the
  difference, and the actual period those records cover. When only one side exists it names the
  missing side in plain words; when neither side exists it shows nothing. It never invents a
  cost, a price or a period.
- **Storage and backup:** costs are saved on this phone only under the versioned key
  **mavuno.v1.costs**, work offline and make no network calls. Backups now write **version 4**
  with a `costs` list; Restore reads versions 1, 2, 3 and 4 (older backups restore with no
  costs) and Merge and Replace both handle costs.
- **Delete:** each row has a Delete button that opens a confirmation sheet with **"Keep cost"**
  focused first; Escape, Close and Keep cost close it and return focus to the button that opened
  it. A polite live region announces **"Cost saved"** and **"Cost deleted"**. Deleting the last
  cost brings back the empty state.
- **Words:** **57 new** `costs.*` strings and `pageHelp.costs` in English and Kiswahili, with
  `backup.lead` rewritten for version 4. The Gikuyu, Dholuo, Kikamba, Lubukusu and Soomaali texts
  are **draft** translations that still need a native speaker's review - see
  `reports/draft-review-round24.md`.
- **Accessibility:** **48 px** targets with visible labels or aria-labels, visible focus rings,
  Enter and Space on custom buttons, focus trapped in the sheet, body-text **contrast** at least
  4.5:1 and no horizontal overflow; checked in **seven languages** at **320** px with
  **x-largest** text. Real **keyboard** use and **screen reader** roles/names were checked in
  headless Chromium the same way as Round 23: two real Tab walks on My costs (empty and filled)
  in every language, the delete sheet's focus trap and focus return through **Escape**, Close and
  **"Keep cost"**, **Enter** and **Space** on the custom buttons, a polite live region, 48 px
  targets, and a measured **contrast** audit of every visible text node (26 distinct colour pairs,
  all passing) with English also at 768, 1280 and 1440 px.
- **Files changed:** `app.js` (cost store, validation, list, totals, profit line, sheet, backup
  version 4), `index.html` (Home card, `#view-costs`, `#costDelete` sheet, `#costsStatus`),
  `styles.css` (Round 24 cost and profit styles), `lang-packs.js` (five draft packs and
  `DRAFT_REVIEW_ROUND24`), `sw.js` (cache **`mavuno-v24`**, same 11 app-shell files),
  `download/README.md`, `EXPORT.md`. The earlier check scripts r8-r23 were left expecting the
  Round 23 build in this session (see Not verified).
- **Rebuilt:** `download/mavuno-offline.html` = **866,802 bytes**, SHA-256
  `5803deda1aaa38d2875fc18b0c62241def219f6132dfa0262903a6a318a92ac5`.
  `download/Mavuno.apk` is the **version 1.3** build rebuilt outside this workspace: **238,449
  bytes** (238449 bytes), SHA-256 `f03ccbd3738a16ea4f2b6b726593f32682a6bc32208ff5741cf10b1786f8a59c`.
- **Checks:** `node scripts/r24-check.js` accepts `--out`, `--lang=<codes>`, `--audit`,
  `--contrast`, `--shots`, `--port`, `--no-browser` and `--report-only`. It runs static checks
  (cost rules, markup, CSS, strings in seven languages, draft manifest and review doc, cache
  `mavuno-v24`, offline build, these docs), Node-sandbox fake-data tests for totals (empty, one
  cost, many costs, the 30-day boundary), the profit line (both sides, missing sale, missing
  cost), cost storage, delete focus return and backup version 4, and a real-browser pass in
  Chromium that drives the whole My costs flow in all **seven languages** at 320x740 with
  **x-largest** text plus English at 768, 1280 and 1440 px: 31 flow steps per language (reachable
  from Home, empty state with no 0, bad amount, future date, add cost, save announcement, totals
  and 30-day boundary, newest-first list, profit line with both sides, missing sale, missing
  cost, delete sheet with "Keep cost" focused first, Escape and Close focus return, confirm
  delete, empty again), 28 mobile + 3 desktop screens, 14 Tab walks (367 focused stops), 26
  distinct **contrast** pairs (0 failing), 22 screenshots and 0 page errors. The workspace preview
  URL (`https://damaker1291-mavuno-sand.freecode.build/`) answered **401** (owner sign-in
  required) to the Linux sandbox, so the browser pass ran against the same workspace build served
  locally at `http://127.0.0.1:3024/`.
- **Count:** r24 720/720 (0 failures): static + Node-sandbox 436/436 plus real-browser and
  merged checks 284/284 across all seven languages. The static-only run is
  `node scripts/r24-check.js --no-browser` = 436/436. Evidence:
  `reports/playtests/round24/round24-check.json`, `reports/playtests/round24/round24-audit.json`,
  `reports/playtests/round24/r24-contrast.json`, and 22 JPEG screenshots in
  `reports/playtests/round24/` (`costs-empty-<lang>.jpg`, `costs-filled-<lang>.jpg` and
  `costs-delete-<lang>.jpg` for all seven languages, plus `desktop-costs-en-1440.jpg`).
- **Not verified:** the five draft-language texts (57 new cost strings and the rewritten
  `backup.lead`) need a native speaker; the browser pass used headless Chromium against a local
  copy of the build (the preview URL answered 401 to the Linux sandbox), so nothing was checked
  on a real phone, with a real screen reader or with real speech voices; the OS share sheet and
  file picker were not exercised; the earlier suites r8-r23 were not moved to the Round 24 build
  in this session and were not re-run here; the APK was rebuilt outside this workspace and not
  tested here; WFP snapshot date 15 November 2026.

## Round 23 (22 December 2026): "My buyers"

Inside the Sales screen, above the sales summary, there is now a **My buyers** card for keeping a
farmer's regular buyers on the phone:

- **Add a buyer:** name (required, up to 60 characters), phone (optional; only digits, spaces, `+`
  and `-`, up to 20 characters), crop (optional: maize or tomato) and a short note (optional, up to
  120 characters). Buyers are saved on this phone only (`mavuno.v1.buyers`), work offline, make
  no network calls and ask for no new permissions. Bad input shows a clear inline message and
  saves nothing; a second buyer with the same name (ignoring case and spacing) is refused.
- **Buyer list:** sorted alphabetically by name. Each row has labelled **Call** and **Text**
  buttons (at least **48 px** tall) that are real `tel:` and `sms:` links built from the saved
  number. A buyer with no phone shows **"No phone number saved"** instead, and the app never
  invents a number or contact.
- **Edit and delete:** each row has Edit and Delete buttons. Delete opens a confirmation sheet
  with **"Keep buyer"** focused first; Escape, Close and Keep buyer close it and return focus to
  the button that opened it. Deleting the last buyer brings back the empty state.
- **Sales screen:** the card shows the buyer count, and the "Record a sale" form has an optional
  buyer picker (No buyer by default; never required). A sale that has a buyer includes the name
  in the shared sales-log text; older sales are unchanged.
- **Backup and restore:** "Back up my data" now writes **version 3** with a `buyers` list, and
  "Restore my data" reads versions 1, 2 and 3. A backup without buyers restores cleanly with no
  buyers. Merge and Replace both handle buyers.
- **Words:** **47 new** `buyers.*` strings plus `sales.colBuyer` and `sales.shareLineBuyer` in
  English and Kiswahili, checked, with `backup.lead` and `sales.shareNote` updated. The Gĩkũyũ,
  Dholuo, Kikamba, Lubukusu and Soomaali texts are **drafts** that still need a native speaker's review —
  see `reports/draft-review-round23.md`.
- **Accessibility:** real headings and labels, aria-labels, **48 px** targets, Enter and Space on
  custom buttons, focus trapped in each sheet, a polite live region announcing **"Buyer saved"**
  and **"Buyer deleted"**, body-text **contrast** at least 4.5:1, no horizontal overflow; checked
  at **320** px with **x-largest** text in all **seven languages**, plus English at 768, 1280 and
  1440 px. Real keyboard use (Tab, Enter and Space), **screen reader** roles and names (from
  Chromium's accessibility tree) and real Tab walks were exercised. Escape closes the edit and
  delete sheets and returns focus.
- **Files changed:** `app.js` (buyer store, validation, list, sheets, sale buyer picker, backup
  version 3), `index.html` (My buyers card in Sales, `#saleBuyer`, `#buyerEdit` and `#buyerDelete`
  sheets, `#buyerStatus` live region), `styles.css` (Round 23 buyer styles), `lang-packs.js`
  (five draft packs and `DRAFT_REVIEW_ROUND23`), `sw.js` (cache **`mavuno-v23`**, same 11
  app-shell files), `download/README.md`, `EXPORT.md`, and the earlier check scripts r8–r22 updated
  to expect `mavuno-v23` and the new offline build.
- **Rebuilt:** `download/mavuno-offline.html` = **808,242 bytes**, SHA-256
  `0c0999bc6514b62087fa969557a0837baa6cba88d93c6c034ac7a84b7ace375b`. `prices-snapshot.js` and
  `download/Mavuno.apk` are unchanged; the APK was not rebuilt for Round 23.
- **Checks:** `node scripts/r23-check.js` (flags `--no-browser`, `--lang=<code>`, `--out`,
  `--audit`, `--contrast`, `--shots`, `--port`). Static checks cover the buyer source rules, the
  Sales markup and sheets, CSS sizes and contrast, the strings in seven languages, the draft
  manifest and review doc, cache `mavuno-v23`, the offline build and these docs. The Node sandbox
  covers add, validation, duplicate refusal, phone rules, alphabetical order, rows with and
  without a phone, edit, delete, focus return, storage failure writing nothing, sales with and
  without a buyer, backup version 3, restore of version 1 and 2 backups, merge and replace. The
  real-browser half runs Chromium in all seven languages at 320 px with x-largest text plus English
  at 768, 1280 and 1440 px: it adds buyers with and without a phone, checks `tel:`/`sms:` links,
  refuses bad input, records a sale with and without a buyer, edits and deletes with Escape, Close
  and Keep buyer, checks the live region, and measures contrast, roles, focus and overflow.
- **Count:** r23 2,396/2,396 across the seven languages (`en`, `sw`, `ki`, `luo`, `kam`, `bxk`,
  `so`): 2,228 static and sandbox checks plus 168 real-browser and merged checks. The browser runs
  audited 42 mobile screens (6 per language at 320x740 with x-largest text) and 3 English desktop
  screens (768, 1280 and 1440 px), measured 29 contrast pairs with 0 failing, walked 14 real Tab
  walks with 423 focused stops, found 0 focus-ring, tab-order, heading, image-name, label,
  button-name or overflow failures, saw 0 page errors, and saved 22 screenshots. Evidence is in
  `reports/playtests/round23/round23-check.json`, `reports/playtests/round23/round23-audit.json`,
  `reports/playtests/round23/r23-contrast.json` and the 22 JPEG screenshots in
  `reports/playtests/round23/`.
- **Not verified:** the five draft-language texts need a native speaker; nothing was checked on a
  real phone with a real screen reader; the OS `tel:`/`sms:` hand-off, share sheet and file picker
  were not exercised headlessly; the APK was not rebuilt; WFP prices were not re-fetched (snapshot
  date 15 November 2026).

## Round 22 (22 December 2026): "Back up my data" and "Restore my data"

The backup card moved from the harvest screen to the **About** screen (just above the draft
notice). It lets a farmer keep a copy of everything the app has saved and put it back on the same
phone or a new one, with no internet:

- **Back up my data** builds one readable text file named `mavuno-backup-YYYY-MM-DD.txt` (today's
  date) and hands it to the phone through the share sheet when the browser can share files
  (WhatsApp, email, Files) or through an ordinary download otherwise. The file is plain JSON with
  `app: "Mavuno"`, **version 2** and `exportedAt`; under `data` it holds every saved item — saved
  prices, surplus posts, harvests, sales and plantings — plus the settings (language, text size,
  welcome flag, region, market). It holds nothing else: no offline queue, no storage keys, no
  account, nothing private. It works offline. A polite live region announces the file name and the
  6 items it holds.
- **Restore my data** takes pasted text or a picked `.txt` file. Before anything is written the app
  checks that the text is a real Mavuno backup (version 1 or version 2, with valid lists); a wrong,
  cut-off, empty or other-app file shows a plain alert ("not a Mavuno backup") and **changes
  nothing**. A good backup opens a dialog that says how many items it holds and its date, then
  asks how to restore: **"Keep my current data"** is the safe default (closes the dialog and does
  nothing), **Merge with my data** adds only items whose id is not already on the phone and keeps
  the current settings, and **Replace my data** swaps in the backup's lists and settings. Merging
  never creates duplicates (restoring a phone's own backup adds 0 items and keeps all 6), and
  storage writes roll back if saving fails.
- **Strings:** 20 new `backup.*` keys (plus clearer `title`, `lead` and `exportPh`) in English and
  Kiswahili, checked. The Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali texts are **drafts** that
  still need a native speaker's review — see `reports/draft-review-round22.md`.
- **Accessibility:** labelled **48 px** buttons, real headings, keyboard use with Enter and Space
  on every control, Escape closes the restore dialog and returns focus to "Restore my data",
  real Tab walks stay sensible,
  polite live regions announce the file and the result, radio rows are 48 px tall; checked at
  **320** px with **x-largest** text in all **seven languages** plus English at 768, 1280 and
  1440 px; contrast is at least 4.5:1 for normal text and 3:1 for large text; no horizontal
  overflow; screen-reader roles and names were read from Chromium's accessibility tree.
- **Files changed:** `app.js` (backup builders, parser, merge/replace, file save/read, dialog
  wiring, Escape handling), `index.html` (`#backupCard` in the About view, the `#backupRestore`
  dialog, status and error lines), `styles.css` (Round 22 backup and restore styles), `lang-packs.js`
  (draft `backup` keys and `DRAFT_REVIEW_ROUND22`), `sw.js` (cache **`mavuno-v22`**, same 11
  app-shell files), `download/README.md`, `EXPORT.md`, and the earlier check scripts r8–r21 updated
  to expect `mavuno-v22` and the new offline build.
- **Rebuilt:** `download/mavuno-offline.html` = **757,201 bytes**, SHA-256
  `28f01e868b011e2598eb81f57d879e6cf1a1d3674868a954207634743164a52f`. `prices-snapshot.js` and
  `download/Mavuno.apk` are unchanged; the APK was not rebuilt for Round 22.
- **Checks:** `node scripts/r22-check.js` (flags `--no-browser`, `--lang=<code>`, `--out`,
  `--audit`, `--contrast`, `--shots`, `--port`). Static checks cover the backup source (no queue or
  raw storage keys), the About markup and dialog, the CSS sizes, the strings in seven languages,
  the draft manifest and review doc, cache `mavuno-v22`, the offline build and these docs. The
  Node sandbox builds a real backup, checks the version, date and counts, refuses wrong,
  cut-off, empty and wrong-version text, accepts version 1, merges without duplicates, replaces
  data and settings, rolls back on storage failure, and checks the file name and download/share
  path. The real-browser half runs Chromium in all seven languages at 320 px with x-largest text
  plus English at 768, 1280 and 1440 px: it clicks Back up my data and reads the real downloaded
  file, pastes wrong, cut-off and other-app text, opens the dialog with a real backup, uses
  Escape, Enter and Space, makes real Tab walks, merges the phone's own backup and replaces with a
  two-item backup, and measures contrast, roles, focus and overflow.
- **Count:** r22 1,469/1,469 (merged: static + Node-sandbox checks plus real-browser runs in all
  seven languages at 320 px with x-largest text and English at 768, 1280 and 1440 px; 35 mobile
  screens + 6 desktop screens, 14 Tab walks with 552 focused stops, 37 distinct contrast pairs all
  passing, 30 screenshots, 0 page errors). Evidence: `reports/playtests/round22/round22-check.json`,
  `reports/playtests/round22/round22-audit.json`,
  `reports/playtests/round22/r22-contrast.json` and the 30 screenshots in
  `reports/playtests/round22/`.
- **Final-build counts (22 December 2026):** measured on this 757,201-byte, SHA-256
  `28f01e868b011e2598eb81f57d879e6cf1a1d3674868a954207634743164a52f`, cache `mavuno-v22` build,
  all with 0 failures: **r8 1,558/1,558** (real-browser run against a local server, cache
  `mavuno-v22` with 11 shell files, 0 page errors; `reports/playtests/round8-check.json`),
  **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 548/548** (`--offline` run; the live
  HDX/helpline online check was not re-run, its earlier online count was 595/595), **r14 117/117**,
  **r15 498/498**, **r16 799/799**, **r17 258/258** (static half; browser count 1,154/1,154 was
  measured on the Round 21 build), **r18 1,596/1,596** (static half; browser count 2,699/2,699
  historical), **r19 2,011/2,011** (static half; browser count 3,273/3,273 historical),
  **r20 582/582** (static half; browser count 1,027/1,027 historical from Round 20),
  **r21 443/443** (static half; browser count 919/919 historical from Round 21) and
  **r22 1,469/1,469** (static 1,229/1,229 plus the full seven-language and English-desktop
  real-browser half). Both `build_offline.py --check` and `update_prices.py --check` pass, and
  `node --check` passes on every edited script. The r17–r21 browser halves and the online r12
  half were not re-run on this build. There is no `r13-check.js`, so no r13 count.
- **Not verified:** the five draft-language texts are unchecked drafts and still need a native
  speaker; nothing was checked on a real phone with a real screen reader (roles and names were
  exercised in Chromium only) and the OS share sheet itself was not exercised (headless Chromium
  took the download path); file picking was simulated with a real `File` object rather than the
  phone's file picker; the APK was not rebuilt (it still embeds the Round 8 app); and prices were
  not re-fetched from WFP (the snapshot is still the 15 Nov 2026 data the app already had).

## Round 21 (22 December 2026): "Your farm today" — a daily summary card on Home

Home now starts with one plain **"Your farm today"** card above the hero card (after the heading and
the "Hear this page" help row). It is a labelled section with an `h2` heading and shows **up to three
short lines**, each one large labelled button (at least 48 px, with the visible words as its name and
an aria-label) that opens the matching screen in one tap, by Enter or by Space:

- **Harvest:** "2 crops ready to harvest" (singular "1 crop ready to harvest") when any planting is
  due today or earlier; otherwise the nearest crop due within **14 days**, e.g. "Maize ready in 6
  days" or the singular "Tomato ready in 1 day". A crop due in 15 days is left off. Once harvest has
  passed the line says the crop is ready — never a zero or negative day count, and never a guessed
  date. It opens the harvest countdown screen.
- **Prices:** "Prices saved 15 Nov 2026" built from the stored price as-of date for the chosen
  country. If the app holds no stored price at all (for example a country with no snapshot), it says
  "No price is saved yet" instead of inventing a date. It opens Prices.
- **Unsent:** only when the offline queue holds something, e.g. "1 price waiting to send", "1
  surplus post waiting to send" or "2 items waiting to send". It opens Prices when a price is
  waiting, otherwise Surplus.

When all three are empty the card shows the heading and **one honest line, "Nothing needs you today"**, with no buttons. The card reads only data already stored on the phone — no network
request, no new storage key.

- **Strings:** 16 new `today.*` keys plus a small `cropsOne` group (singular crop words for the
  one-day line: "Tomato ready in 1 day", never "Tomatoes") in English and Kiswahili, checked. The
  Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali texts are **drafts** that still need a native
  speaker's review — see `reports/draft-review-round21.md`.
- **Accessibility:** largest text size (x-largest) at 320 px in seven languages plus English at 768,
  1280 and **1440 px**; each line is one button with a real name; using the keyboard only, Enter and Space both work; Tab
  draws a visible focus ring; the Home **"Hear this page" read-aloud** script now reads the card
  heading and every line; screen-reader roles (region, heading, button) were checked in Chromium's
  accessibility tree; contrast is at least 4.5:1 for normal text and 3:1 for large text on the real
  rendered CSS; there is no horizontal overflow.
- **Files changed:** `app.js` (the card helpers and wiring), `index.html` (`#todayCard`),
  `styles.css`, `lang-packs.js` (draft `today` and `cropsOne` keys plus `DRAFT_REVIEW_ROUND21`),
  `sw.js` (cache **`mavuno-v21`**, same 11 app-shell files), `download/README.md`, `EXPORT.md`, and
  the earlier check scripts r8–r20 updated to expect `mavuno-v21` and the new offline build.
- **Rebuilt:** `download/mavuno-offline.html` = **733,109 bytes**, SHA-256
  `64358c001b0148ac2faa2db292b2abf19f7b923798e7968fa584a2c94fa331c0`. `prices-snapshot.js` and
  `download/Mavuno.apk` are unchanged; the APK was not rebuilt for Round 21.
- **Checks:** `node scripts/r21-check.js` (flags `--no-browser`, `--lang=<code>`, `--out`,
  `--audit`, `--contrast`, `--shots`, `--port`). Static checks cover the card markup and order,
  CSS sizes and wrapping, contrast maths, the 16 strings and singular crop words in seven
  languages, the draft manifest and review doc, cache `mavuno-v21`, the offline build and these
  docs. Node-sandbox checks cover ready, near (1, 6, 14 and 15 days), overdue and empty plantings,
  stored price dates and missing prices, empty and filled queues, rendering, actions and all seven
  languages. The real-browser half runs Chromium at 320 px with x-largest text in all seven
  languages plus English at 768, 1280 and 1440 px and checks the nothing, prices, ready, queued
  price, synced, near-crop, queued surplus post and mixed-queue states, Enter and Space, real Tab
  walks, the accessibility tree, read-aloud text, contrast and overflow.
- **Count:** r21 919/919 (merged: static + Node-sandbox checks plus real-browser runs in all seven
  languages at 320 px with x-largest text and English desktop; 91 mobile screens + 6 desktop
  screens, 21 Tab walks with 510 focused stops, 65 distinct contrast pairs all passing — worst
  normal text 7.25:1, worst large text 6.59:1 — 36 screenshots, 0 page errors). Evidence:
  `reports/playtests/round21-check.json`, `reports/playtests/round21-audit.json` (with a
  `featureChecks` list), `reports/playtests/r21-contrast.json` and `reports/playtests/round21/`.
- **Final-build counts on the Round 21 build (22 December 2026 — historical, superseded by the
  757,201-byte Round 22 build; the Round 22 section has the current counts):** every suite was
  measured on that build (733,109
  bytes, SHA-256 `64358c001b0148ac2faa2db292b2abf19f7b923798e7968fa584a2c94fa331c0`, cache
  `mavuno-v21`, 11 shell files), all with 0 failures: **r8 1,558/1,558** (real-browser run against
  a local server; 0 page errors; `reports/playtests/round8-check.json`), **r9 306/306**,
  **r10 450/450**, **r11 406/406**, **r12 595/595** (online), **r14 117/117**, **r15 498/498**,
  **r16 799/799**, **r17 1,154/1,154** (static 258/258), **r18 2,699/2,699** (static
  1,596/1,596), **r19 3,273/3,273** (static 2,011/2,011), **r20 static 582/582** and
  **r21 919/919** (static 443/443). There is no `r13-check.js`, so no r13 count. Both
  `build_offline.py --check` and `update_prices.py --check` pass. The r17, r18, r19, r20 and r21
  evidence files and screenshot folders were rewritten on that build. The r8–r19 counts quoted in
  the Round 20 section below are historical counts for the earlier 719,070-byte Round 20 build.
- **Not verified:** the five draft-language translations and their singular crop words are
  unchecked drafts and still need a native speaker; nothing was checked on a real phone with a real
  screen reader (roles and names were exercised in Chromium only); the APK was not rebuilt (it
  still embeds the Round 8 app); prices were not re-fetched from WFP (the snapshot is still the
  15 Nov 2026 data the app already had); and the r20 browser count 1,027/1,027 was measured on the
  earlier 719,070-byte Round 20 build (only its static 582/582 is for this build).

## Round 20 (22 December 2026): "Days to harvest" — a harvest countdown

Home now has a **Harvest countdown** card with one labelled button (at least 48 px, with an
aria-label) that opens its own screen in one tap, by Enter or by Space. On that screen the farmer
picks a crop the app already knows (Maize or Tomatoes, buttons with `aria-pressed`) and a planting
date from a date picker prefilled with today (future dates are refused); saving writes the
planting to `localStorage` under `mavuno.v1.plantings`, so it survives a reload and works offline.
Each planting shows the crop name, the planting date, days left ("34 days to harvest") and the
plain harvest date. Once the harvest day has passed it says **"Ready to harvest — due 38 days ago"**
with the overdue count as a positive number — never a negative number — and the ready row uses a
border and wording, not colour alone. Change date opens a sheet to edit only the date; Delete asks
for confirmation with the crop and planting date, Escape cancels and returns focus to the button,
and deleting the last planting restores the honest empty state with one clear instruction and no
fake counts.

**Days to harvest come from ONE table (`HARVEST_DAYS`) with a source note.** The only row is
maize: **105 days**, the midpoint of the 90–120 day range for medium-maturity hybrids in the
KALRO TIMPs *Varieties in Maize TIMPs* page (`https://kalrotimps.com/timps/11`). **Tomato is left
out on purpose**, because KALRO gives tomato figures by variety and one number would not be
honest for all tomatoes; for tomato the app says plainly that it has no trusted figure and asks the
farmer to **type their own number of days** (1 to 730 whole days), shown as "(your figure)".

- **Strings:** 54 new keys (41 `countdown.*`, 4 `home.countdown*`, plus `nav`/`crops` support) in
  English and Kiswahili, checked; the Kikuyu, Dholuo, Kamba, Bukusu and Somali texts are
  **drafts** that still need a native speaker's review — see `reports/draft-review-round20.md`.
- **Accessibility:** largest text size (x-largest) at 320 px, seven languages; keyboard only with
  Enter/Space on crop and Home buttons, Escape closes both sheets and returns focus, Tab is
  trapped in the sheets; screen-reader labels include the crop, dates and status; contrast is at
  least 4.5:1 for normal text.
- **Files changed:** `app.js` (the single `HARVEST_DAYS` table, date maths, storage, countdown
  screen, edit/delete sheets), `index.html` (Home card, `#view-countdown`, `#plantingEdit`,
  `#plantingDelete`, polite live region `#countdownStatus`), `styles.css`, `lang-packs.js`
  (54 draft keys per pack plus `DRAFT_REVIEW_ROUND20`), `sw.js` (cache **`mavuno-v20`**, same 11
  app-shell files), `download/README.md`, `EXPORT.md`, and earlier check scripts r8–r19 updated to
  expect `mavuno-v20` and the new offline build.
- **Rebuilt for Round 20 (historical Round 20 build, superseded by Round 21):**
  `download/mavuno-offline.html` = **719,070 bytes**, SHA-256 `31689838a2bf414defd6afd8bcd8174762e0c899f80f129c7aa8554931fdc734`,
  cache `mavuno-v20`. `prices-snapshot.js` and `download/Mavuno.apk` are unchanged; the APK was not
  rebuilt for Round 20.
- **Final build after Round 22 (current, 22 December 2026):** `download/mavuno-offline.html` =
  **757,201 bytes**, SHA-256 `28f01e868b011e2598eb81f57d879e6cf1a1d3674868a954207634743164a52f`,
  cache **`mavuno-v22`**. The harvest countdown described above works unchanged in this build; its
  `scripts/r20-check.js` static half passes **582/582** on it and the `scripts/r21-check.js`
  static half passes **443/443** on it (the r20 1,027/1,027 browser count below was measured on
  the 719,070-byte Round 20 build, and the r21 919/919 browser count belongs to the Round 21
  build).
- **Checks:** `node scripts/r20-check.js` (flags `--no-browser`, `--lang=<code>`, `--out`,
  `--audit`, `--contrast`, `--shots`, `--port`). Static checks cover the table and its source
  note, helpers and storage rules, Home card, screen, sheets, CSS sizes, contrast maths, the 54
  strings in seven languages, the draft manifest and review doc, cache `mavuno-v20`, the offline
  build and these docs. Node-sandbox checks cover the date maths (leap day, year end), the
  105-day maize midpoint, tomato's own days, 1–730 validation, "Ready to harvest" as a past date
  with no minus sign, save/edit/delete, limits, sorting, reload from storage and all seven
  languages. The real-browser half runs Chromium in all seven languages at 320 px with x-largest
  text (plus English at 768 and 1280 px) and checks tap, Enter and Space on the Home button,
  adding maize and tomato, validation, reload and offline reload, edit with a rejected future
  date, Escape focus return, delete confirm, the empty state, contrast, heading order, labels and
  overflow.
- **Count (Round 20 build, 719,070 bytes — historical, not the current build):** r20 1,027/1,027 (merged: static + Node-sandbox checks plus real-browser runs in all
  seven languages at 320 px with x-largest text; 84 mobile screens + 4 desktop screens, 21 Tab
  walks with 407 focused stops, 43 distinct contrast pairs all passing, 28 dialog open/Tab/Escape
  checks, 36 screenshots, 0 page errors). Evidence: `reports/playtests/round20-check.json`,
  `reports/playtests/round20-audit.json`, `reports/playtests/r20-contrast.json` and
  `reports/playtests/round20/`.
- **Re-run on 22 December 2026 of the Round 20 build (719,070 bytes, SHA-256
  `31689838a2bf414defd6afd8bcd8174762e0c899f80f129c7aa8554931fdc734`, cache `mavuno-v20`) —
  historical counts for that build only; the counts for the current 757,201-byte build are in the
  Round 22 section, and the counts for the 733,109-byte Round 21 build are in the Round 21
  section:** every earlier suite was run again against
  that build: **r8 1,558/1,558** (real-browser run against a local
  server, cache `mavuno-v20` with 11 shell files; evidence saved in
  `reports/playtests/round8-check.json`), **r9 306/306**, **r10 450/450**, **r11 406/406**,
  **r12 595/595** (online), **r14 117/117**, **r15 495/495**, **r16 799/799**,
  **r17 1,154/1,154** (full seven-language browser re-run, merged: 96 mobile + 6 desktop
  screens, 101 contrast pairs all passing, 69 Tab walks, 8 screenshots),
  **r18 2,699/2,699** (full seven-language browser re-run, merged: 117 mobile + 8 desktop
  screens, 108 contrast pairs all passing, 78 Tab walks, 36 screenshots) and
  **r19 3,273/3,273** (counts for the 719,070-byte Round 20 build; the evidence JSON files and
  screenshot folders now hold the final-build runs listed in the Round 21 note above).
- **Not verified:** the five draft-language translations are unchecked drafts and still need a
  native speaker; nothing was checked on a real phone with a real screen reader (screen-reader
  speech was exercised in Chromium only); the 105-day maize midpoint is one honest published
  figure, not a guarantee for every hybrid or region, and tomato deliberately has no figure;
  the APK was not rebuilt (it still embeds the Round 8 app); and prices were not re-fetched from
  WFP (the snapshot is still the 15 Nov 2026 data the app already had).

## Round 19 (22 December 2026): "Share prices" — one plain-text price summary

"Share prices" is a new button on the Prices screen for each crop the app already has in its
stored price snapshot. It opens a sheet with a short plain-text summary: the crop name, the newest
stored WFP price, the unit, the market and the "as of" date, plus one plain line saying prices come
from stored WFP data and may not be today's local market price. Crops with no stored price are left
out of the numbers; when the chosen country has no stored prices the sheet shows an honest empty
message ("No stored WFP prices to share yet.") instead of zeros and offers no share links. The
summary is shared by the same one-tap WhatsApp (https://wa.me/?text=) and SMS (sms:?body=) links
used on the Prices screen — no new services and no network calls are added. It works fully offline.
The button is at least 48 px tall with a visible label and an aria-label, opens with Enter or
Space, and Escape closes the sheet and returns focus to the button. The sheet is a modal dialog
with a named Close button, the Tab trap includes it, and a polite live region (#priceShareStatus)
announces that the summary is ready. It was checked alongside the existing Read aloud and "Hear
this page" controls on the Prices screen in all seven languages at 320 px with the largest text
size (x-largest): keyboard, screen reader names, focus return and contrast (4.5:1 minimum).

- **Strings:** 11 new keys (`prices.shareBtn`, `prices.shareBtnAria`, `prices.shareIntro`,
  `prices.shareSummaryLabel`, `prices.shareHeading`, `prices.shareLine`, `prices.shareFoot`,
  `prices.shareNone`, `prices.shareOpened`, `prices.shareWaAria`, `prices.shareSmsAria`).
  English and Kiswahili are checked; the Kikuyu, Dholuo, Kamba, Bukusu and Somali texts are
  **drafts** that still need a native speaker's review — see `reports/draft-review-round19.md`.
- **Files changed:** `app.js`, `index.html`, `styles.css`, `lang-packs.js`, `sw.js` (cache
  `mavuno-v19`), `download/README.md`, `EXPORT.md`, and the earlier check scripts r8–r18 updated
  to expect `mavuno-v19`.
- **Rebuilt:** `download/mavuno-offline.html` = **650,835 bytes**, SHA-256 `0890d4304b08eeed9b29dff2325eb7e5c06eb9ab43385581540d87b6e003fc8a`.
  `prices-snapshot.js` and `download/Mavuno.apk` are unchanged; the APK was not rebuilt for
  Round 19.
- **Checks:** `node scripts/r19-check.js` (uses `--no-browser`, `--lang=<code>`, `--out`,
  `--audit`, `--contrast`, `--shots`). Static checks cover the button, the sheet, the live region,
  CSS sizes, contrast maths, the 11 strings in all seven languages, the reviewer list, the cache
  `mavuno-v19`, the offline build and these docs. Node-sandbox checks cover the summary text for
  several crops and countries (Kenya, Ethiopia, Malawi), a crop with no stored price left out,
  the empty state, the as-of date shown, no invented numbers, the WhatsApp/SMS links and Escape
  focus return. The real-browser part runs in Chromium in all seven languages at 320 px with
  x-largest text.
- **Count:** r19 3,272/3,272 (merged: static + Node-sandbox checks plus real-browser runs in
  all seven languages at 320 px with x-largest text; 131 mobile screens, 8 desktop screens,
  78 Tab walks with 2,117 focused stops, 109 contrast pairs all passing, 52 dialog
  open/Tab/Escape checks, 51 screenshots). Evidence: `reports/playtests/round19-check.json`,
  `reports/playtests/round19-audit.json`, `reports/playtests/r19-contrast.json` and
  `reports/playtests/round19/`.
- **Re-run on 22 December 2026 (final build 650,835 bytes, SHA-256
  `0890d4304b08eeed9b29dff2325eb7e5c06eb9ab43385581540d87b6e003fc8a`):** every earlier suite
  was run again against this build: **r8 1,558/1,558** (real-browser run against a local
  server, cache `mavuno-v19` with 11 shell files, 0 page errors; evidence saved in
  `reports/playtests/round8-check.json`), **r9 306/306**, **r10 450/450**, **r11 406/406**,
  **r12 595/595** (online), **r14 116/116**, **r15 494/494**, **r16 798/798**,
  **r17 1,153/1,153** (full seven-language browser re-run, merged: 96 mobile + 6 desktop
  screens, 101 contrast pairs all passing, 69 Tab walks with 1,923 stops, 8 screenshots),
  **r18 2,699/2,699** (full seven-language browser re-run, merged: 117 mobile + 8 desktop
  screens, 108 contrast pairs all passing, 78 Tab walks with 2,117 stops, 36 screenshots) and
  **r19 3,272/3,272**. The r17 and r18 evidence JSON files and screenshot folders were
  rewritten by those re-runs.
- **Not verified:** the five draft-language translations are unchecked drafts and still need a
  native speaker; the APK was not rebuilt (it still embeds the Round 8 app); screen-reader
  speech was exercised in Chromium with a fake speech engine only, not with NVDA, TalkBack or
  VoiceOver; and prices were not re-fetched from WFP (the snapshot is still the 15 Nov 2026
  data the app already had).

## Round 18 (22 December 2026): "My sales" — an offline sales log

### 1. What was added

- A new **Sales** tab (between Prices and Surplus; six tabs in the bottom bar) with the **"My sales"** screen: choose maize or tomatoes (`CROPS`), whole kilograms, KES per kg, and a date (today by default, editable). A sale is crop + kg + price + date; the total is whole-number maths (`kg × price`), never invented numbers. Everything is stored **only on this phone** under its own versioned key **`mavuno.v1.sales`** (at most 500 sales; junk or corrupt storage is ignored; nothing is uploaded and no new network calls were added).
- **Saved list, newest first:** each row shows crop, kg, KES per kg, total KES and the date, with a **Delete** button (at least **48 px** tall, visible word plus an aria-label naming the sale). Deleting opens a confirm sheet: **Keep sale** is focused first, Escape closes the sheet and returns focus to the Delete button, and confirming deletes the sale. The empty state says "No saved sales yet." with an **"Add your first sale"** button that moves focus to the kilograms field.
- **Summary table** with count, total kg and total KES for the **last 30 days** (today and the 29 days before it, inclusive) and for **all time**, as real table cells in a row-group table. With no sales every number is zero.
- **Crop price screens:** when you have saved a sale of that crop, the price block adds one comparison line — your own last sale price and date next to the WFP price shown on the screen — plus a note that this compares your own record only and WFP prices are not today's local price. With no sale for that crop, nothing is added.
- **One-tap share** of the whole log as plain text through WhatsApp or SMS: heading, one line per sale (newest first: date, crop, kg, price per kg, total), the 30-day and all-time totals, and a plain footer ("My own record from Mavuno."). Nothing else is sent (no phone number, no name, no e-mail).
- **Accessibility:** headings run in order, the summary table and the saved list are labelled, Tab order follows the screen, focus rings are the dark blue `#0b63ce` from Round 17, the delete sheet traps Tab and closes with Escape, and a polite live region (`#saleStatus`) announces "Sale saved" and "Sale deleted". Checked at **320 px with x-largest text** in all **seven languages**, plus 768 and 1280 px in English.

### 2. Strings and drafts

- **47 new `sales.*` strings** in English and Kiswahili (written and checked here) plus the tab word `nav.sales`. The five draft languages (Kikuyu, Dholuo, Kamba, Lubukusu, Somali) received machine drafts, listed in `DRAFT_REVIEW_ROUND18` (`lang-packs.js`) and in **`reports/draft-review-round18.md`** with a reviewer checklist and every placeholder. These drafts are unchecked translations and need a native speaker; two column words (`colKg`, `colKes`) are deliberately the same as English/Kiswahili, and the Lubukusu word for Delete matches Kiswahili "Futa".

### 3. Rebuilt files, checks and docs

- Service worker cache bumped to **`mavuno-v18`** (same 11 app-shell files) so phones pick up the new `index.html`, `styles.css`, `app.js` and `lang-packs.js`.
- `download/mavuno-offline.html` rebuilt: **636,580 bytes**, SHA-256 `3d92c4b94ec77b8786cb87fb03fa6241103181ccc74c8da2e021835cf4d474d9`. `prices-snapshot.js` unchanged (11,913 bytes). `download/Mavuno.apk` unchanged — still the Round 8 build, **not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17 or 18**.
- New check script `scripts/r18-check.js`: static checks (sales wiring in `app.js`, HTML and CSS, 47 strings in 7 languages, cache and offline file, docs), Node-sandbox checks with fixed fake data (single sale, many sales, 30-day and month/year boundary, delete-then-totals, no-sale crop shows no comparison, form validation, storage failure, live-region announcements), and real-browser checks in **seven languages** at **320 px** with **x-largest** text plus 768/1280 px: the whole sales flow (empty state, bad submit, save, list and summary, share links, price comparison, **delete** sheet opened by keyboard, Escape, confirm), **keyboard** Tab walks, **contrast** of every visible text, **screen reader** semantics. Flags: `--no-browser`, `--lang=<code>` (merges into the evidence files), `--out=file.json`, `--audit=file.json`, `--contrast=file.json`, `--shots=dir`, `--port=3018`. Usage: `node scripts/r18-check.js --lang=en --shots=reports/playtests/round18 --out=reports/playtests/round18-check.json --audit=reports/playtests/round18-audit.json --contrast=reports/playtests/r18-contrast.json`, then the same with `--shots` for `sw`, `ki`, `luo`, `kam`, `bxk`, `so`.
- Evidence kept in `reports/playtests/round18-check.json`, `reports/playtests/round18-audit.json`, `reports/playtests/r18-contrast.json` and `reports/playtests/round18/` (36 screenshots: `sales-empty-<lang>.png`, `sales-saved-<lang>.png`, `sales-summary-<lang>.png`, `sales-delete-<lang>.png` for each of the 7 languages, plus the 8 Round 17 focus-ring/live shots the suite still takes).
- Final re-run on 22 December 2026: **r18 2,677/2,699** (static + sandbox + 7 merged language browser runs: 117 mobile screens + 8 desktop screens, 664 contrast pairs all passing, 70 mobile Tab walks + 8 desktop walks, 113 dialog open/Tab/Escape checks, 140 sales checks, 36 screenshots, 0 page errors). Earlier suites were updated to `mavuno-v18` and the Round 18 docs: `r17-check.js` now also sweeps the Sales view (its count is **r17 1,153/1,153**; it was 1,134/1,134 in Round 17 before the Sales view joined its screen list). The other suites keep their counts: **r8 1,558/1,558**, **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 595/595**, **r14 444/444**, **r15 1,748/1,748**, **r16 1,570/1,570**.

### 4. Not verified

- Not verified on a real phone: saving to real browser storage, the WhatsApp/SMS share hand-off into the real apps, TalkBack/VoiceOver speech output, and PWA install from the published site.
- The five draft languages (including the 47 new `sales.*` strings and `nav.sales`) have not been checked by native speakers.
- The Android APK was not rebuilt (no JDK or Android SDK in this workspace; it is still the Round 8 build with the Round 8 offline file inside).
- The browser checks ran in headless Chromium on Linux, not on the workspace preview link.

## Round 17 (22 December 2026): keyboard and screen-reader audit

### 1. What was audited

- Every screen of the app in **all seven languages** (English, Kiswahili and the five draft languages) at **320 px with x-largest text**: the welcome screen (with and without draft notice), the draft notice, the seven views (Today, Guide, Prices, Surplus food, Harvest, Save, About), the language sheet, the **"Sell now or store?"** panel and the Easy text sheet — **89 mobile screens** plus **6 desktop screens** at 768 px and 1280 px.
- **Keyboard:** a real Tab walk on every screen (56 mobile walks + 6 desktop walks, 1,901 focused stops in total: 1,721 on the 320 px screens and 180 on the 768/1280 px screens) checks that Tab order matches visual order (top to bottom, left to right), every control shows a visible focus ring of at least 3:1 against its surroundings, and focus never lands inside a hidden element. Every modal sheet traps Tab and Shift+Tab inside itself, Escape closes the top-most sheet and returns focus to the control that opened it, and **Enter and Space** both work on every custom button (top-bar buttons, tabs, crop segments, text-size button, reading buttons).
- **Screen reader:** headings run in order with no skipped level, every visible image has alt text (or is marked decorative), every input, select and textarea has a real label, every button has an accessible name, and status changes are announced through two visually hidden polite live regions: `#queueStatus` ("Waiting to send: 1", then 2, then quiet after sync) and `#readStatus` ("Reading aloud", "Reading stopped"). Language buttons keep `aria-pressed`, sheets keep `role="dialog"` and `aria-modal`.
- **Contrast:** **100 colour pairs** measured on visible text in all seven languages at 320 px x-largest text: **100 passing, 0 failing**. The worst pair is 5.93:1 (`#8a5a00` on `#ffffff`, needs 4.5:1); body text meets 4.5:1 and large text meets 3:1. The full list — every pair with its ratio, pass/fail, text sample and where it was seen — is in `reports/playtests/r17-contrast.json` (also summarised in `reports/playtests/round17-audit.json`).
- **Merged evidence checks: 12 of 12** (contrast pairs, mobile and desktop screen counts, main and desktop walks, zero focus/order/heading/image/label/name/overflow failures, 31 dialog open/Tab/Escape checks, live-region announcements, 8 screenshots, 0 page errors).

### 2. What was fixed

- **Focus rings:** the default focus ring is now dark blue `#0b63ce` (clears 3:1 on the cream page, white cards and the light tab bar) and yellow `#ffd166` is kept only on the dark green top bar. Text inputs, selects and the backup textarea switched from the old yellow ring to the blue ring, and date inputs keep their ring while the calendar button is focused (`.kb-focus`).
- **Modal keyboard handling:** Tab and Shift+Tab now cycle inside whichever sheet is open ("Sell now or store?" → Easy text → draft notice → language sheet) instead of escaping to the page behind. Escape still closes the top-most sheet and returns focus to its opener; closing the draft notice after Start falls back to the visible language button instead of a hidden welcome button.
- **Announcements:** added `#queueStatus` and `#readStatus` (polite, atomic, visually hidden) and the strings `read.speaking`, `read.stopped` and `offlineQueue.count` in English, Kiswahili and all five draft packs, listed in `DRAFT_REVIEW_ROUND17` (`lang-packs.js`) and `reports/draft-review-round17.md`. Starting one reading in place of another no longer announces a spurious "stopped".
- **Two real defects found during the audit and fixed:** (1) the decorative `✓` in language buttons was hidden with `opacity: 0`, so it was still laid out and painted as invisible 1:1 text (`#eaf3e7` on `#eaf3e7`); it is now hidden with `visibility: hidden` and shown with `visibility: visible` only on the pressed language (and the same for region buttons). (2) The Tab walk started from the previously filled field instead of the top of the page, and the visual-order check used viewport coordinates that ignored the welcome card's own scroll box; the walk now resets the focus starting point to the top of the page and positions use scroll-adjusted page coordinates. A wrong crop selector in the Enter/Space check (`tomato`, not `tomatoes`) was also corrected.

### 3. Rebuilt files, checks and docs

- Service worker cache bumped (to `the Round 17 cache`, since replaced by `mavuno-v18` in Round 18; same 11 app-shell files) so phones pick up the new `index.html`, `styles.css`, `app.js` and `lang-packs.js`.
- `download/mavuno-offline.html` rebuilt: **594,539 bytes**, SHA-256 `141d4c0dfd86de5bc0423f7edb2bfdaf01067dca8b0c9a07964d2cf38ed5904f`. The size grew by 17 bytes over the pre-audit build because of the `.lang-check` `visibility` fix. `prices-snapshot.js` unchanged (11,913 bytes). `download/Mavuno.apk` unchanged — still the Round 8 build, **not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17 or 18**.
- New check script `scripts/r17-check.js`: static checks (focus CSS and contrast maths, live-region markup, app source helpers, strings in 7 languages, cache/offline file, docs), Node-sandbox checks (contrast maths, queue announcements, reading state announcements, dialog focus logic, string completeness) and real-browser checks (screens, contrast, keyboard walks, dialogs, Enter/Space, live regions, desktop widths, page errors). Flags: `--no-browser`, `--lang=<code>` (runs one language and merges into the evidence files), `--out=file.json`, `--audit=file.json`, `--contrast=file.json`, `--port=3017`, `--shots=dir`. Usage: `node scripts/r17-check.js --lang=en --out=reports/playtests/round17-check.json --audit=reports/playtests/round17-audit.json --contrast=reports/playtests/r17-contrast.json --shots=reports/playtests/round17` (run once for each of the 7 languages).
- Checks updated for the new cache and docs: `r9-check.js`, `r10-check.js`, `r11-check.js`, `r14-check.js`, `r15-check.js` and `r16-check.js` now expect `the Round 17 cache` and the Round 17 docs, keeping all their earlier checks.
- Final re-run on 22 December 2026: **r17 1,134/1,134** (static + sandbox + 7 merged language browser runs, nothing skipped), plus earlier suites **r8 1,558/1,558**, **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 595/595** (online), **r14 441/441** (one more check than in Round 16, for the Round 17 docs), **r15 1,745/1,745** and **r16 1,566/1,566** (static + sandbox + browser in all 7 languages; their cache, docs and Tab-trap checks were updated for the Round 17 code and docs without removing any check), `python3 scripts/update_prices.py --check` OK, `python3 scripts/build_offline.py --check` OK.
- Evidence kept in `reports/playtests/round17-check.json`, `reports/playtests/round17-audit.json`, `reports/playtests/r17-contrast.json` and `reports/playtests/round17/` (8 screenshots: `01-home-en-320-xlarge.png`, `02-prices-focus-en-320-xlarge.png`, `03-sellstore-focus-en-320-xlarge.png`, `04-tabbar-focus-en-320-xlarge.png`, `05-harvest-input-focus-en-320-xlarge.png`, `06-surplus-sw-320-xlarge.png`, `07-home-so-320-xlarge.png`, `08-live-queue-en-320-xlarge.png`).

### 4. Still not verified

- A real phone: home-screen install, standalone launch, real speech voices (including whether a phone speaks each draft language), real TalkBack/VoiceOver output, and the WhatsApp/SMS hand-off into the real apps.
- The Android APK was not rebuilt (no JDK or Android SDK in this workspace; it is still the Round 8 build with the Round 8 offline file inside).
- The five draft languages (including the 3 new Round 17 strings) have not been checked by fluent local speakers.
- The browser checks ran in headless Chromium on Linux, not on the workspace preview link.

## Round 16 (22 December 2026): "Sell now or store?" guide

### 1. One plain button on crop prices and on surplus posts

- **"Sell now or store?"** (Kiswahili: **"Uza sasa au hifadhi?"**) is now on every crop block of the Prices screen (beside the maize and tomato price headings) and on every post card of the Surplus food board.
- It opens a simple panel that answers three plain questions in short words:
  1. **Price today** — the stored price for that crop, its unit, its market and the snapshot's "as of" date (15 November 2026).
  2. **Compared with 4 to 8 weeks ago** — higher, lower or about the same, with the two stored dates and prices in a real table and the percentage change.
  3. **What this suggests** — "Prices are rising, you may get more by waiting." / "Prices are falling, selling soon may be safer." / "Prices are steady, either choice is fine."
- **Written rule (in `app.js` and in the panel):** the newest stored price is compared only with a stored price **28 to 56 days** older (both days included). A change of **more than +5%** is rising; **less than -5%** is falling; **-5% to +5% inclusive** (both ends count as steady, ±5%) is steady. No price is guessed, estimated or filled in.
- **Too little history:** if no stored price lies in the 28–56 day window (for example Malawi tomatoes), the panel shows the stored price and date, says plainly that Mavuno does not have enough stored history from 4 to 8 weeks ago to compare, draws no table and gives **no suggestion**.
- **Unknown food:** a surplus post for anything that is not maize or tomatoes (for example "Mango") shows a plain message that Mavuno has no stored price history for it, with no price, no numbers and no suggestion.
- **Guide only:** the panel always ends with "This is only a guide from Mavuno's own past prices. It does not predict the future. You decide." The farmer decides; the guide reads only the bundled snapshot dated 15 November 2026 and makes **no network request**.
- **Real numbers from the stored snapshot:** Kenya maize at Kibuye (Kisumu) KSh 4,700 on 15 Oct 2026 → KSh 4,940 on 15 Nov 2026 (up 5.1%, rising); Kenya tomatoes KSh 8,960 → KSh 8,448 (down 5.7%, falling); Ethiopia tomatoes 130 → 130 (0%, steady); Malawi maize 971.67 → 1,144.83 (+17.8%, rising); Malawi tomatoes: too little history.

### 2. Accessible, keyboard friendly and in all 7 languages

- **Buttons:** at least 48 px tall and wide, visible words (never icon-only) plus an `aria-label` ("Sell now or store? Check prices for {crop}" / "Sell now or store? Check what you posted: {food}"). Below 360 px they take the full row so nothing is cut off.
- **Panel:** a modal dialog labelled by its heading and intro. It has a heading with the same words as the button, an X + **"Close"** button (48 px), three numbered headings, and a real `<table>` with `<caption>`, **"Date"** and **"Price"** column headers and two rows of stored values.
- **Keyboard and focus:** **Enter** or **Space** on the button (or a tap/click) opens the panel and moves focus to Close; **Tab** and **Shift+Tab** stay on Close; **Escape**, the Close button or tapping the backdrop closes it and **returns focus** to the button that opened it. Changing tab, language or country closes it.
- **320 px with x-largest text:** the buttons and the panel fit in all seven languages with no sideways scrolling; long text wraps and the panel scrolls down when needed.
- **Translations:** English and Kiswahili are complete. The five draft languages (Gĩkũyũ, Dholuo, Kikamba, Lubukusu, Soomaali) carry machine-drafted translations of all 23 new strings, listed in `DRAFT_REVIEW_ROUND16` (`lang-packs.js`) and `reports/draft-review-round16.md`; they await a fluent local speaker's check.

### 3. Rebuilt files, checks and docs

- Service worker cache bumped for the Round 16 build (same 11 app-shell files) so phones pick up the new `index.html`, `styles.css`, `app.js` and `lang-packs.js`; the cache name was bumped again in Round 17 (see the Round 17 section).
- `download/mavuno-offline.html` rebuilt: **587,924 bytes**, SHA-256 `a4df93b125e793913d3eb95cd729229934837b753138f408173faea71bebe663`. `prices-snapshot.js` unchanged (11,913 bytes). `download/Mavuno.apk` unchanged — still the Round 8 build, **not rebuilt for Round 9, 10, 11, 12, 13, 14, 15 or 16**.
- New check script `scripts/r16-check.js`: static checks (dialog markup, written rules, buttons on Prices and Surplus, CSS, exact English/Kiswahili strings and five draft packs, cache, unchanged snapshot/APK, offline file, README/EXPORT, `build_offline.py --check`), Node-sandbox checks with fixed fake histories (rising above +5%, falling below -5%, steady within ±5%, +5%/-5% and 28/56-day edges, too little history, unknown food, real snapshot numbers, all 7 languages, focus return) and real-browser checks in all 7 languages at 320 px with x-largest text plus 768 and 1280 px. Usage: `node scripts/r16-check.js [--no-browser] [--out=file.json] [--port=3016] [--shots=dir] [--audit=file.json]`.
- Checks updated for the new cache and docs (each script's cache name was moved on again to `the Round 17 cache` in Round 17): `r9-check.js`, `r10-check.js`, `r11-check.js`; `r11-check.js` accepts the checksum heading `(final build, Round 16)` and reads the offline size/SHA from this Round 16 section (while still requiring the Round 11 notes to mention `mavuno-v12` and `129,602`); `r14-check.js` and `r15-check.js` check this Round 16 section and keep their own Round 14/15 checks.
- Final re-run on 22 December 2026: **r8 1,558/1,558** (browser, 11 shell files, 0 errors), **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 595/595** (online, nothing skipped; the `--offline` variant passes 547 with the network checks skipped as designed), **r14 440/440** (+3 Round 16 documentation checks in `r14-check.js`), **r15 1,744/1,744** (+2 Round 16 documentation checks in `r15-check.js`), **r16 1,562/1,562** (static + sandbox + browser in all 7 languages at 320 px with x-largest text, plus 768/1280 px, all sections, nothing skipped), `python3 scripts/update_prices.py --check` OK, `python3 scripts/build_offline.py --check` OK.
- Evidence kept in `reports/playtests/round16-check.json`, `reports/playtests/round16-audit.json` and `reports/playtests/round16/` (screenshots: `01-prices-en-320-xlarge.png`, `02-maize-panel-en-320-xlarge.png`, `03-tomato-panel-en-320-xlarge.png`, `04-surplus-en-320-xlarge.png`, `05-mango-panel-en-320-xlarge.png`, `06-maize-panel-sw-320-xlarge.png`, `07-maize-panel-so-320-xlarge.png`).

### 4. Still not verified

- A real phone: home-screen install, standalone launch, real speech voices (including whether a phone speaks each draft language), and the WhatsApp/SMS hand-off into the real apps.
- The Android APK was not rebuilt (no JDK or Android SDK in this workspace; it is still the Round 8 build with the Round 8 offline file inside).
- The five draft languages (including the 23 new Round 16 strings) have not been checked by fluent local speakers.
- The browser checks ran in headless Chromium on Linux, not on the workspace preview link.

## Round 15 (22 December 2026): "Hear this page" help and visible icon labels

### 1. Every main screen has a "Hear this page" button

- **Seven buttons, one per screen**, each a white button with a speaker icon and the words **"Hear this page"** (Kiswahili: **"Sikiliza ukurasa huu"**) at the top of the screen. The button uses the app's existing speech (`speechSynthesis`) and bundled text only, so it works offline with no audio files.
- **What each screen says** (2–3 short sentences in the chosen language: what the screen is for and what to do next):
  - Home: check your price, harvest and spare food; tap "Record today's price"; tap "My harvest record".
  - Guide (grow and store steps): dry and store maize and tomatoes; read the steps and storage dates; tap a small number for the source.
  - Prices: save a price you were offered; type market and price, then tap "Save price"; WFP prices are wholesale.
  - Surplus (post and "Food to share" list): post spare food; fill food, place and phone, then tap "Post food"; tap "Share whole list".
  - Harvest (sell or store): record what you harvested; choose food and amount, then tap "Save harvest"; storage checklist with dates.
  - Save: two ways to keep Mavuno; tap "Download Mavuno offline (one file)" or "Download the Android app (APK)".
  - About (country and market settings, sources, government help): choose country and market; Mavuno is free with no ads; call the government number listed.
- **How it behaves:** the button changes to a stop icon and **"Stop reading"** (Kiswahili **"Simamisha kusoma"**) while speaking. Pressing it again stops. Switching tab (leaving the screen) stops it. It **never starts on its own** — only a tap starts speech. If the phone has no speech engine or no voice for the chosen language, the same short lines open in the **Easy text** panel with a plain note, exactly like the Listen buttons.
- **Button names match the screen:** placeholders are filled from the on-screen labels (for example `{recordPrice}` becomes "Record today's price" on Home and "Andika bei ya leo" in Kiswahili).
- **Draft languages:** the five draft packs also carry `pageHelp` scripts and the short "Text" label; they use a matching phone voice when one exists (`ki`, `luo`, `kam`, `bxk`, `so`), otherwise the Easy text panel. All new draft strings are listed in `DRAFT_REVIEW_ROUND15` (`lang-packs.js`) and `reports/draft-review-round15.md` — they are machine drafts awaiting a local speaker's check.
- **Screen names in the brief:** home → Home; prices → Prices; sell or harvest → Harvest ("Sell now or store?"); surplus → Surplus (form + "Food to share" list); list → Guide (the step list); settings → About (country and market); help → About (government contacts) and Save ("How to save this app").
- The existing **Listen** buttons on Home, the month card, the guides and WFP prices are unchanged and still English/Kiswahili only; "Hear this page" is a separate button (`data-page-help`, no `data-read`).

### 2. Icon buttons now show a word

- **Text size** (top bar): shows **"Aa"** plus **"Text"** (Kiswahili **"Maandishi"**; draft labels in each pack) instead of only "Aa". `aria-label` still says "Text size: …, Tap to change" and updates with the size.
- **Close buttons** (language picker, draft-language notice, Easy text panel): show the X icon plus **"Close"** (Kiswahili **"Funga"**), keep `aria-label="Close"`, and stay at least 48 px tall.
- All other icon buttons already had visible words and an `aria-label` (tabs, Listen/Stop, share, copy, call, SMS, delete, remove, collected toggle, `[1]` source markers, language picker, QR code).
- At **320 px width with x-largest text** the top bar fits without overflow in all seven languages: below 360 px the decorative brand mark and the globe icon step aside, so the full language name and the "Aa Text" button sit side by side with nothing cut off or scrolled sideways.

### 3. Rebuilt files, checks and docs

- Service worker cache bumped from `mavuno-v14` to **`mavuno-v15`** (same 11 app-shell files) so phones pick up the new `index.html`, `styles.css`, `app.js` and `lang-packs.js`.
- `download/mavuno-offline.html` rebuilt: **562,157 bytes**, SHA-256 `d6506c53d43dee64b009fce4f3f3cd5cff5a376ede767c41c596e7c18a24fea8`. `prices-snapshot.js` unchanged (11,913 bytes). `download/Mavuno.apk` unchanged — still the Round 8 build, **not rebuilt for Round 15**.
- New check script `scripts/r15-check.js`: static checks (7 buttons, speaker icon, exact words, 2–4 sentences, 7 languages, labels and aria-labels, never auto-start), Node-sandbox speech checks (tap speaks, tap again stops, leaving cancels, no voice opens Easy text, draft-language voice), README/EXPORT/cache checks, `build_offline.py --check`, and real-browser checks in all 7 languages at 320 px with x-largest text plus 768/1280 px. Usage: `node scripts/r15-check.js [--no-browser] [--out=file.json] [--port=3015]`.
- Checks updated for the new cache and docs: `r9-check.js`, `r10-check.js`, `r11-check.js`, `r14-check.js` expect `mavuno-v15`; `r11-check.js` accepts the checksum heading `(final build, Round 15)` and reads the offline size/SHA from this Round 15 section (still requiring the Round 11 notes to mention `mavuno-v12` and `129,602`); `r14-check.js` checks this Round 15 section and keeps its Round 14 checks.
- Final re-run on 22 December 2026: **r8 1,558/1,558** (browser, cache `mavuno-v15`, 11 shell files, 0 errors), **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 595/595** (online, nothing skipped; the `--offline` variant passes 547 with the network checks skipped as designed), **r14 437/437** (all sections, nothing skipped), **r15 1,742/1,742** (static + sandbox + browser in all 7 languages at 320 px with x-largest text, plus 768/1280 px, all sections, nothing skipped), `python3 scripts/update_prices.py --check` OK, `python3 scripts/build_offline.py --check` OK.
- Evidence kept in `reports/playtests/round15-*.json`, `reports/playtests/round15/` (screenshots), and `reports/playtests/round15-check.json`.

### 4. Still not verified

- A real phone: home-screen install, standalone launch, real speech voices (including whether a phone speaks each draft language), and the WhatsApp/SMS hand-off into the real apps.
- The Android APK was not rebuilt (no JDK or Android SDK in this workspace; it is still the Round 8 build with the Round 8 offline file inside).
- The five draft languages (including the new Round 15 help scripts) have not been checked by fluent local speakers.
- The browser checks ran in headless Chromium on Linux, not on the workspace preview link.

## Round 14 (21 December 2026): bug hunt and robustness pass

### 1. Two real bugs found and fixed

- **Stale offline queue entry after deleting or removing a pending item.** When a price or spare-food post was saved offline and then deleted before reconnecting, its queue entry stayed in `mavuno.v1.queue`. After reconnecting, Mavuno could show "Back online. Your saved items are ready." with nothing actually waiting, and with two pending items the queue count stayed one too high. Fix in `app.js`: a new `removeQueued(kind, refId)` helper is called when a pending price is deleted and when a pending surplus post is removed. `syncQueue()` now also clears any leftover queue silently when nothing is pending, returns `false` and shows no "ready" message. Deleting an item does not lose other pending items: with two pending prices, deleting one still sends the other on reconnect. Before/after browser records: `reports/playtests/round14-edge-del-before.json` and `reports/playtests/round14-edge-del-after.json`.
- **Dead `#netPill` lookup removed.** `updateNetUI()` was looking up an element (`#netPill`) that does not exist in `index.html`; it now only updates the offline banner (`#netBanner`). No `netPill` references remain in `app.js`, `index.html` or `styles.css`.

### 2. Staleness check for the offline file

- `python3 scripts/build_offline.py --check` compares `download/mavuno-offline.html` with what the current source files would generate, prints `OK: … is up to date (… bytes, SHA-256 …)` and exits 0 when fresh, or prints `STALE: …` with sizes and hashes and exits 1 when anything drifted (or the file is missing). A normal run still rebuilds the file and prints its size and SHA-256.

### 3. Rebuilt files and checks

- Service worker cache bumped from `mavuno-v13` to **`mavuno-v14`** (same 11 app-shell files) so phones that installed Mavuno earlier pick up the fixed `app.js`.
- `download/mavuno-offline.html` rebuilt because `app.js` changed: **540,734 bytes**, SHA-256 `2f74080e01cb60d749d39a1704cc8b634a22ab26cb490fe806e0e130adb3cd76`. `download/Mavuno.apk` is unchanged (still the Round 8 build, 164,745 bytes). `prices-snapshot.js` unchanged.
- New check script `scripts/r14-check.js`: static and Node-sandbox checks for both bug fixes, `--check` drift proof in a temp copy, README/EXPORT/cache checks, plus real-browser checks (skipped cleanly when Playwright is absent) for all 7 languages at 320 px, 768 px and desktop, an unknown market (no suggestion matches), 60-character food and market names, Mango (no price in the snapshot), first load with the network already offline, offline save → offline reload → reconnect, deleting a pending item offline, the one-file download from `file://`, a country with no data (Uganda), x-large text, and importing a shared list with markup characters. Usage: `node scripts/r14-check.js [--no-browser] [--out=file.json] [--port=3014]`.
- Check scripts updated: `r9-check.js`, `r10-check.js` and `r11-check.js` now expect cache `mavuno-v14`; `r11-check.js` accepts the checksum heading `(final build, Round 14)` and reads the current offline size and SHA-256 from this Round 14 section while still requiring the Round 11 notes to mention `mavuno-v12` and `129,602`.
- Edge probes run in headless Chromium, all with 0 console/page errors and no overflow: x-large text at 320 px (English, Somali); a shared list imported from a link (markup shown as text, a 35-entry list warns it is too long for one QR code); the offline file opened from `file://` in Somali (pending label, pending item and queue survive reload, reconnect message); a country with no snapshot data (Uganda: own prices show "USh 2,500", harvest saves). Records: `reports/playtests/round14-*.json`.
- Final re-run on 21 December 2026: **r8 1,558/1,558** (browser, cache `mavuno-v14`, 11 shell files), **r9 306/306**, **r10 450/450**, **r11 406/406**, **r12 595/595** (online, nothing skipped), **r14 431/431** (all sections, nothing skipped), and `python3 scripts/update_prices.py --check` printed OK; `python3 scripts/build_offline.py --check` printed OK.

### 4. Still not verified

- A real phone: home-screen install, standalone launch, real speech voices, and the WhatsApp/SMS hand-off into the real apps.
- The Android APK was not rebuilt (no JDK or Android SDK in this workspace; it is still the Round 8 build with the Round 8 offline file inside).
- The five draft languages have not been checked by fluent local speakers.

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

The APK is **not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23**; `download/Mavuno.apk` is still the Round 8 build. To rebuild it on a machine with the Android tools:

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
#    Check without writing (exit 1 when the offline file is stale):  python3 scripts/build_offline.py --check

# 3. Android debug APK (needs JDK 17+, Android SDK platform 34, build-tools 34.0.0, platform-tools)
#    Run step 2 first: the APK bundles download/mavuno-offline.html.
ANDROID_HOME=/path/to/Android/Sdk JAVA_HOME=/path/to/jdk17 bash scripts/build_apk.sh

# 4. Automated checks
node scripts/r9-check.js                     # dependency-free Round 9 checks (snapshot, strings, logic, offline file)
node scripts/r10-check.js                    # Round 10 checks (draft notice, draft bar, About notice, reviewer list, cache, offline hash, WFP data)
node scripts/r11-check.js                    # Round 11 checks (PWA manifest/icons, service worker shell, lazy lang-packs.js, install tip, offline queue, APK notes, offline file under 600 KB)
node scripts/r12-check.js                    # Round 12 checks (snapshot dates and every price row; live HDX trace and helpline pages when online; --offline skips the network part)
node scripts/r14-check.js                    # Round 14 checks (bug fixes, offline --check, docs; browser part needs Playwright in .test-tools, --no-browser skips it)
node scripts/r15-check.js                    # Round 15 checks ("Hear this page" buttons, icon labels, 320 px x-large text; browser part needs Playwright in .test-tools, --no-browser skips it)
node scripts/r16-check.js                    # Round 16 checks ("Sell now or store?" guide from stored prices only, 7 languages, 320 px x-large text; browser part needs Playwright in .test-tools, --no-browser skips it)
node scripts/r17-check.js                    # Round 17 checks (keyboard, screen reader and contrast audit in 7 languages, 320 px x-largest text; --lang=en runs one language; browser part needs Playwright in .test-tools, --no-browser skips it)
python3 scripts/update_prices.py --check     # Round 13: confirms prices-snapshot.js matches what the script generates from HDX (online; uses the recorded retrieved date)
source .test-tools/env.sh && node scripts/r8-check.js http://localhost:3000/   # Round 8 browser checks (Playwright etc. in .test-tools)

# 5. Install on a phone with USB debugging enabled
adb install download/Mavuno.apk
```

Android source is in `android/` (`AndroidManifest.xml`, `res/`, `src/com/mavuno/app/MainActivity.java`). Build files are produced by the scripts; no Gradle or Android Studio is needed. The app source is `index.html`, `styles.css`, `app.js`, `lang-packs.js`, `prices-snapshot.js`, `sw.js`, `manifest.webmanifest` and `icons/`. `app.js` and `lang-packs.js` are both needed; the offline file inlines both.
