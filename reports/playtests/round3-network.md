# Round 3 network and small-screen test — 320, 360 and 412 px on slow 3G, then offline

- **Date:** 16 December 2026
- **App:** `http://localhost:3000/` served by a local Python static server.
- **Browser:** Headless Chromium via Playwright 1.x (mobile emulation, touch on). No physical phone or real mobile radio was used for this run; the Android APK was separately installed and tested on an Android 14 emulator (see `round3-android-apk.md`).
- **Script / raw data:** `.test-tools/r3-network.js`, `.test-tools/r3-network.json`.
- **Screenshots:** `reports/playtests/shots/r3-offline-<width>-guide.png` and `-surplus.png`.

## Method

Each width used a fresh browser context (empty storage, no service worker):

1. **Slow 3G first load:** Chrome DevTools Protocol `Network.emulateNetworkConditions` on the page target: 50,000 bytes/s down (~400 kbps), 50,000 bytes/s up, 2,000 ms round-trip latency, no offline flag. Time is wall-clock from `page.goto` until the `load` event; navigation timing and transfer sizes were read from the browser's Performance API.
2. **Wait for service worker:** waited for `navigator.serviceWorker.ready`, an active controller, and `caches` to hold the app shell (`mavuno-v4`, 9 entries).
3. **Second load:** page reloaded while still throttled.
4. **Offline:** context set offline and CDP switched to offline; an `offline` event was dispatched, then the page was reloaded. All checks below ran offline. A second offline reload checked that saved data survived.

The first load is genuinely throttled by CDP on the page. Cached and offline reload timings are fast because the service worker answers from local cache; they are not a forecast of a real phone's reload time.

## Results

| Width × height | First load on slow 3G | Resources transferred (first load) | CSS / JS timing | Reload, still throttled | Offline reload | Cache | JS / console errors | Horizontal overflow |
|---|---:|---:|---|---:|---:|---|---|---|
| 320 × 568 | 6,160 ms | 105,753 B | CSS 20,902 B / 2,789 ms; JS 84,851 B / 4,109 ms | 23 ms | 17 ms | `mavuno-v4`, 9 files | 0 | 0 px on every view |
| 360 × 640 | 6,159 ms | 105,753 B | CSS 20,902 B / 2,819 ms; JS 84,851 B / 4,109 ms | 19 ms | 23 ms | `mavuno-v4`, 9 files | 0 | 0 px on every view |
| 412 × 915 | 6,162 ms | 105,753 B | CSS 20,902 B / 2,790 ms; JS 84,851 B / 4,109 ms | 20 ms | 18 ms | `mavuno-v4`, 9 files | 0 | 0 px on every view |

First-load DCL/load: 6,156 / 6,157 ms at 320; 6,156 / 6,157 ms at 360; 6,159 / 6,160 ms at 412. These are final-build numbers after the post-playtest polish (see `round3-polish.md`). Transfer total covers CSS and JS; the HTML navigation and service-worker install fetches are not in the Resource Timing total. No external network requests were made.

## Offline checks (all three widths passed)

- **Reload with internet off:** page opened with the offline banner **“You are offline. Mavuno still works.”** at 320, 360 and 412. `navigator.onLine` was false. No failed requests, page errors or console errors were recorded during the offline flows.
- **All views, English and Kiswahili:** Guide, Prices, Surplus, Sources and Save page each loaded offline with the language switch inside the viewport, 0 px overflow, and **0 unresolved `data-i18n` keys** in either language. Switching to Kiswahili and back worked offline.
- **Sticky language switch:** after scrolling to y = 900 on Guide, the top bar stayed at y = 0 and the language switch remained inside the viewport at 320, 360 and 412.
- **Guide:** the drying answer stayed visible on first load: “Most farmers in the study dried maize in the sun for more than 6 days. [9]”.
- **Prices offline:**
  - Size field hidden for the default 90 kg bag; shown for crate and bucket.
  - Maize 90 kg bag Wote KSh 3,200, tomato crate with “Size: one crate about 20 kg” KSh 2,500, and tomato bucket with no size KSh 300: 3 cards.
  - All 3 cards survived a second offline reload.
- **Surplus offline:**
  - Post saved with “Still available”, “Ask for: Mary”, “Pickup: Today before 6 pm”, Call and SMS.
  - Marking it collected removed it from the main list, hid the share box, kept the collected list hidden and showed “Show collected (1)”.
  - Opening the toggle showed “Collected”, no Call button, and “Mark as still available”; restoring brought the card back.
  - After restoring, “Share whole list” copied `http://localhost:3000/#list=…` and the toast read “List link copied. Send it to someone you trust.” The decoded payload contained one post with contact name (`a: "Mary"`), pickup time (`w: "Today before 6 pm"`) and **no** collected flag.
  - The privacy warning was fully on screen above the share buttons at every width:

| Width | Header bottom | Warning top–bottom | Share button top | Viewport height |
|---|---:|---:|---:|---:|
| 320 | 64 | 205–307 | 317 | 568 |
| 360 | 64 | 298–379 | 389 | 640 |
| 412 | 64 | 573–654 | 664 | 915 |

- **Sources offline:** 9 source cards, 9 links, Save-page entry present, 0 px overflow.
- **Save page offline:** both HTTP download links present (`./download/mavuno-offline.html`, `./download/Mavuno.apk`), 9 instruction steps inside the two ordered lists, language switch visible, no untranslated keys. Back returned to Guide.
- **Second offline reload:** app reopened with the offline banner; all 3 prices and the 1 available post were still there; 0 untranslated keys.

## Limits

- This run is headless Chromium on a fast Linux machine with network throttling, not a real phone on a real mobile network.
- Real speech, dialer, SMS app and native share sheet were not available in this browser.
- The separate Android emulator test covers the APK in airplane mode at 320, 360 and 412 dp; a physical-phone check is still recommended before a pilot.
