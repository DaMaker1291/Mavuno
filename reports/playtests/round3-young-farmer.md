# Round 3 playtest — Young farmer (Nakuru, 393×851)

- **Persona:** 24-year-old maize and tomato farmer near Nakuru. Uses a smartphone all day, reads English easily, impatient with slow or wordy apps.
- **Device / browser:** Headless Chromium via Playwright; fresh context; 393×851 CSS px, mobile, touch, DPR 2, locale `en-KE`; no saved data. Local server `http://localhost:3000/`; scripted load 781 ms. Run 17 Dec 2026 (browser clock).
- **Method:** Visible UI only. Times are scripted wall-clock action times, not human reading time. A tap is one tap/click on a button, link, tab, summary or input; typing and scrolling are not taps. Real touch coordinates were used to test the sticky language switch, the clipboard was read only to check the copied share link, and downloads were captured through Playwright's download event (APK **not** executed).
- **Cannot be tested here:** Headless Chromium exposes **0 speech voices**, no dialer, no SMS app and no native share sheet. Read-aloud was checked only as a disabled state + note. No speech was heard and no call/SMS was sent.
- **Artifacts:** `.test-tools/playtests/r3-young-farmer.js`, `.test-tools/playtests/r3-young-farmer-result.json`, screenshots in `reports/playtests/shots/r3-young-farmer-*.png`.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|---|---|---:|---:|---|
| 1 | Find how long to dry maize | Yes | 0.01 | 0 | Quick box y=232–562; bold answer y=272–364; tab bar starts y=784 at 393×851. Answer visible on first screen, no scroll. Sticky top bar 0–64, language switch y=6–58. |
| 2 | Prices: maize 4,100; tomato crate 2,500 with size; bucket 300 with blank size; update bucket to 320 | Yes | 1.76 | 8 | Maize Nakuru card y=442–727, heading focused, “Price saved on this phone.” Crate/bucket field appears only for those units; plain size saved and shown. Bucket saved with no size. Update made 1 bucket card at KSh 320; status “Today’s price for this market was updated.” |
| 3 | Post tomatoes with contact + pickup; mark collected; show collected; restore; copy share link | Yes | 1.89 | 6 | Card y=247–604, focused heading “Tomatoes”. Contact/pickup shown, labels say “(optional)”. Collected hid card and share box by default. Open collected showed badge, no Call/SMS. Restored. Share warning fully visible above buttons; copied link contains `a:"Jane"` and `w:"Tomorrow 9 am"`. |
| 4 | Sticky language switch on every view + Kiswahili completeness | Yes | 4.29 | 16 | At deep scroll on Guide, Prices, Surplus, Sources and Save, a real touch on the visible **Kiswahili** button (x=305–380, y=9–55; top bar top=0) switched language without scrolling to the top. 0 missing `data-i18n`, placeholder or aria keys. **English** button visible at x=239–301, y=9–55 switched back. |
| 5 | Save page from Guide + Sources, steps, back, real downloads | Yes | 1.45 | 7 | Sources: 9 cards, 9 links, button “How to save this app”. Save page has 5 home-screen steps + iPhone note, 4 one-file steps + APK help, both download buttons. Back to guide works from both entries. Real downloads: `mavuno-offline.html` 130,481 bytes; `Mavuno.apk` 78,729 bytes; failure null for both. |
| 6 | Share warning with buttons, Call/SMS links, read-aloud, 9 sources, errors/overflow | Checked | 0.25 | 1 | Warning y=509–590, Share button y=600–654, header bottom 64, viewport 851: fully visible together. Call `tel:0722111222`; SMS `sms:0722111222?body=…`. Read aloud disabled, note “No reading voice found on this phone.” 0 overflow and 0 errors on all views. |

## Exact content shown

