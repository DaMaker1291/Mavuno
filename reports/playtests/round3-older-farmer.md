# Round 3 playtest — Older farmer (Kiswahili, 320×568)

**Persona:** Older smallholder in Wote, Makueni County. Age 58, basic Android phone (320×568), reads slowly, low reading confidence, most comfortable in Kiswahili.

**Setup:** Headless Chromium via Playwright, fresh browser context, viewport 320×568, `isMobile: true`, `hasTouch: true`, locale `sw-KE`. Started at `http://localhost:3000/` with no saved data. Script `.test-tools/playtests/r3-older-farmer.js`; raw results `.test-tools/playtests/r3-older-farmer-result.json`.

**Method:** Visible UI only. Times are scripted wall-clock action times from first action to success check; they exclude human reading/thinking time and do not measure real farmer speed. A tap is one tap/click on a button, link, tab, summary or input; typing and scrolling are not taps. Headless Chromium has 0 speech voices and no dialer, SMS app or share sheet, so speech, calls and SMS sending were not tested for real.

## Results

| Task | Done? | Time (s) | Taps | Notes |
|---|---:|---:|---:|---|
| 0. Switch to Kiswahili | Yes | 0.3 | 1 | Tapped “Kiswahili”. Title, headings, tabs (“Mwongozo / Bei / Ziada / Vyanzo”), guide and install card all changed; `lang="sw"`. |
| 1. Find how long to dry maize | Yes | 0.1 | 0 | Answer fully visible. Top bar ends y=64; answer y=300–419; fixed tab bar starts y=501. No scroll. Text: **“Wakulima wengi katika utafiti walikausha mahindi jua kwa zaidi ya siku 6. [9]”**. |
| 2. Use the language switch on every view and after deep scroll | Yes | 2.3 | 7 | Switch stayed under the top bar at y=6–58 (x=163–310) on Guide, Prices, Surplus, Sources and the Save page. At maximum scroll: Guide y=4810, Prices y=865, Save y=955 — switch still fully visible at y=6–58. Top bar `sticky`, top y=0. Save → back to Guide worked. |
| 3. Record maize price (Wote, 3,200, 90 kg bag), then tomato price (Wote, 2,500, 1 crate, size “kreti moja kama kilo 20”) | Yes | 1.8 | 9 | Defaults Mahindi + Gunia la kilo 90; size field hidden. Maize card showed **Wote (Makueni) / kwa gunia la kilo 90 / KSh 3,200**, fully visible y=137–444, heading focused, “Bei imehifadhiwa kwenye simu hii.” Choosing Nyanya selected “Kreti 1” and showed the optional size field. Tomato card: **“NYANYA / Wote (Makueni) / kwa kreti / Ukubwa: kreti moja kama kilo 20 / KSh 2,500”**, fully visible y=118–450. |
| 4. Post spare tomatoes: Nyanya, Ndoo 2, Wote, contact “Mary”, pickup “Leo kabla ya saa 12 jioni”, phone 0712 345 678 | Yes | 1.2 | 8 | Card fully visible y=100–467, above tab bar y=501. Text: “Nyanya / Ndoo 2 / **Bado inapatikana** / Wote / **Muulize: Mary** / **Kuchukua: Leo kabla ya saa 12 jioni** / Imetangazwa 16 Des 2026 / 0712 345 678 / Piga simu / SMS / Weka kama imechukuliwa / Ondoa”. Call and SMS visible y=330–384. Call `tel:0712345678`; SMS `sms:0712345678?body=…`. |
| 5. Mark collected; open collected list; restore | Yes | 1.3 | 3 | After marking: main list has 0 posts and says “Hakuna chakula kinachopatikana sasa. Chakula kilichochukuliwa kimefichwa. Gusa “Onyesha zilizochukuliwa” ili kukiona.” Toggle: **“Onyesha zilizochukuliwa (1)”**, list hidden, share box hidden. Opening shows **“Imechukuliwa”**, **“Weka kama bado inapatikana”**, 0 Call/SMS buttons. Restoring brings the card back (y=100–467), badge “Bado inapatikana”, Call visible, toggle hidden. |
| 6. Privacy warning with share buttons | Yes | 0.2 | 0 | At scrollY 1471 the warning is fully visible y=171–294, above the buttons: “Shiriki orodha yote” y=304–358, “Tuma orodha yote kwa SMS” y=366–433; header bottom 64, tab bar top 501. No scroll needed beyond bringing the share box up. |
| 7. Open Save page, review Kiswahili, check downloads, go back | Yes | 1.1 | 3 | Opened from Guide install card (“Jinsi ya kuhifadhi programu hii”). Download buttons visible in HTTP mode: “Pakua Mavuno bila mtandao (faili moja)” → `./download/mavuno-offline.html` and “Pakua programu ya Android (APK)” → `./download/Mavuno.apk`, both with `download`. File-only note hidden (`display: none`). Back label “Rudi kwenye mwongozo” returned to Guide. |
| 8. Read-aloud on maize guide | Checked only | 0.2 | 0 | Button label “Soma kwa sauti”, **disabled**; note “Sauti ya kusoma haikupatikana kwenye simu hii.” Browser exposed 0 voices. No speech heard. |

## Round 3 fixes verified

