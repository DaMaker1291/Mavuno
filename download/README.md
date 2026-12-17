# Mavuno downloads — files for farmers

Both files are free and work with no internet. This folder is included in the web deployment at `/download/`, and the app's **Save this app** page links to both files. The live site is **https://mavuno-phi.vercel.app/**.

| File | Size | What it is | How to use it |
|---|---:|---|---|
| `mavuno-offline.html` | 300,432 bytes | One file with the whole app inside (HTML, CSS, JS, price snapshot and icons). No internet or server needed. | Send it to a phone (WhatsApp, Bluetooth, USB, SD card). Open it from the phone's **Files** app and choose Chrome or another browser. Works straight from the file. |
| `Mavuno.apk` | 119,689 bytes | Real Android app (debug-signed) that wraps the same one-file app in a WebView. Package `com.mavuno.app`, version 1.1 (versionCode 2), Android 5.0+ (API 21–34). **No permissions**, not even internet. | Copy it to an Android phone, tap it, and allow “Install unknown apps” for the app you used to open it. It installs as **Mavuno**. |

## Checksums (final build, Round 6)

```text
SHA-256  mavuno-offline.html  6ae25c4927970422e1f00293001855972e0e3266b1928e37c6a55a7296dde950
SHA-256  Mavuno.apk           240a865ed94ac48c1bd3a7f3c01da26510eda13671c2a1f0e556f9eb77529f60
```

The copy of `mavuno-offline.html` inside `Mavuno.apk` (`assets/mavuno-offline.html`) has the same SHA-256 as the file above. The APK is signed with the Android debug key (v1, v2 and v3 signature schemes verified).

## What changed in Round 6 (17 December 2026)

Round 6 is the trust and usefulness round: “make sure mavuno truly can help those who need it”.

### 1. Honest advice, checked against trusted sources

Every agronomy fact in the maize and tomato guide was checked against FAO, CIMMYT, KALRO, Kenya Ministry of Agriculture / SHEP PLUS and published post-harvest guides. The guide now has **7 maize steps and 6 tomato steps** in all 7 languages, and each card carries a short line: **“Where this advice comes from: KALRO, IITA/Aflasafe, CIMMYT and FAO”**, plus a **See sources** button and numbered `[n]` links on each step.

Corrections and clarifications made in Round 6:

- **Aflatoxin:** wet or damaged maize can grow moulds that make aflatoxin, and **aflatoxin cannot be seen or smelled**. Do not eat or sell mouldy grain. Hermetic bags do not make wet grain safe: dry to 13% moisture or less first.
- **Hermetic bags:** PICS bags are named as one type of hermetic bag (KALRO). The CIMMYT 2018 Kiboko trial (2017–2018, with KALRO and Purdue) showed hermetic bags prevented grain loss for up to one year. No aflatoxin percentage claim is made.
- **Rats:** store grain on wooden pallets, raise granaries about 1 m, use metal rat guards and keep a cat (KALRO TIMP; FAO “Farm structures. Chapter 9: Grain storage”).
- **Tomatoes:** the FAO source is now correctly cited as FAO 2002 (G. Paltrinieri, Grenada training manual). Ripe fruit keeps 4 to 7 days at 13–15°C; green tomatoes keep up to 2 weeks at 18–20°C but less in tropical heat.
- **Harvest losses:** the field-loss figure comes from a Research Square preprint (25 March 2026, not peer reviewed): 80.8% of surveyed farmers dried maize for more than 6 days, and 39.5% sold in the field. The app labels it as a 2026 survey and a preprint.
- **Drying and crates:** FAO 2018 and KALRO are cited for rigid plastic crates being better than sacks or red mesh bags; the crate size note distinguishes a 20–25 kg field crate from city-market boxes/trays of 10 kg or less.

**No made-up figures, contacts or phone numbers** are used. Mavuno has no phone number or office of its own.

**Where Mavuno cannot know something**, it says so plainly on the screen and tells the farmer what to do:

