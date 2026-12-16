# Round 2 playtest — Market trader (retest after fixes)

- **Persona:** 41-year-old trader at Wakulima market, Nairobi. Buys and sells maize by the 90 kg bag and tomatoes by the crate. Reads English well and wants fast, accurate entry.
- **Device profile:** Headless Chromium via Playwright, 360 × 640 CSS px, mobile, touch enabled, locale `en-KE`, fresh browser context. No prior storage.
- **App:** `http://localhost:3000/` (local static server). Round 2 run on 16 Dec 2026, 23:06 UTC.
- **Method:** Visible UI only. No app internals or `localStorage` edits were used to complete tasks. A tap is one pointer click/tap on a button, link, tab, summary or input. Typing and scrolling are not taps. Times are scripted active time from the first action to the clear success check; they exclude human reading and decision time and are **not** a measure of real trader speed.
- **Artifacts:** Script `.test-tools/playtests/r2-market-trader.js`; raw results `.test-tools/playtests/r2-market-trader.json`; screenshots `reports/playtests/shots/r2-market-trader-*.png`.
- **Result:** All 7 tasks completed. 0 console errors, 0 page errors, 0 external requests, 0 px horizontal overflow.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|---|---|---:|---:|---|
| 1 | Find how long to dry maize | Yes | 0.03 | 0 | The main answer is fully visible without scrolling at 360 × 640 (answer box y = 340–432; bottom bar starts at y = 573). No taps needed. |
| 2 | Record today's maize price: typed market “Wakulima, Nairobi”, 4,500, 90 kg bag | Yes | 0.57 | 4 | Taps: **Prices** tab, market field, price field, **Save price**. The page auto-scrolled to the new card. Both the green confirmation (“Price saved on this phone.”) and the whole card were in the viewport. Card title was canonicalised to **“Wakulima (Nairobi)”**; price showed **KSh 4,500**, **per 90 kg bag**. Price field cleared; market field kept my text. |
| 3 | Post spare tomatoes: Tomatoes, 6 crates, Wakulima, Nairobi, +254 733 555 111 | Yes | 0.80 | 6 | Taps: **Surplus** tab, 4 fields, **Post food**. The page auto-scrolled to the new card. Confirmation (“Food posted on this phone.”) and the whole card were visible. Card showed food, quantity, place, phone and posted date. Form cleared. |
| 4 | Re-enter today's price using variant “wakulima (nairobi)” at 4,700 | Yes | 0.72 | 4 | Taps: **Prices** tab, market field, price field, **Save price**. Still **1 price card**, not a duplicate. Title stayed **“Wakulima (Nairobi)”** and price became **KSh 4,700**. Confirmation read **“Today’s price for this market was updated.”** and was visible above the card. |
| 5 | Select unit “1 kg”, then switch crop to Tomatoes | Yes | 0.17 | 2 | **1 kg** stayed selected (`aria-pressed="true"`); “1 crate” was not auto-selected. Tomatoes became the selected crop. |
| 6 | Switch to Kiswahili and review Prices screen | Yes | 0.40 | 1 | All Prices UI text, placeholders, notices, units, buttons, cards and tabs switched to Kiswahili. No English UI labels remained (checked visible text and placeholders). |
| 7 | Check read-aloud on maize guide | Checked only | 0.32 | 1 | Button is **disabled**. Note: **“No reading voice found on this phone.”** Browser reported 0 voices. No speech was produced or heard. |

**Switching back to English:** 0.29 s, 1 tap. Heading returned to “Market price board” and the button to “Save price”.

## Exact drying answer shown

Under **“How long to dry maize?”**, the bold main answer was:

> “Most farmers in the study dried maize in the sun for more than 6 days. [9]”

The supporting text below it read:

> “Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound. [2]”

The answer is now split into a short headline answer plus explanation, so the apparent conflict between “no fixed number of days” and “more than 6 days” is easier to read. The headline and both citation chips fit above the bottom bar; the final supporting lines continue below it.