- **Drying answer:** “Most farmers in the study dried maize in the sun for more than 6 days. [9]” followed by the bite-test explanation.
- **Saved price cards:**
  - `MAIZE | Nakuru | per 90 kg bag | KSh 4,100 | First price for this market. Add a price on another day to see the change. | Last updated: 17 Dec 2026 | Delete`
  - `TOMATOES | Nakuru | per crate | Size: one crate about 20 kg | KSh 2,500 | First price for this market. Add a price on another day to see the change. | Last updated: 17 Dec 2026 | Delete`
  - `TOMATOES | Nakuru | per bucket | KSh 320 | First price for this market. Add a price on another day to see the change. | Last updated: 17 Dec 2026 | Delete`
- **Size field (crate/bucket):** label “Crate or bucket size (optional)”, placeholder “For example: one crate about 20 kg”, help “Use your own words. No need to weigh it.” Hidden for the default 90 kg bag; shown for crate and bucket. Leaving it blank saved normally and the card has no “Size:” line.
- **Surplus card:** `Tomatoes | 4 crates | Still available | Naivasha | Ask for: Jane | Pickup: Tomorrow 9 am | Posted 17 Dec 2026 | 0722 111 222 | Call | SMS | Mark as collected | Remove`
- **After marking collected:** main list shows “No food available now. Collected food is hidden. Tap “Show collected” to see it.”; button “Show collected (1)”, list hidden, share box hidden; toast “Marked as collected. It is hidden now.”
- **Collected card (after opening):** `Tomatoes | 4 crates | Collected | Naivasha | Ask for: Jane | Pickup: Tomorrow 9 am | Posted 17 Dec 2026 | 0722 111 222 | Mark as still available | Remove`; 0 Call buttons, 0 SMS buttons; toggle says “Hide collected (1)”.
- **Share warning:** “These buttons share available food only, not collected food or one post. Anyone with the link can see the phone numbers.” After restore + tap: toast “List link copied. Send it to someone you trust.”; link `http://localhost:3000/#list=…` decodes to one available post with contact and pickup.
- **Read aloud:** label “Read aloud”, disabled, note “No reading voice found on this phone.”; `speechSynthesis` present, 0 voices.
- **Save page steps:** “Open Mavuno in Chrome on your phone.” → “Tap the three dots at the top right.” → “Tap “Add to Home screen” or “Install app”.” → “Tap “Install” or “Add”. The Mavuno icon will show on your home screen.” → “Open it from the home screen. It works without internet.” Plus “On an iPhone: tap Share, then “Add to Home Screen”.” File steps: tap download, save in Files/Downloads, open the file, works with no internet; share by Bluetooth or WhatsApp.

## Sticky language switch detail (real touch, deep scroll)

| View | ScrollY when tapping | Kiswahili heading | Missing keys | Back to English | ScrollY after back |
|---|---:|---|---:|---|---:|
| Guide | 3151 (bottom) | Kausha na kuhifadhi chakula | 0 | Yes, scroll stayed 3151 | 3151 |
| Prices | 1379 (bottom) | Ubao wa bei za soko | 0 | Yes, scroll stayed 1379 | 1379 |
| Surplus | 970 (bottom) | Ubao wa chakula cha ziada | 0 | Yes, scroll stayed 970 | 970 |
| Sources | 2147 (bottom) | Vyanzo | 0 | Yes, scroll stayed 2147 | 2147 |
| Save | 377 (bottom) | Hifadhi programu hii | 0 | Yes, scroll stayed 377 | 377 |

Switching to Kiswahili moved the bottom scroll position slightly on Prices (1379→1425), Surplus (970→993) and Save (377→478) because the Swahili text makes the page taller. It never jumped to the top; switching back restored the earlier position.

## Round 3 fixes verified

