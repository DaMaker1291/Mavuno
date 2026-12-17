# Round 3 playtest — Market trader (retest after Round 3 fixes)

- **Persona:** 41-year-old trader at Wakulima market, Nairobi. Buys and sells maize by the 90 kg bag and tomatoes by the crate. Reads English well and wants fast, accurate entry.
- **Device / browser:** Headless Chromium via Playwright, 360 × 640 CSS px, mobile, touch, locale `en-KE`, fresh context. Clipboard read/write permission was granted only to verify the copied share link; downloads were accepted to verify the Save page buttons.
- **App:** `http://localhost:3000/` (local static server), tested 17 Dec 2026 (UTC). No saved data at start.
- **Method:** Visible UI only. No app internals or `localStorage` edits were used to complete tasks. A tap is one pointer click/tap on a button, link, tab, summary or input. Typing and scrolling are not taps. Times are scripted active time from the first action to the clear success check; they exclude human reading and thinking time and are **not** a measure of real trader speed.
- **Limits of this browser:** Headless Chromium has 0 speech voices, no dialer, no SMS app and no native share sheet. Call/SMS targets, copied text and disabled read-aloud were checked; real speech, calls and SMS sends were **not** tested.
- **Artifacts:** Script `.test-tools/playtests/r3-market-trader.js`; raw results `.test-tools/playtests/r3-market-trader-result.json`; screenshots listed at the end.
- **Result:** All 12 scripted tasks completed. **No blockers found.** 0 console errors, 0 page errors, 0 external requests, 0 px horizontal overflow.

## Results

| # | Task | Done? | Time (s) | Taps | Notes (exact text / positions) |
|---|------|-------|---:|---:|---|
| 1 | Find how long to dry maize | Yes | 0.03 | 0 | Answer fully above tab bar without scrolling: answer y = 269–361, quick box y = 230–586, tab bar top 573. Text: “Most farmers in the study dried maize in the sun for more than 6 days. [9]”. |
| 2 | Record today's maize price: “Wakulima, Nairobi”, 4,500, 90 kg bag | Yes | 0.59 | 4 | One card. Card y = 208–516, fully above tab bar (573). “MAIZE / Wakulima (Nairobi) / per 90 kg bag / KSh 4,500”. Status “Price saved on this phone.” visible. Market field kept my text; price field cleared; focus moved to “H3: Wakulima (Nairobi)”. |
| 3 | Same-day update maize to 4,700 | Yes | 0.43 | 3 | Still **1 card**: “Wakulima (Nairobi) / per 90 kg bag / KSh 4,700”. Status: **“Today’s price for this market was updated.”** Card was fully visible after auto-scroll. |
| 4 | Add tomato crate 2,800 with optional size “one crate about 20 kg” | Yes | 0.75 | 6 | After choosing Tomatoes + 1 crate, the size field appeared: label “Crate or bucket size (optional)”, placeholder “For example: one crate about 20 kg”, help “Use your own words. No need to weigh it.” 2 cards. Card: “TOMATOES / Wakulima (Nairobi) / per crate / **Size: one crate about 20 kg** / KSh 2,800”. Card y = 185–516, visible. Status “Price saved on this phone.” |
| 5 | Re-enter today's tomato crate at 2,900 **leaving size empty** | Yes | 0.44 | 3 | Size was blank before submit. Still 2 cards. Card shows **“Size: one crate about 20 kg”** and **KSh 2,900** — existing size kept, as intended. Status “Today’s price for this market was updated.” |
| 6 | Add tomato bucket 350 with size blank | Yes | 0.66 | 4 | Size field visible, not required, blank on bucket tap. 3 cards. Card: “TOMATOES / Wakulima (Nairobi) / per bucket / KSh 350”; **no “Size” line**, no forced number. Status “Price saved on this phone.” |
| 7 | Post tomatoes: 6 crates, Wakulima, Nairobi, +254 733 555 111, Mary, today before 6 pm | Yes | 0.98 | 8 | Labels read “Contact name (optional)” (placeholder “For example: Mary”) and “Pickup time (optional)” (placeholder “For example: today before 6 pm”). Card: “Tomatoes / 6 crates / Still available / Wakulima, Nairobi / Ask for: Mary / Pickup: today before 6 pm / Posted 17 Dec 2026 / +254 733 555 111 / Call / SMS / Mark as collected / Remove”. Card y = 141–498 above tab bar 573. Status “Food posted on this phone.” visible. Call `tel:+254733555111`; SMS `sms:+254733555111?body=…` with pre-filled message. Form cleared. |
| 8 | Post second available item: Maize, 1 bag, Peter, tomorrow morning, 0722111333 | Yes | 0.77 | 7 | 2 available cards. Maize card: “Ask for: Peter / Pickup: tomorrow morning / 0722111333”. Status “Food posted on this phone.” |
| 9 | Mark Tomatoes collected; check hidden state, share warning, copied link and SMS list | Yes | 0.78 | 2 | Main list left only **Maize**. “Show collected (1)” shown, `aria-expanded="false"`, collected list hidden. Share box stayed because Maize is available. **Share warning fully visible with the share buttons**: warning y = 298–379, Share button top 389, header bottom 64, tab bar top 573, viewport 640. Copied link decoded to **one item only**: Maize, 1 bag, Wakulima, Nairobi, 0722111333, `a: "Peter"`, `w: "tomorrow morning"`; Tomatoes excluded. Toast: “List link copied. Send it to someone you trust.” SMS body also contained only Maize, Peter, pickup and 0722111333 — no Tomatoes or Mary. |
| 10 | Open collected list, inspect Collected card, restore Tomatoes | Yes | 0.52 | 2 | Toggle changed to “Hide collected (1)”, `aria-expanded="true"`. Collected card: “Tomatoes / 6 crates / **Collected** / Wakulima, Nairobi / Ask for: Mary / Pickup: today before 6 pm / … / **Mark as still available** / Remove”. **0 Call buttons, 0 SMS buttons.** After restore: main list has Maize and Tomatoes, collected section hidden, toast “Marked as still available.” |
| 11 | From bottom of Prices, use sticky language switch; review Kiswahili Prices, Surplus, Save; switch back | Yes | 2.40 | 10 | At max scroll `scrollY = 1711` (of 1711), top bar was `position: sticky`, top 0; English/Kiswahili switch y = 9–55, fully visible. **0 px scroll-up needed**; tapped Kiswahili at the bottom. See Kiswahili review below. Switched back on Save page and returned to Guide. |
| 12 | Open Save page from Guide; check steps; download both files; go back | Yes | 0.98 | 5 | Title “Save this app”; two sections; **9 steps** (5 home-screen + 4 file). Both buttons visible with `download` attribute: “Download Mavuno offline (one file)” and “Download the Android app (APK)”. Real downloads: `mavuno-offline.html` 130,481 bytes, `Mavuno.apk` 78,729 bytes; both SHA-256 hashes matched the files in `download/`. Back button returned to the Guide heading. (Second section needs a scroll at 360 × 640; normal page flow.) |