## What changed from Round 1 (market trader)

| Item | Round 1 | Round 2 |
|---|---|---|
| Drying answer position | Below the first screen; one scroll needed | Fully visible on the first screen (headline answer y = 340–432, bottom bar at y = 573). 0 taps. |
| Saved price card | Below the fold after saving; had to scroll | Page auto-scrolls; confirmation and full card are in view. 0.57 s, 4 taps (R1: 0.6 s, 4 taps plus a manual scroll). |
| Saved surplus card | Below the fold after posting; had to scroll | Page auto-scrolls; confirmation and full card are in view. 0.80 s, 6 taps (R1: 0.9 s, 6 taps plus a manual scroll). |
| Market variants | “Wakulima, Nairobi” and “Wakulima (Nairobi)” created two separate cards and split history | Both variants resolve to the canonical card **“Wakulima (Nairobi)”**; only one card exists. |
| Same-day overwrite | Silent; only “Price saved” | Clear message: **“Today’s price for this market was updated.”** |
| Unit choice on crop switch | Reset to the crop default | Explicitly chosen unit (1 kg) stays selected when switching crop. |
| Swahili disclaimer and labels | Understandable but literal phrases | Disclaimer now reads “…Si bei rasmi wala hazijasasishwa moja kwa moja kutoka sokoni.”; label is “Bei (KSh)”; list title is “Bei zilizohifadhiwa kwenye simu hii”. No English leftovers. |
| Language switch location | Top only | **Unchanged.** Still top only. |
| Read-aloud | Disabled in headless; not testable by ear | **Unchanged.** Disabled in headless; not testable by ear. |

## Kiswahili review — Prices screen

No English interface labels remained. Unchanged and expected: language endonyms “English” / “Kiswahili”, currency `KSh`, and typed market text.

| Where | Text shown | Verdict |
|---|---|---|
| Title / lead | “Ubao wa bei za soko” / “Andika bei ya leo. Ona jinsi bei zinavyobadilika kwa siku.” | Clear, natural. |
| Disclaimer | “Bei hapa zimeandikwa na watu kwenye simu hii. Si bei rasmi wala hazijasasishwa moja kwa moja kutoka sokoni.” | Clearer than Round 1 and still means “not official, not live from the market”. |
| Crop / unit labels | “Chagua chakula” (Mahindi / Nyanya), “Bei ya kiasi gani?” (Kilo 1 / Gunia la kilo 90 / Kreti 1 / Ndoo 1) | Understood. “Bei ya kiasi gani?” is slightly literal but not confusing. |
| Unit help | “Kreti au ndoo inaweza kuwa na ukubwa tofauti. Tumia ukubwa huo huo kila unapolinganisha bei.” | Clear and useful warning. |
| Market / price | “Jina la soko” / “Bei (KSh)” | Natural; better than Round 1’s “Bei kwa KSh”. |
| Date / save | “Badilisha tarehe (si lazima)” / “Hifadhi bei” | Clear. |
| List heading | “Bei zilizohifadhiwa kwenye simu hii” | Natural and accurate. |
| Card | “MAHINDI / Wakulima (Nairobi) / kwa gunia la kilo 90 / KSh 4,700 / Bei ya kwanza kwa soko hili. Ongeza bei ya siku nyingine kuona mabadiliko. / Ilisasishwa: 16 Des 2026 / Futa” | Clear. “mabadiliko” and “Ilisasishwa” are understandable. |
| Tabs / brand tag | “Mwongozo / Bei / Ziada / Vyanzo”; “Mahindi na nyanya · Kenya” | Clear and short. |

## Language switch from the bottom of the page

Unchanged friction: the language switch exists only in the top header.

- At the bottom of the Prices page after the tasks: `scrollY = 991`, which was the maximum scroll.
- The language switch was at y = −918 to −870 (off-screen).
- I had to scroll up **about 878 px** (effectively back to the top) before the switch was visible. That is not a tap, but it is a long swipe.
- After switching, the page stayed at the top, so the Swahili content was easy to review.