- **Language switch on every screen:** stays in the sticky 64 px top bar at the very bottom of Guide, Prices, Surplus, Sources and the Save page. Both buttons are real tap targets; switching does not pull the page back to the top. All visible strings, placeholders and aria labels changed to Kiswahili; 0 missing keys.
- **Optional contact name and pickup time:** labels clearly say “(optional)”; leaving them out is allowed (bucket price size test confirms optional fields do not block saving). Saved values appear on the card as “Ask for: Jane” and “Pickup: Tomorrow 9 am”.
- **Still available / collected:** green “Still available” badge on new posts; “Mark as collected” hides the post from the main list, hides the share box when no food is available, and puts it under “Show collected (1)”. Collected card has a red-tinted “Collected” badge, no Call/SMS buttons, and “Mark as still available”. Restore worked and re-scrolled the card into view.
- **Phone-number privacy warning:** now sits directly above the share buttons. At 393×851 the whole warning and the Share button fit on screen together (y=509–590 and 600–654; viewport 851).
- **Crate / bucket size in plain words:** optional, no forced number, hidden for the 90 kg bag, shown for crate and bucket. “one crate about 20 kg” saved and displayed; blank bucket size saved with no “Size:” line.
- **Share link carries new fields:** decoded copied link includes `a` (contact) and `w` (pickup) alongside food, quantity, place, phone and time; only available posts are included.
- **Save page + downloads:** reachable from both the Guide install card and the Sources button; back button works; five home-screen steps, four one-file steps and both real download files verified. 0 px horizontal overflow at 393 px on all five views.

## Remaining problems / friction

**No blockers found.** All assigned tasks passed. Minor friction, in priority order:

1. **Collected card opens mostly below the fold (minor).** At 393×851, after tapping “Show collected (1)” at scrollY 632, the collected card runs y=727–1032 while the tab bar starts at y=784. Only the top 57 px show; the user must scroll once to read it. The toggle changes to “Hide collected (1)” and stays visible, so it is discoverable, but auto-scrolling the collected card into view would feel faster.
2. **Same-day update card copy contradicts itself (minor, pre-existing).** After updating the bucket price from 300 to 320, the status correctly says “Today’s price for this market was updated.”, but the card still says “First price for this market. Add a price on another day to see the change.” That reads oddly right after an update.
3. **Toast from the previous screen lingers onto Save (minor, pre-existing).** The “Marked as still available.” toast (5.5 s) stayed at the top when I moved to the Save page and briefly covered the card heading. It did not block the download buttons or Back; screenshot 05 shows it.
4. **Save step wording says “the download button” but there are two buttons (minor).** Step 1 reads “Tap the download button below. It is one file with the whole app inside.”; the page then shows both a one-file button and an APK button. The button labels and APK help make it clear which is which. “Tap the first download button below” would be tighter.
5. **Surplus form is longer with two optional fields (minor).** Six inputs now; both new labels say “(optional)” and the phone help sits under the phone field. No confusion, but the form is a little taller for an impatient user. Posting, marking collected, opening collected, restoring and copying the link took 1.89 s / 6 taps in the scripted run.
6. **Not testable on this machine:** real spoken audio (English and Kiswahili voices), real phone dialer, real SMS send, native share sheet, and installing the APK on a physical phone. Headless Chromium has 0 voices and no dialer/SMS/share. The APK download was verified as a file only.

## Errors / layout

- Page errors: **0**. Console errors: **0**. External requests: **0**.
- Horizontal overflow: **0 px** on Guide, Prices, Surplus, Sources and Save at 393 px.
- Sticky header after scrolling to 700 on Prices: top bar top = 0, language switch y=6–58, right edge 383 ≤ 393.
- Load time: 781 ms (local server, warm local environment; not a mobile-network measurement).

## Screenshots

- `reports/playtests/shots/r3-young-farmer-01-guide-top.png`
- `reports/playtests/shots/r3-young-farmer-02-prices.png`
- `reports/playtests/shots/r3-young-farmer-03-surplus-posted.png`
- `reports/playtests/shots/r3-young-farmer-04-share-warning.png`
- `reports/playtests/shots/r3-young-farmer-05-save-page.png`

> **Post-Round-3 polish:** after this playtest, four friction items were fixed (opened collected card scrolls into view, toast clears on tab change, price helper now says “Only price so far…”, Save step wording updated and “Downloads” alias added). Download files were rebuilt, so the byte sizes/hashes recorded above are from the pre-polish build. See `round3-polish.md` for the final checks.
