# Round 3 playtest — School cook (Eldoret, English, 320×568)

- **Persona:** 35-year-old school cook in Eldoret. Basic Android phone (320×568), reads simple English, not a technical user. Has spare tomatoes after a school event and wants a charity or neighbour to collect them.
- **Date:** 16 December 2026
- **Setup:** Headless Chromium via Playwright; fresh browser context; viewport 320×568, `isMobile: true`, `hasTouch: true`, locale `en-KE`. Started at `http://localhost:3000/` with no saved data. Clipboard read/write permission was granted only to check the copied share link. Local load time: 883 ms.
- **Method:** Visible UI only. No app internals or `localStorage` edits were used to complete tasks; DOM measurements and clipboard reading were used to verify results. A tap is one click/tap on a button, link, tab, summary or input. Typing and scrolling are not taps. Times are scripted wall-clock action times from the first action to the check; they exclude human reading and thinking time and are **not** human speeds.
- **Headless limits:** Chromium exposed 0 speech voices and has no real dialer, SMS app or native share sheet (`navigator.share` was not available). Those parts were checked by state, text and link targets only — not by ear or by placing a real call/SMS/share.
- **Artifacts:** script `.test-tools/playtests/r3-school-cook.js`; raw results `.test-tools/playtests/r3-school-cook-result.json`; screenshots listed at the end.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|---|---|---:|---:|---|
| 1 | Find how long to dry maize | Yes | 0.0 | 0 | Main answer fully visible on first load without scrolling: y = 269–361; topbar ends 64, tab bar starts 501. |
| 2 | Record today's maize price: Eldoret, KSh 3,900, 90 kg bag | Yes | 1.0 | 4 | Prices tab, market field, price field, Save price. Defaults: Maize / 90 kg bag / size field hidden. Card auto-scrolled fully into view: y = 136–444; heading focused (`H3:Eldoret`). |
| 3 | Post spare tomatoes: Tomatoes, 2 buckets, Eldoret, contact “School cook”, pickup “Tomorrow morning”, 0721 333 444 | Yes | 1.0 | 8 | Surplus tab + 6 fields + Post food. Card auto-scrolled fully into view: y = 105–462. Contact and pickup labels say “(optional)”, are not required, and card shows both. |
| 4 | Mark collected, check collected is hidden by default, open Show collected, restore | Yes | 1.0 | 3 | After marking collected: 0 cards in main list, “No food available now.”, “Show collected (1)”, collected list still hidden, share controls hidden. After opening: “Hide collected (1)”, “Collected” badge, 0 Call buttons, 0 SMS buttons, “Mark as still available”. Restored card is fully visible again (y = 105–462). |
| 5 | Check privacy warning with share buttons; copy whole list and inspect link | Yes | 1.0 | 1 | At 320: warning y = 205–307, Share whole list y = 317–371, Send whole list by SMS y = 379–433, tab bar starts 501. Warning is fully visible above both buttons. Copied 256-character `#list=` link with 1 available post, including contact and pickup. |
| 6 | Switch language from deep in a page and check every view incl. Save | Yes | 4.0 | 10 | On Guide at scrollY 1000, language switch visible at y = 6–58; tapped Kiswahili, scrollY became 1031 (did not jump to top). Switched back to English at scrollY 1000 → 969. Every view (Guide, Prices, Surplus, Sources, Save) had the switch visible when scrolled to the bottom, 0 px overflow and 0 untranslated keys. |
| 7 | Save page from Guide install card; install steps; real downloads; back; Sources button | Yes | 2.0 | 7 | 5 home-screen steps + 4 one-file steps in plain words. Both download buttons fully visible when scrolled to that section (y = 162–229 and 239–307). Both files downloaded and matched the files in `download/`. Back returned to Guide. Sources (9 cards, 9 links) has a working “How to save this app” button. |
| 8 | Read-aloud on maize guide | Checked only | 0.0 | 1 | Button **disabled**. Note: “No reading voice found on this phone.” Browser voices: 0. No speech heard or tested. |