- **Today's local price:** Mavuno does not know it and has no live price feed. Ask traders, then record the price you were offered or paid.
- **This week's weather:** Mavuno does not know it. Check the sky, listen to the radio forecast or ask your extension officer. Dry and harvest only when rain is not expected.
- **Aflatoxin and pests/diseases:** these cannot be checked by the app. Ask your extension officer.

The **About** screen lists these four limits and all **10 sources** with links.

### 2. Honest market prices and a personal price history

- **WFP reference prices (not local)** are shown in a separate card at the top of the Price board. They are wholesale market prices from the World Food Programme (WFP) market monitoring data for Kenya, downloaded from the Humanitarian Data Exchange (HDX) and bundled into the app at build time so they work offline.
  - Source: https://data.humdata.org/dataset/wfp-food-prices-for-kenya (WFP via HDX), licence **CC BY-IGO**.
  - Snapshot **data date: 15 November 2026**; retrieved 17 December 2026. 6 rows: white dry maize (wholesale, per 90 kg bag) and tomatoes (wholesale, per 64 kg crate) in Eldoret town, Kathonzweni and Kibuye (Kisumu).
  - The card shows the data date, a **Reference** badge, the licence, and says clearly: wholesale prices, **not farmgate prices, not today's prices and not your local market**.
  - **Why not AMIS / KAMIS / KilimoSTAT:** `amis.co.ke` no longer serves a price system (it redirects to a gambling site), KAMIS publishes no open API or open licence for offline reuse, and KilimoSTAT has no stable public feed. None could be verified as a public, licenced, machine-readable price source, so they are not used.
- **Own prices:** the form records only the price the farmer was offered or paid at their local market. Entries stay on the phone. Each card is marked **My price**, shows **“You recorded this”** with the date, and the list says: “Only prices you recorded on this phone. They are not official prices.”
- **Units matter:** the form offers only **1 kg**, **50 kg bag** and **90 kg bag** (defaults: maize per 90 kg bag, tomatoes per kg). A 90 kg bag and a 50 kg bag are stored as separate price series. The old free-text crate/bucket size field was removed; old saved crate/bucket entries still display.
- **Per-kg estimate:** for kg, 50 kg and 90 kg entries the card shows an estimate per kg (for example KSh 3,500 per 90 kg bag → about KSh 38.89 per kg, marked “estimate”).
- **History:** repeated prices for the same food, market and unit show the change (amount and %) since the previous entry and a “Show earlier prices (n)” history list.
- **Home** summarises the latest own price for maize and tomatoes against the price question — never the WFP reference prices.
- The home and price screens never present sample, reference or own prices as today's local price.

### 3. Works on cheap phones, slow networks and with full storage

- **First load smaller and faster:** `app.js` is 215,137 bytes raw (about 58 KB gzipped), `styles.css` 34,536 bytes, `index.html` 42,464 bytes, `prices-snapshot.js` 2,383 bytes. The service worker (`mavuno-v7`) registers only after the page `load` event, so it does not block first use. The 10 cached files include `prices-snapshot.js`.
- **Emulated small slow phone profile:** 360×640, Android 8 WebView user agent, `navigator.deviceMemory` 1 GB and `hardwareConcurrency` 2 (overrides), 6× CPU throttle, 3G network (400 kbps, 400 ms RTT). On the local uncompressed server (worst case): first load 6.4 s, home usable in 6.6 s, 4 requests, 294,520 bytes decoded. On the live Vercel site (compressed): first load 2.46 s, home usable in 2.64 s, 4 requests, 77,788 bytes transferred. With the same throttling and the phone offline after the first visit: reload to usable home in 0.4 s local (0.6 s live), all 7 languages open, price entry saves and persists. Details are in the Round 6 report.
  - **Honest limit:** this is an emulated profile in Chromium, not a real 1 GB RAM phone. Real low-memory Android WebView behaviour still needs a device check.