## Remaining friction and trader judgement

1. **Language switch is still top-only.** From the bottom of a long Prices or Guide page it needs about 878 px of upward scrolling. A shortcut near the bottom bar would help bilingual traders; not a blocker for the pilot.
2. **Read-aloud remains unverified by ear.** Headless Chromium has no voices, so the button is disabled with the exact note above. It needs a real Android phone with a TTS voice. The test confirms only the disabled state and message.
3. **Unit sizes are still not defined.** “1 crate” and “1 bucket” can mean different sizes to different people; the new help line warns about this. For shared price comparison in a real pilot, the unit size (for example the trader’s usual crate) should be clarified.
4. **Same-day update card wording.** After updating today’s price, the card still says “First price for this market. Add a price on another day to see the change.” because only one day exists. The green confirmation above it correctly says the price was updated. The card text is slightly odd immediately after an update; consider “Only price so far” or an “Updated” marker on the card.
5. **History on same-day update.** Replacing today’s price leaves 0 “Past prices” buttons because there is only one date. That is correct for a one-price-per-day model, but the trader cannot see that 4,500 was replaced by 4,700. A same-day audit trail is not required for the pilot, but it is missing for real trading records.
6. **Still missing for a trader’s full workflow:** no edit (mistakes need Delete and re-entry); no grade or variety (for example Grade 1 tomatoes, dry vs green maize); no wholesale vs retail flag; the optional date row is still closed by default (not re-tested in Round 2). These are feature requests, not blockers.
7. **Citation chips on the Guide.** Visual size is 36 × 36 px, with a `::after` inset of −4 px giving a 44 × 44 px tap area. They are the only controls under 44 px. All primary buttons, inputs, tabs and summaries are at least 44 px (tabs are 67 px high). No horizontal overflow at 360 px.

## Layout, errors and links

- Horizontal overflow: **0 px** on Guide, Prices, Surplus and Sources at 360 px.
- Non-citation controls under 44 px: **none**.
- Surplus links on the posted card:
  - Call: `tel:+254733555111`
  - SMS: `sms:+254733555111?body=Hello%2C%20I%20saw%20your%20post%20on%20Mavuno%3A%20Tomatoes%20%E2%80%94%206%20crates%2C%20Wakulima%2C%20Nairobi.`
- Console errors: none. Page errors: none. External requests: none.

## Screenshots

- `reports/playtests/shots/r2-market-trader-01-guide.png` — first screen; drying headline answer visible.
- `reports/playtests/shots/r2-market-trader-02-prices-filled.png` — price form filled before saving.
- `reports/playtests/shots/r2-market-trader-03-price-card-after-save.png` — confirmation and saved card in view after auto-scroll.
- `reports/playtests/shots/r2-market-trader-04-surplus-card-after-post.png` — saved surplus card, Call and SMS buttons, share box.
- `reports/playtests/shots/r2-market-trader-05-updated-card-after-save.png` — same-day update confirmation and updated card.
- `reports/playtests/shots/r2-market-trader-05b-updated-status-message.png` — confirmation message area after scrolling up.
- `reports/playtests/shots/r2-market-trader-06-swahili-prices-top.png` — Swahili Prices screen, top.
- `reports/playtests/shots/r2-market-trader-07-swahili-price-card.png` — Swahili list heading and price card.
- `reports/playtests/shots/r2-market-trader-08-read-aloud.png` — disabled “Read aloud” button and “No reading voice found on this phone.” note.

## Top remaining blockers

1. Language switch is only at the top; about 878 px of upward scrolling from the bottom of the Prices page.
2. Read-aloud still needs a real-phone check with a voice installed; it cannot be verified by ear in headless Chromium.
3. Crate and bucket sizes are not recorded, so shared prices for those units may not be comparable across people; the help text warns users.
4. No edit, grade/variety or same-day history; mistakes require Delete and re-entry, and a replaced same-day price leaves no trace.