**Exact drying answer shown:** “Most farmers in the study dried maize in the sun for more than 6 days. [9]” Below it: “Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound. [2]”

## Round 3 fixes verified

- **Sticky language switch on every screen.** The 64 px top bar keeps “English / Kiswahili” visible while scrolled deep: at scrollY 1000 the switch was at y = 6–58. Tapping it changed the page to Kiswahili without scrolling up (`Kausha na kuhifadhi chakula`, tabs `Mwongozo / Bei / Ziada / Vyanzo`). All five views — including Save (`Hifadhi programu hii`) — kept the switch visible at the bottom of the page and had 0 untranslated `data-i18n` keys. Switching back to English also worked while deep in the Guide. No horizontal overflow appeared in either language.
- **Contact name and pickup time.** Labels read “Contact name (optional)” and “Pickup time (optional)”; neither is required. Placeholders: “For example: Mary” and “For example: today before 6 pm”. Saved card text: “Tomatoes | 2 buckets | Still available | Eldoret | Ask for: School cook | Pickup: Tomorrow morning | Posted 16 Dec 2026 | 0721 333 444 | Call | SMS | Mark as collected | Remove”.
- **Still available / collected toggle.** Card has a green “Still available” tag and “Mark as collected”. Marking it shows toast “Marked as collected. It is hidden now.”, removes the card from the main list and shows “Show collected (1)”. The collected list stays hidden; when opened it shows the card with a “Collected” tag, **no Call/SMS buttons**, and “Mark as still available”. Share controls hide while no food is available. Restoring shows toast “Marked as still available.” and brings back the Call/SMS buttons and share controls.
- **Privacy warning above share buttons.** Warning text: “These buttons share available food only, not collected food or one post. Anyone with the link can see the phone numbers.” At 320×568 the whole warning (y = 205–307) fits above Share whole list (y = 317–371) and Send whole list by SMS (y = 379–433), with the top bar ending at 64 and the tab bar starting at 501. No scroll was needed after the share button was brought on screen.
- **Shared link contents.** Tapping **Share whole list** showed toast “List link copied. Send it to someone you trust.” The clipboard held `http://localhost:3000/#list=…` (256 chars). Decoded payload: `[{ f: "Tomatoes", q: "2 buckets", p: "Eldoret", n: "0721 333 444", a: "School cook", w: "Tomorrow morning", … }]` — 1 available post, no collected marker, contact and pickup included. SMS link: `sms:?body=Food%20to%20share%20(Mavuno)%3A…`.
- **Optional crate/bucket size.** On Prices, the size field is hidden for Maize / 90 kg bag (default) and appears for crate/bucket units; optional free text is in place. (This persona used the 90 kg bag, so the field stayed hidden as expected.)
- **Save this app page.** From the Guide install card: h1 “Save this app”; lead “Two ways to keep Mavuno on your phone. Both work without internet after the first load.” Five home-screen steps (“Open Mavuno in Chrome on your phone.” … “Open it from the home screen. It works without internet.”), iPhone note, and four one-file steps (“Tap the download button below. It is one file with the whole app inside.” … “To share it, send the file to someone else by Bluetooth or WhatsApp.”). The APK help says it is for Android phones and mentions allowing “Install unknown apps”. Buttons: “Download Mavuno offline (one file)” and “Download the Android app (APK)”, both with `download`; the HTTP-only links are shown on the web app. Back button “Back to the guide” returned to Guide. Swahili Save page had all 9 steps, both download labels and back label translated (`Rudi kwenye mwongozo`).
- **Real downloads.** `mavuno-offline.html` — suggested filename `mavuno-offline.html`, 130,481 bytes, SHA-256 `1ba691d1…e30b43c8b` (matches project file). `Mavuno.apk` — suggested filename `Mavuno.apk`, 78,729 bytes, SHA-256 `5230d9e7…3c71d85c7` (matches project file). Neither reported a download failure. The APK was not opened or executed here.
- **Sources.** 9 source cards with 9 external links; “How to save this app” button opens the same Save page.