- **Storage full / blocked:** storage writes are guarded. If the phone storage is full, the form shows a plain message (“Could not save on this phone. Phone storage may be full. Free some space, then try again.”) and old data is kept; collect/delete actions show a toast and change nothing. If storage is completely blocked, the app still opens, starts and switches language. Corrupt or absurd stored prices (negative, huge, bad date, wrong crop) are ignored on load.
- **One-file HTML from a file manager:** `download/mavuno-offline.html` opens from `file://` with no server. All 7 languages, 6 views, Normal/Large/Largest text sizes, price entry, home summary and reload persistence were checked with no external requests and no errors. On `file://` it shows the file copy.
- **APK:** rebuilt with Android build-tools 34.0.0 / platform 34 as version 1.1 (versionCode 2), debug-signed (v1/v2/v3 verified), 119,689 bytes, no permissions. Its embedded `assets/mavuno-offline.html` has the same SHA-256 as the download. **It was not installed on a real phone or emulator this round** (no emulator in this environment).

### 4. Languages: what is complete and what is draft

English and Kiswahili are complete and were checked. The other five languages are **draft translations awaiting review by a local speaker**. This is shown in the app in three places:

- The **About** screen shows a notice: “English and Kiswahili are complete. Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali are draft translations awaiting review by a local speaker.”
- When the app is in one of those five languages, the About notice says: “This language is a draft translation. A local speaker has not checked it yet. Some words may be wrong. If something is not clear, use English or Kiswahili.”
- The language picker marks each of the five with a **Draft** pill and a note under the list.

| Code | Language (own name) | Status | Checked by a native speaker? |
|---|---|---|---|
| `en` | English | Complete | Yes (earlier rounds); updated strings checked in Round 6 |
| `sw` | Kiswahili | Complete | Yes (earlier rounds); updated strings checked in Round 6 |
| `ki` | Gĩkũyũ (Kikuyu) | Draft | **Not yet** |
| `luo` | Dholuo (Luo) | Draft | **Not yet** |
| `kam` | Kikamba (Kamba) | Draft | **Not yet** |
| `bxk` | Lubukusu (Bukusu, Luhya) | Draft | **Not yet** |
| `so` | Soomaali (Somali) | Draft | **Not yet** |

Every new Round 6 string (home, about, price reference labels, price history, weather note, source line, limits, error messages, unit help), the rewritten guide (7 maize + 6 tomato steps) and the 10 source summaries exist in all 7 languages. Automated checks prove key and placeholder completeness, layout at 320/360/412 px at all three text sizes, contrast and tap targets. They **cannot judge meaning, grammar or tone** — Lubukusu needs the most care because it has little written material and no single standard spelling.

Every main action now has a simple inline icon (home, maize, tomato, price, history, share, post, save, download, call, SMS, collect, delete, trash, clock, check, undo, back, language, info, weight/sack for units). No sound or read-aloud code exists.

### 5. Farmer-first home screen

The app opens on a **Home** screen that answers three questions with three big cards:

1. **My harvest: store or sell?** — short maize and tomato rules, a source line, and two big buttons: **Maize guide** and **Tomato guide** (each ≥ 56 px high with crop icons). The Guide view adds a plain weather note at the top: Mavuno does not know this week's weather.
2. **What is the price today?** — says plainly that Mavuno does not know today's price at your market, shows the latest own price per crop (or an empty note), and has **Record a price** and **My price history** buttons that jump to the right place on the Price board.
3. **Who can use spare food?** — a one-line explanation, the count of food to share on this phone (or an empty note), and **Post spare food** that opens the form.

The bottom tabs are now **Home**, **Prices**, **Surplus** and **About**. The Guide is reached from Home (no extra tab), and the Save page is reached from Home, Guide and About. First-run choices stay under a minute: on a 320×568 phone the 7 language buttons are each at least 48 px high and the **Start using Mavuno** button is 56 px high and visible on the first screen (checked in all 7 languages). Every screen works at **Aa Largest** at 320 px with 0 px horizontal overflow in all 7 languages (378 language × width × text-size × view checks). Tap targets are at least 44 px.

### 6. Round 6 tests