## Round 3 fixes verified

- **Sticky language switch on every screen:** At the very bottom of the long Prices page (`scrollY 1711`), both language buttons stayed on screen at y = 9–55 without scrolling up. Visible on Guide, Prices, Surplus, Sources, Save page and on the shared/received screen (other personas cover received mode).
- **Optional contact name and pickup time:** Clearly labelled “(optional)”; saved, shown on the card as “Ask for: Mary” / “Pickup: today before 6 pm”, included in the share payload as `a` and `w`, and included in the SMS body.
- **Still available / collected toggle:** “Still available” badge and “Mark as collected” on available cards; collected card hides from the main list by default, sits behind “Show collected (1)”, shows “Collected”, drops Call/SMS, offers “Mark as still available”, and is excluded from both the share link and the SMS whole-list text.
- **Share privacy warning above the buttons:** Fully readable at 360 × 640 when the share buttons are on screen (warning bottom 379 is 10 px above button top 389; header bottom 64). Text: “These buttons share available food only, not collected food or one post. Anyone with the link can see the phone numbers.”
- **Optional crate/bucket size in plain words:** Shown only for crate/bucket, optional, no numbers forced. Example saved: “Size: one crate about 20 kg”. A blank bucket price saved without any Size line. A same-day crate update with the field left empty **kept** the existing size and updated the price to KSh 2,900.
- **Save this app page:** Reachable from the Guide install card and from Sources (“How to save this app”); explains home-screen install and keeping the one-file copy; both download buttons delivered the correct files; back button works.
- **Whole-list sharing accuracy:** Copied list link and SMS text included only the available post; collected post was excluded.