## Remaining problems / blockers

**No blocking issue found.** All Round 3 tasks completed for this persona.

1. **Success messages sit off-screen after auto-scroll (minor, inherited).** After saving the price, the card is fully visible (y = 136–444) but “Price saved on this phone.” is above the viewport. After posting food, the card is fully visible (y = 105–462) but “Food posted on this phone.” is above the viewport. The card itself clearly confirms success and status nodes remain in the DOM for screen readers; a low-confidence reader may still look for the green message.
2. **Collected card actions need a short scroll at 320 (minor).** With Share/collected section after the list, the opened collected card spans y = 444–759 while the tab bar starts at 501 and the viewport ends at 568. The “Collected” badge is visible, but “Mark as still available” is below the fold until scrolled to (Playwright scrolled automatically to tap it). Not a blocker.
3. **Privacy warning wording is a little dense (minor copy suggestion).** “These buttons share available food only, not collected food or one post. Anyone with the link can see the phone numbers.” is fully visible and accurate, but for a low-confidence English reader two shorter sentences may be easier, e.g. “These buttons share all food that is still available. Anyone with the link can see the phone numbers.” “collected food or one post” adds a concept they may not need at that moment.
4. **“APK” and “Install unknown apps” are technical words (minor).** The button says “Download the Android app (APK)” and the help explains the permission. A low-confidence reader may need someone to help with the APK; the one-file option is clearly marked as working on more phones and is listed above it.
5. **Read-aloud is still unverified by ear.** This browser has no speech voices; only the disabled button and note were checked. Real English/Kiswahili speech on a phone with a voice remains untested.
6. **Headless limits.** No real dialer, SMS send, native share sheet, phone install or home-screen launch was tested. Call/SMS hrefs and copied link were correct. On a real `file://` open, the Save page shows the file note instead of download links (checked separately in the offline test, not part of this persona run).
7. **Citation chips remain visually 36×36 px** (24 on Guide; same as Round 2, where the tap area was extended to 44×44 by CSS). All other controls measured at least 44 px; this is secondary, not a task blocker.

## Errors and layout

- Console errors: **0**. Page errors: **0**. External requests: **0**.
- Horizontal overflow: **0 px** on Guide, Prices, Surplus, Sources and Save in both English and Kiswahili at 320×568.
- Language switch visible at the top of every view and while scrolled to the bottom of every view.
- Controls under 44 px (visible, excluding citation chips): none on Prices, Surplus, Sources or Save; Guide has the 24 citation chips (36×36 px visual).
- Share warning, share buttons, SMS list link, Save download buttons, back buttons and tab bar are all reachable at 320×568.

## Screenshots

- `reports/playtests/shots/r3-school-cook-01-guide-start.png` — first screen; drying answer above the fold, sticky top bar.
- `reports/playtests/shots/r3-school-cook-02-price-saved.png` — saved price card in view after saving.
- `reports/playtests/shots/r3-school-cook-03-surplus-card.png` — saved surplus card with Still available, Ask for: School cook, Pickup: Tomorrow morning, Call and SMS.
- `reports/playtests/shots/r3-school-cook-04-share-warning.png` — privacy warning fully visible above both share buttons.
- `reports/playtests/shots/r3-school-cook-06-save-downloads.png` — Save page download buttons and APK help at 320×568.

> **Post-Round-3 polish:** after this playtest, four friction items were fixed (opened collected card scrolls into view, toast clears on tab change, price helper now says “Only price so far…”, Save step wording updated and “Downloads” alias added). Download files were rebuilt, so the byte sizes/hashes recorded above are from the pre-polish build. See `round3-polish.md` for the final checks.
