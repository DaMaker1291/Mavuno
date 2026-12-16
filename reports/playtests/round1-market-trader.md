# Round 1 playtest: Market trader

- **Persona:** 41-year-old trader at Wakulima market, Nairobi. Buys and sells maize by the 90 kg bag and tomatoes by the crate. Reads English well. Mid-range Android phone.
- **Device simulation:** 360 × 640, mobile, touch enabled, English (`en-KE`), fresh browser context.
- **URL:** `http://localhost:3000/`
- **Date:** 16 December 2026
- **Method:** Headless Chromium with touch taps. Times are scripted active time (seconds, 1 decimal) and exclude human reading/deciding time. Taps count clicks/taps on buttons, links, inputs, summaries and tabs; typing and scrolling are not taps. Playwright's `scrollIntoView` was used for scrolling. Read-aloud could not be heard because headless Chromium exposes 0 voices.
- **Script:** `.test-tools/playtests/r1-market-trader.js` and `.test-tools/playtests/r1-market-trader-extra.js`
- **Raw results:** `.test-tools/playtests/r1-market-trader.json`, `.test-tools/playtests/r1-market-trader-extra.json`

## Results

| Task | Done? | Time (s) | Taps | Notes |
|---|---|---|---|---|
| 1. Find how long to dry maize | Yes | 0.1 | 0 | Answer is not on the first screen. The quick-answer box starts at y = 574 on a 640 px screen, under the fixed bottom bar. One scroll reveals it. No taps needed. |
| 2. Record today's maize price (Wakulima, Nairobi, 4,500, 90 kg bag) | Yes | 0.6 | 4 | Prices tab → Market field → Price field → Save. Defaults were already Maize, 90 kg bag and today's date. Card saved correctly. The saved card is **not in the viewport** after saving; I had to scroll down to see it. |
| 3. Post spare tomatoes (Tomatoes, 6 crates, Wakulima, Nairobi, +254 733 555 111) | Yes | 0.9 | 6 | Surplus tab → 4 fields → Post. Card saved correctly. The post card is **not in the viewport** after posting; I had to scroll down. Call and SMS links use the right number. |
| 4. Switch to Kiswahili and review Prices | Yes | 1.1 | 3 | After task 3 the page was at y = 967, so I had to scroll back to the top to reach the language switch. 1 tap Kiswahili, 1 tap Prices tab, 1 tap English. No English UI labels left; layout clean. |
| 5. Read-aloud state | n/a | 0.3 | 1 | Button is **disabled**. Exact note: “No reading voice found on this phone.” Browser exposed 0 voices. Could not test real speech. |
| 6. Trader judgement | n/a | n/a | n/a | Useful for fast daily entry, but market-name variants split price history and some feedback is below the fold. Details below. |

## Exact drying answer shown

> **How long to dry maize?**
> There is no fixed number of days. In a study in lower eastern Kenya, most farmers dried maize in the sun for more than 6 days. [9] Weather and how wet the maize is change the time. Maize is ready when it has 13% moisture or less. [1] Check it; do not count days only.

## Where I got stuck / friction

1. **Saved cards are below the fold at 360 × 640.** After saving a price, the success message says “See it below”, but the price card is off-screen. After posting food, the post card and the Call/SMS buttons are off-screen. The success messages are clear enough to know it saved, but a trader checking the result has to scroll.
2. **Language switch is at the top only.** After posting, the header was 967 px above the viewport. There is no language control in the bottom bar. Scroll-to-top is needed before switching language.
3. **Drying answer is hidden behind the first-screen furniture.** At 360 × 640 the header, page title, intro and install card use the full first screen; the quick answer begins under the fixed bottom bar. One scroll is needed. No tap is needed, so it is discoverable, but not instant.
4. **Market names are not anchored.** The suggestion list has “Wakulima (Nairobi)”, but I typed “Wakulima, Nairobi”. A follow-up check confirmed that saving “Wakulima, Nairobi” (4,500) and “Wakulima (Nairobi)” (4,600) creates **two separate price cards**. Prices on different days will not show a change if the name is typed differently. This is the biggest practical flaw for a trader.
5. **Same-day re-entry overwrites without saying so.** In the follow-up check, saving “wakulima, nairobi” at 4,700 on the same day replaced the existing 4,500 card (still 2 cards total, not 3). It also changed the displayed name to lowercase. The confirmation only says “Price saved”. It would be clearer to say that today’s price for this market was updated.
6. **Changing crop resets the unit.** Choosing Tomatoes automatically switches to “1 crate”; choosing Maize switches back to “90 kg bag”. This is a sensible default, but if I select “1 kg” and then switch crop, my unit choice is lost. I would expect the unit to stay unless I change it.
7. **Date entry is hidden under a closed “Change date (optional)” row.** I only noticed it because I was reviewing the screen. A trader catching up on yesterday’s notebook price may miss it.
8. **No cut-off text or overflow.** The Prices screen had 0 px horizontal overflow at 360 px. All visible controls were at least 48 px high (tabs 66 px, segmented buttons 52 px, inputs 54 px, Save 54 px, Delete 48 px). Placeholders fitted.