## Kiswahili review (trader)

- No missing translations: 0 empty or untranslated `data-i18n` keys and 0 untranslated placeholders across the Save page and other views checked.
- Prices: “Ubao wa bei za soko”; “Ukubwa wa kreti au ndoo (si lazima)”; help “Tumia maneno yako mwenyewe. Hakuna haja ya kupima.”; placeholder “Kwa mfano: kreti moja takriban kilo 20”; units “Kilo 1 / Gunia la kilo 90 / Kreti 1 / Ndoo 1”; save “Hifadhi bei”. Cards show “kwa kreti”, “Ukubwa: one crate about 20 kg” and “kwa ndoo” — the size value is my typed text and stays as typed.
- Surplus: “Jina la mtu (si lazima)”, “Muda wa kuchukua (si lazima)”, placeholders “Kwa mfano: Mary” / “Kwa mfano: leo kabla ya saa 12 jioni”; status “Bado inapatikana” / “Imechukuliwa”; toggle “Weka kama imechukuliwa” / “Weka kama bado inapatikana”; collected button “Onyesha zilizochukuliwa (1)”. Clear to me.
- Save page: “Hifadhi programu hii”; sections for home screen and file; “Pakua Mavuno bila mtandao (faili moja)” / “Pakua programu ya Android (APK)”; back “Rudi kwenye mwongozo”. Plain and complete.

## Remaining problems / blockers

**Blockers for sb:** none found in this run.

1. **Same-day update card helper still reads “First price for this market…” (minor friction, carried over from Round 2).** After updating maize from 4,500 to 4,700 and a tomato crate from 2,800 to 2,900, the green status correctly said “Today’s price for this market was updated.”, but the card itself still said “First price for this market. Add a price on another day to see the change.” For a trader this wording is slightly odd right after an update; “Only price so far” or an “Updated today” line would be clearer. Not a data bug — one card and the new price were correct.
2. **No same-day history/audit for the replaced price (record-keeping limitation).** Updating today’s maize price left 0 “Past prices” buttons, so 4,500 left no trace. Correct under the one-price-per-day model, but a trader cannot see what was replaced. Still no edit button; a mistake needs Delete and re-entry. Feature request, not a Round 3 blocker.
3. **Read-aloud and phone actions remain unverified on real hardware.** Button “Read aloud” was disabled with “No reading voice found on this phone.” (0 voices). Real spoken English/Kiswahili, real dialler, real SMS and the native share sheet need a physical Android phone check.
4. **Citation chips are the only sub-44 px controls.** 24 citation chips on the Guide measure 36 × 36 px visually (unchanged; CSS tap area was not re-measured here). All other measured controls on Prices, Surplus, Sources and Save are at least 44 px. None blocked a task.

## Errors / layout

- Console errors: **0**. Page errors: **0**. External requests: **0**.
- Horizontal overflow: **0 px** on Guide, Prices, Surplus, Sources and Save page at 360 px.
- Language switch visible on all views; Save page buttons and back button at least 44 px; tab bar stays fixed at the bottom.
- Source list: 9 source cards, 9 links, 1 “How to save this app” entry. Every number/link matched the sources view.
- Network: page-loaded app shell only; downloaded files came from the same local site. No third-party request was made.

## Screenshots

- `reports/playtests/shots/r3-market-trader-01-guide.png` — first screen, drying answer above the fold.
- `reports/playtests/shots/r3-market-trader-04-tomato-crate-size-card.png` — saved tomato crate card with “Size: one crate about 20 kg”.
- `reports/playtests/shots/r3-market-trader-08-share-warning-collected-hidden.png` — Tomatoes marked collected, hidden from list, “Show collected (1)”, privacy warning fully visible above share buttons.
- `reports/playtests/shots/r3-market-trader-10-prices-bottom-sticky-language.png` — bottom of Prices page with sticky language switch on screen.
- `reports/playtests/shots/r3-market-trader-15-save-page-english.png` — “Save this app” page opened from the Guide.

> **Post-Round-3 polish:** after this playtest, four friction items were fixed (opened collected card scrolls into view, toast clears on tab change, price helper now says “Only price so far…”, Save step wording updated and “Downloads” alias added). Download files were rebuilt, so the byte sizes/hashes recorded above are from the pre-polish build. See `round3-polish.md` for the final checks.
