# Round 3 playtest — Charity worker (shared list, received view)

- **Date:** 17 Dec 2026 (East Africa local time; app shows 17 Dec for posts made after midnight)
- **Persona:** 29-year-old charity worker in Nairobi who links surplus food to families. Android phone (360×740), reads English well.
- **Setup:** Playwright headless Chromium, fresh browser context per scenario. Main run: 360×740, `isMobile: true`, `hasTouch: true`, locale `en-KE`; clipboard read/write granted only to verify copied links. Extra fresh contexts: 320×568 English and 320×568 Kiswahili. Shared link from `.test-tools/shared-link-r3.txt` (contact Mary Wanjiku, pickup “Today before 6 pm”).
- **What this browser cannot do:** Headless Chromium has 0 speech voices, no dialer, no SMS app and no native Web Share sheet. Call/SMS hrefs and the clipboard fallback were checked; real calls, SMS sending, native share and speech were not.
- **Method:** Visible UI only (no app internals or localStorage edits to complete tasks). A tap is a click/tap on a button, link, tab, summary or field. Typing and scrolling are not taps. Times are scripted wall-clock action times, not human reading time.
- **Artifacts:** `.test-tools/playtests/r3-charity-worker.js`, `.test-tools/playtests/r3-charity-worker-result.json`. All 19 assertion groups passed; raw `assertions` list is empty.

## Results

| # | Task | Done? | Time (s) | Taps | Evidence |
|---|---|---|---:|---:|---|
| 0 | Arrive from shared link (360×740) | Observed | n/a | 0 | Surplus tab, received mode. Banner “Shared with you. Posts with a blue label came from someone else.” Post-own button **fully visible** at y=151–205 (banner ends 143, tab bar starts 673). Shared card y=217–574, fully above tab bar. Toast: “Food posts added from a shared list: 1”. Hash cleared. |
| 1 | Switch language from bottom of received view and back | Yes | 0.5 | 2 | Scrolled to bottom (scrollY 203 = max); sticky top bar at y=0, language switch at y=6–58. Swahili received view read correctly; switched back to English. |
| 2 | Mark shared post collected, inspect collected, restore | Yes | 1.0 | 3 | Available cards 0; message “No food available now. Collected food is hidden. Tap “Show collected” to see it.” “Show collected (1)”; collected list hidden by default; share controls hidden. Opened list: “Collected”, no Call/SMS, “Mark as still available”. Restored to 1 available card, share controls back. |
| 3 | Tap “Post your own spare food” | Yes | 0.4 | 1 | Received layout switched to form; button hidden; focus on `surplusFood`; banner still shown. |
| 4 | Post own food through that form (Tomatoes, 10 kg, Kisumu, 0733 777 888, Charity desk, Today 4 pm) | Yes | 0.5 | 1 | Status “Food posted on this phone.” 2 cards. New card y=191–549 (tab bar 673), focus on heading. Card shows “Ask for: Charity desk”, “Pickup: Today 4 pm”, “Still available”. Typing not counted. |
| 5 | Mark own post collected; check share warning and copied payload | Yes | 1.0 | 2 | Own card hidden; 1 available card (shared); “Show collected (1)”, collected list still hidden. Warning y=399–479, buttons y=489–543 (header ends 64, tab bar 673): fully visible together. Toast “List link copied. Send it to someone you trust.” Clipboard link 242 chars, payload only Mary Wanjiku’s post with `a` and `w`; no Charity desk/0733 leaked. |
| 6 | Inspect own collected card, restore; reverse test (shared collected, own shared) | Yes | n/a | 4 | Own collected card: “Collected”, no Call/SMS, “Mark as still available”. Reverse: marking shared collected leaves own post; copied payload has 1 post with `a: Charity desk`, `w: Today 4 pm`; no Mary/Kawangware. Restored both (2 available cards). |
| 7 | Sticky language switch at bottom of Surplus and Prices (360) | Yes | 0.4 / 0.8 | 2 / 2 | Surplus bottom scrollY 1639: top bar y=0, switch y=6–58; Swahili heading, tabs, cards, warning correct. Prices bottom scrollY 587: switch visible; heading “Ubao wa bei za soko”, save button “Hifadhi bei”; back to English. |
| 8 | 320×568 English: received view; open form and post | Yes | 0.8 | 2 | Arrival: post-own y=147–201, banner 78–139, card 213–571, tab bar 501 — button fully visible at scrollY 0. Form opened (focus `surplusFood`, zero overflow), fill/post worked; card y=105–463 above tab bar 501 after auto-scroll. |
| 9 | 320×568 Kiswahili: received view | Observed | n/a | 1 | After tapping Kiswahili: post-own “Tangaza chakula chako cha ziada” y=147–201 above tab bar 501; banner “Imelekezwa kwako. Yenye lebo ya bluu ni ya mtu mwingine.”; “Bado inapatikana”; “Muulize: Mary Wanjiku”; “Kuchukua: Today before 6 pm”; no untranslated UI keys; 0 px overflow. |
| 10 | Save page from Guide: steps, buttons, real downloads, back | Yes | 1.0 | 4 | 5 home-screen steps + iPhone note; 4 file steps; both buttons visible. Downloaded `mavuno-offline.html` (130,481 bytes) and `Mavuno.apk` (78,729 bytes); both matched repo SHA-256; APK not run. Back returned to Guide. |
| 11 | Sources: 9 cards, Save entry opens Save page, back | Yes | 0.9 | 3 | 9 source cards, 9 links, all `https://`; “How to save this app” works; back button returns to Guide. 0 px overflow. |
| 12 | Read-aloud | Checked only | n/a | 0 | Button disabled; label “Read aloud”; note “No reading voice found on this phone.”; 0 voices. Audio not testable here. |