- **Sticky language switch:** present and fully visible on all views at top and deep scroll, including Guide at max scroll 4810 px and the Save page. It no longer needs a scroll back to the top.
- **Contact name + pickup time:** labels read “Jina la mtu (si lazima)” and “Muda wa kuchukua (si lazima)”; placeholders “Kwa mfano: Mary” and “Kwa mfano: leo kabla ya saa 12 jioni”. Neither field is required. Saved card lines use “Muulize: Mary” and “Kuchukua: …” and read plainly.
- **Still available / collected:** every post has a clear “Bado inapatikana” badge and “Weka kama imechukuliwa” button. Collected posts are hidden from the main list by default, collected list starts closed, and the share box is hidden when nothing is available. Collected cards have no Call/SMS buttons. Restore works and scrolls the card back into view.
- **Share warning:** now sits directly above the share buttons. At 320×568 the whole Swahili warning (y=171–294) is visible with both buttons and clear of the tab bar. Wording: “Vifungo hivi vinashiriki chakula kinachopatikana tu, si kilichochukuliwa au chapisho moja. Yeyote mwenye kiungo anaweza kuona namba za simu.”
- **Optional crate/bucket size:** label “Ukubwa wa kreti au ndoo (si lazima)”, help “Tumia maneno yako mwenyewe. Hakuna haja ya kupima.”, placeholder “Kwa mfano: kreti moja takriban kilo 20”. Plain text input, `maxlength=40`, not required, no numeric input mode. Hidden for the 90 kg bag. Saved card shows **“Ukubwa: kreti moja kama kilo 20”**.
- **Save page:** covers home-screen install (5 steps), iPhone note, keeping the one-file copy (4 steps), both downloads and APK help. All 74 `data-i18n` labels across the page/top bar/tab bar matched Swahili strings; 0 placeholder mismatches. Back button works.

## Remaining problems / blockers

**No blockers found.** All eight tasks completed.

1. **Collected card opens partly behind the tab bar (minor layout friction).** After tapping “Onyesha zilizochukuliwa (1)”, the collected card sits at y=444–760 while the tab bar starts at y=501. Only the top of the card shows until the user swipes once. The toggle label changes to “Ficha zilizochukuliwa (1)” and the card is reachable in one scroll. Suggest scrolling the opened collected card into view, as the app already does for a restored card.
2. **Toast follows across tabs and briefly covers content (minor).** The green confirmation stays about 5.5 s under the sticky header. In this run it overlaid the top of “Chakula cha kushiriki” after marking collected and part of the Save card (“WhatsApp.” line) after switching tabs. It never covered the top bar, tab bar or download buttons, and cleared by itself. Consider clearing the toast on tab change for slow readers.
3. **Some new Swahili words are long for a low-confidence reader (minor).** “Vipakuliwa” (Downloads folder), “kivinjari” (browser), “Sakinisha programu zisizojulikana” (install unknown apps) and “Imechukuliwa / zilizochukuliwa” are correct Swahili but heavy. The Save steps are short and ordered, and the quoted toggle label in the empty message makes the collected wording clear. Adding “Downloads” as a plain alias next to “Vipakuliwa” could help someone who only knows the folder’s English name on their phone.
4. **Read-aloud still needs a real phone check.** Headless Chromium has no voices; only the disabled state and the honest Swahili note were verified. Real Swahili speech output is untested here.
5. **Citation chips remain visually small** (36×36 px, as in Round 2). Not touched by Round 3 and did not block any task.

## Errors and layout

- Page errors: **0**. Console errors: **0**.
- Horizontal overflow: **0 px** on Guide, Prices, Surplus, Sources and Save at 320 px.
- Full Swahili audit: 74 `data-i18n` text nodes checked against `STRINGS.sw`; **0 mismatches**; placeholders **0 mismatches**. Only expected proper names stayed unchanged (Chrome, Android, APK, iPhone, Bluetooth, WhatsApp, SMS, KSh, English, Kiswahili, Mavuno, Mary).
- Font sizes unchanged: body 18 px, tab labels 14.5 px. Tap counts above exclude typing and scrolling.

## Screenshots

- `reports/playtests/shots/r3-older-farmer-01-awali-kiswahili.png` — first screen in Kiswahili with sticky switch and drying answer.
- `reports/playtests/shots/r3-older-farmer-02-bei-ukubwa.png` — saved tomato crate price with “Ukubwa: kreti moja kama kilo 20”.
- `reports/playtests/shots/r3-older-farmer-03-zilizochukuliwa.png` — after marking collected: empty available state, hidden collected list and toggle “Onyesha zilizochukuliwa (1)”.
- `reports/playtests/shots/r3-older-farmer-04-share-warning.png` — Swahili privacy warning visible with both share buttons.
- `reports/playtests/shots/r3-older-farmer-05-hifadhi.png` — Save page download buttons and APK help, with sticky switch.

> **Post-Round-3 polish:** after this playtest, four friction items were fixed (opened collected card scrolls into view, toast clears on tab change, price helper now says “Only price so far…”, Save step wording updated and “Downloads” alias added). Download files were rebuilt, so the byte sizes/hashes recorded above are from the pre-polish build. See `round3-polish.md` for the final checks.