- The low-literacy farmer test script is [`reports/playtests/round6-farmer.md`](../reports/playtests/round6-farmer.md) (persona, phone/network profile, 12 tasks, expected results, pass/fail table).
- The automated script is [`scripts/r6-check.js`](../scripts/r6-check.js). It runs with Playwright from the repo root:
  `source .test-tools/env.sh && node scripts/r6-check.js https://mavuno-phi.vercel.app/`
- Local run: **1,150 checks, 1,150 passed, 0 failed** (covers shell/APK, welcome and draft labels, price entry and history, wrong input, 378 language/width/size/view checks, icons and tap targets, contrast, offline reload in 7 languages, one-file HTML in 7 languages, storage full/corrupt/blocked, downloads, and the emulated slow-phone profile). Results are in `.test-tools/r6-local-result.json` (not committed).
- Live run results are in the Round 6 report (`reports/Mavuno-adoption-report.pdf`).

## Important notes and honest limits

- **Not a substitute for extension officer advice.** Mavuno is a simple guide for maize and tomatoes. It does not replace an extension officer, a vet, a market survey or a soil test. This is stated on the About screen and guide footnote.
- **Draft languages:** Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali need review by fluent local speakers before wider sharing.
- **Prices:** the WFP reference prices are wholesale prices from a dated snapshot (15 Nov 2026), not farmgate or today's local prices. Own entries are the farmer's own notes, not official prices. Mavuno has no live price feed.
- **Weather and aflatoxin:** Mavuno cannot know the weather or test for aflatoxin. It says so, and says aflatoxin cannot be seen or smelled.
- **No real farmer or native speaker has reviewed this round yet.** Automated checks and emulated profiles show the interface works; they do not prove that farmers understand or trust it, or that the five draft languages read naturally.
- **The APK is debug-signed and was not run on a phone or emulator this round.** The wrapper code is unchanged from Round 3 (which was emulator-tested); the app inside is the same one-file HTML that passed the file:// checks.
- **Sound:** there is no sound, speech or read-aloud code anywhere in the app. No audio was played during checks.
- `Mavuno.apk` is a debug-signed build for sideloading and testing, not a Play Store release. Each run of `scripts/build_apk.sh` creates a fresh debug key; uninstall an older copy before installing a newer rebuild (`adb uninstall com.mavuno.app` removes app data).
- The `.apk` has **no internet permission** and loads only `file:///android_asset/mavuno-offline.html`. Call, SMS and source links open in the phone's own apps.
- The one-file HTML works on more phones (Android and iPhone) and is the safer default to share widely.
- Prices, posts and settings stay on the phone in `localStorage`. Clearing browser data removes them.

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

Price data: World Food Programme (WFP) market monitoring, via the Humanitarian Data Exchange (HDX), https://data.humdata.org/dataset/wfp-food-prices-for-kenya, licence CC BY-IGO, snapshot data date 15 November 2026.

## Rebuild from source

```bash
# 1. Refresh the WFP price snapshot (network needed; Python 3 only). Writes prices-snapshot.js
python3 scripts/update_prices.py

# 2. One-file offline app (Python 3 only). Inlines prices-snapshot.js and app.js
python3 scripts/build_offline.py

# 3. Android debug APK (needs JDK 17+, Android SDK platform 34, build-tools 34.0.0, platform-tools)
ANDROID_HOME=/path/to/Android/Sdk JAVA_HOME=/path/to/jdk17 bash scripts/build_apk.sh

# 4. Automated Round 6 checks (needs Playwright in .test-tools; see scripts/r6-check.js)
source .test-tools/env.sh && node scripts/r6-check.js http://localhost:3000/

# 5. Install on a phone with USB debugging enabled
adb install download/Mavuno.apk
```

Android source is in `android/` (`AndroidManifest.xml`, `res/`, `src/com/mavuno/app/MainActivity.java`). Build files are produced by the scripts; no Gradle or Android Studio is needed. The app source is `index.html`, `styles.css`, `app.js`, `prices-snapshot.js`, `sw.js`, `manifest.webmanifest` and `icons/`.