## Round 3 fixes verified

- **“Post your own spare food” is above the fold on arrival.** 360×740: y=151–205, between banner (ends 143) and shared card (starts 217), clear of tab bar (starts 673). 320×568: y=147–201, clear of tab bar (starts 501), in both English and Kiswahili. Tapping it hides the button, reveals the form and focuses “What food?”.
- **Contact name, pickup time and status.** Shared card shows “Ask for: Mary Wanjiku”, “Pickup: Today before 6 pm”, “Shared with you” and “Still available”. Own post shows “Ask for: Charity desk”, “Pickup: Today 4 pm”.
- **Collected items hidden by default.** After marking either post collected, it disappears from the main list, the toggle reads “Show collected (1)”, the collected card stays hidden until tapped, and share controls hide when nothing is available. Collected cards show “Collected”, have no Call/SMS buttons, and offer “Mark as still available”.
- **Share warning and payload.** Warning sits directly above the buttons and is fully visible with them at 360×740: “These buttons share available food only, not collected food or one post. Anyone with the link can see the phone numbers.” Copied links included only available posts and carried contact (`a`) and pickup (`w`) keys; collected posts were excluded in both directions.
- **Language switch reachable everywhere.** Sticky single-row top bar keeps English/Kiswahili at y=6–58 when scrolled 203 px (received view), 1639 px (own Surplus list) and 587 px (Prices). Swahili received banner is now short and not repetitive (“Imelekezwa kwako. Yenye lebo ya bluu ni ya mtu mwingine.”); phrase appears once. All tabs, cards, warnings and Price labels translated; user-typed “Today before 6 pm” stayed as typed, as expected.
- **Save page and real downloads.** Two clear routes (home-screen install and one-file download), 9 numbered steps, expected filename, bytes and hash for both files. The page swaps to a file-only note when opened from the offline file (verified separately by the main tester).

## Remaining problems / friction (no blockers)

1. **Arrival toast briefly covers the shared banner (minor).** For about 5.5 s the dark toast sits over the banner: at 360 it hides the first banner line; at 320 it wraps to two lines and hides the banner almost completely. “Post your own spare food” and the shared card remain visible, and the banner appears once the toast fades. Screenshots 01 and 03.
2. **Share toast overlaps the card above (minor).** At the scrolled share position, “List link copied…” covers the top of the card above (screenshot 02). It does not cover the privacy warning, share buttons, or the newly posted card at the moment shown.
3. **At 320×568 the shared card needs a short scroll for Call/SMS.** Card bottom is 571 (English) / 613 (Kiswahili) against tab bar at 501; in Kiswahili Call/SMS are partly under the tab bar on first paint (screenshot 04). Post-own stays fully visible, so this is normal scrolling, not a blocker.
4. **“Back to the guide” from Sources goes to Guide, not back to Sources.** Label is accurate, so not confusing.
5. **Not testable here:** real English/Kiswahili speech output, dialer, SMS send, native Web Share sheet, and installation on a physical phone. Call/SMS link targets only were checked (`tel:0712345678`; SMS body prefilled). Share ran through the clipboard fallback because `navigator.share` does not exist in headless Chromium.

## Errors and layout

- Page errors: 0. Console errors: 0. External requests: 0. Hash cleared on arrival in all three contexts.
- Horizontal overflow: 0 px at 360 arrival, own post, Save page and Sources; 0 px at 320 English (arrival/form/post) and 320 Kiswahili arrival.
- Untranslated interface keys in Kiswahili: 0 (received arrival, own Surplus list, Prices, 320 received).

## Screenshots

- `reports/playtests/shots/r3-charity-worker-01-arrival-360.png` — arrival at 360×740; post-own button fully visible; toast over banner.
- `reports/playtests/shots/r3-charity-worker-02-collected-share-360.png` — own post collected (hidden), “Show collected (1)”, warning and share buttons visible, share toast.
- `reports/playtests/shots/r3-charity-worker-03-arrival-320-en.png` — 320×568 English arrival; post-own button visible above tab bar.
- `reports/playtests/shots/r3-charity-worker-04-arrival-320-sw.png` — 320×568 Kiswahili arrival; translated banner, button and card.
- `reports/playtests/shots/r3-charity-worker-05-save-page-360.png` — “Save this app” page with home-screen steps and start of file steps.

> **Post-Round-3 polish:** after this playtest, four friction items were fixed (opened collected card scrolls into view, toast clears on tab change, price helper now says “Only price so far…”, Save step wording updated and “Downloads” alias added). Download files were rebuilt, so the byte sizes/hashes recorded above are from the pre-polish build. See `round3-polish.md` for the final checks.