## What I misunderstood or questioned

- **Unit sizes are not defined.** “1 crate” and “1 bucket” can be different sizes in different hands. For my own entries this is fine; if prices are compared or shared between people, a crate or bucket price is ambiguous. The card does show the unit clearly, which helps.
- **“Price for what amount?” is clear**, and the default unit for maize matched how I sell (90 kg bag).
- **No grade or variety.** I cannot record Grade 1 vs Grade 2 tomatoes or dry vs green maize. Not required for a first version, but I would want it before using this for real buying decisions.
- **Read-aloud note is clear.** I understood the button was disabled because the browser has no reading voice; I did not expect it to work.
- **No login or official-data confusion.** The warning “Prices here are entered by people on this phone. They are not official or live market prices.” is clear and visible before the form.

## Kiswahili review (Prices screen)

No English interface labels remained after switching. The only English text was the language endonym “English”, the currency “KSh”, and my own market name “Wakulima, Nairobi”. All tabs, headings, warning, form labels, units, buttons, placeholders and list text were in Kiswahili. The disclaimer still makes sense: “Bei hapa zimeandikwa na watu kwenye simu hii. Si bei rasmi wala bei za moja kwa moja za soko.”

| Where | Text shown | Verdict |
|---|---|---|
| Title / lead | “Ubao wa bei za soko” / “Andika bei ya leo. Ona jinsi bei zinavyobadilika kwa siku.” | Clear, natural. |
| Disclaimer | “Bei hapa zimeandikwa na watu kwenye simu hii. Si bei rasmi wala bei za moja kwa moja za soko.” | Makes sense. “bei za moja kwa moja” is understandable as live prices. |
| Crop / unit labels | “Chagua chakula”, “Bei ya kiasi gani?”, “Mahindi”, “Nyanya”, “Kilo 1”, “Gunia la kilo 90”, “Kreti 1”, “Ndoo 1” | Clear; market words a Kenyan trader uses. |
| Market / price labels | “Jina la soko”, “Bei kwa KSh” | Understandable, but “Bei kwa KSh” is slightly stiff. A trader would more likely say “Bei (KSh)” or “Bei kwa shilingi”. |
| Date / save | “Badilisha tarehe (si lazima)”, “Tarehe”, “Hifadhi bei” | Clear. |
| List | “Bei zilizo kwenye simu hii”, “Bei ya kwanza kwa soko hili na kiasi hiki. Ongeza bei ya siku nyingine kuona mabadiliko.”, “Ilisasishwa: 16 Des 2026”, “Futa” | Understood. “Bei zilizohifadhiwa kwenye simu hii” would be a little clearer than “Bei zilizo kwenye simu hii”. “Futa” is fine for deleting a price. |
| Tabs / header | “Mwongozo”, “Bei”, “Ziada”, “Vyanzo”, “Mahindi na nyanya · Kenya”, “Tayari bila mtandao” | Clear and short. |

No wording in the Swahili Prices screen would stop me from entering a price.

## Trader judgement on the price board

**Right things asked:** food, unit, market, price in KSh, and optional date. The card repeats crop, market, unit and price in a clean hierarchy. The “not official” warning is unmissable. Defaulting to Maize + 90 kg bag + today makes routine entry quick: 4 taps including opening the tab.

**Missing or risky for real trading use:**
- Market-name variants split the history (confirmed). Use fixed suggestions that match typed names, or normalise punctuation/aliases so “Wakulima, Nairobi” and “Wakulima (Nairobi)” are the same market.
- A crate/bucket size is not recorded. For a shared board, “per crate” can mislead if one person means 35 kg and another means a smaller crate.
- No edit button; mistakes need Delete and re-entry. Same-day resubmission silently replaces.
- No grade/variety or wholesale-vs-retail flag.
- The “change over days” view only becomes useful after a second day's entry; the optional date row is easy to miss, so the first screen gives no hint of how a trend will look.

## Read-aloud

- Button label: “Read aloud”
- State: disabled (`disabled` attribute present)
- Note shown: “No reading voice found on this phone.”
- Voices reported by browser: 0
- I could not hear or judge the spoken output.

## Screenshots

- `reports/playtests/shots/r1-market-trader-01-guide.png` — maize quick answer
- `reports/playtests/shots/r1-market-trader-02-prices-filled.png` — price form filled
- `reports/playtests/shots/r1-market-trader-03-price-card.png` — saved price card (after scrolling)
- `reports/playtests/shots/r1-market-trader-04-surplus-card.png` — saved surplus post (after scrolling)
- `reports/playtests/shots/r1-market-trader-05-prices-sw.png` — Kiswahili Prices screen (top)
- `reports/playtests/shots/r1-market-trader-06-price-card-sw.png` — Kiswahili price card
- `reports/playtests/shots/r1-market-trader-07-read-aloud.png` — read-aloud disabled note

## Errors

No console errors and no page errors during the run.
