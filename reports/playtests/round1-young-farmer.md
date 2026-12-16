# Round 1 playtest — Young farmer (Nakuru)

- **Persona:** 24-year-old maize and tomato farmer near Nakuru. Uses a smartphone all day, reads English easily, impatient with slow or wordy apps.
- **Device / browser:** 393 × 851 CSS px, mobile, touch, DPR 2, `en-KE`; headless Chromium via Playwright.
- **App:** `http://localhost:3000/` (local server). Run on 16 Dec 2026, 22:54 UTC.
- **Method:** fresh browser context; visible UI only; no app internals or `localStorage` edits to complete tasks. Taps = taps/clicks on controls (buttons, tabs, summaries). Typing via `fill` is not counted; scrolling is not counted. Times are wall-clock scripted action times. They show flow friction (taps, extra controls, scrolls), **not** human reading or thinking time.
- **Result:** all assigned tasks completed. 0 page errors, 0 console errors, 0 external requests, 0 px horizontal overflow at 393 px.
- **Artifacts:** script `.test-tools/playtests/r1-young-farmer.js`; raw results `.test-tools/playtests/r1-young-farmer-result.json`; screenshots in `reports/playtests/shots/r1-young-farmer-*.png`.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|------|-------|----------|------|-------|
| 1 | Find how long to dry maize | Yes | 0.0 | 0 | Answer already visible in the first viewport. No tap or scroll needed. It is under a clear question heading. |
| 2 | Record today's maize price: Nakuru, KSh 4,100, 90 kg bag | Yes | 0.2 | 2 | Maize and 90 kg bag were already selected. Taps: **Prices** tab, **Save price**. Confirmation: "Price saved on this phone. See it below." The saved card was below the fold, so I had to scroll to see it. |
| 3 | Post spare tomatoes: Tomatoes, 4 crates, Naivasha, 0722 111 222 | Yes | 0.2 | 2 | Taps: **Surplus** tab, **Post food**. Typing the four fields is not counted. Confirmation: "Food posted on this phone. It shows below." Card was below the fold; scrolled to confirm. |
| 4 | Record yesterday's maize price: Nakuru, KSh 3,800, 90 kg bag; confirm change over days | Yes | 0.4 | 4 | Found **Change date (optional)** below the price field, opened it, entered 2026-12-15. Taps: **Prices** tab, **Change date (optional)**, **Save price**, **Past prices (2)**. Card showed "↑ Up KSh 300 (7.9%) since 15 Dec 2026" and "Earlier: KSh 3,800 on 15 Dec 2026". History opened with 16 Dec 2026 KSh 4,100 and 15 Dec 2026 KSh 3,800. |
| 5 | Switch to Kiswahili; inspect Guide, Prices, Surplus; switch back | Yes | 0.8 | 4 | Taps: **Kiswahili**, **Mwongozo** tab, **Ziada** tab, **English** (started on Bei/Prices). All UI buttons, labels, notices and placeholders on those screens changed to Kiswahili. Details below. |
| 6 | Find read-aloud on the maize guide | Checked; audio not testable | 0.1 | 1 | One tap to go back to Guide. Button read "Read aloud" and was **disabled** (greyed out). Amber note read: "No reading voice found on this phone." Headless Chromium has no speech voices, so I could not hear or test real speech. |

**Scripted load time:** 897 ms on localhost. This is not a 2G or real-phone measurement.

## Exact drying answer shown

> **How long to dry maize?**
> There is no fixed number of days. In a study in lower eastern Kenya, most farmers dried maize in the sun for more than 6 days. [9] Weather and how wet the maize is change the time. Maize is ready when it has 13% moisture or less. [1] Check it; do not count days only.

The answer was directly under the "MAIZE" card title and the short warning about aflatoxin. It was fully in view before scrolling.

## Where I got stuck

No task was blocked. Two small speed bumps:

1. **Saved cards are below the fold.** After saving a price and after posting food, the page stays around the form. The green confirmation is clear and says the item is "below", but I still had to scroll to check the card. A quick inline summary or moving focus to the new card would save that scroll.
2. **Back-dating is folded away.** To enter yesterday's price, I had to notice the collapsed "Change date (optional)" row under the price field. Once opened, it was one tap and clear. It was not obvious at first glance that recording an earlier day was possible.

## What I misunderstood

- Nothing in the English task flow. Labels matched what I expected, and the change line was unambiguous.
- **"1 crate" has no size.** I did not need to record a tomato price, but when choosing units I noticed "1 crate" says nothing about size. If two people use different crate sizes, their tomato prices are not comparable. A short hint (for example "use your own crate; write the size if you can") would help.
- I briefly looked for the new price only inside the form; it was under the form in the list.

## Read-aloud state

- Button label: `Read aloud` (maize card).
- Enabled: **No**.
- Visible note: `No reading voice found on this phone.`
- I did not hear any speech. This run cannot confirm that real speech works on a phone with an English or Kiswahili voice.

## Kiswahili completeness

No business UI label remained in English on Guide, Prices or Surplus. What I saw:

- **Guide:** "Kausha na kuhifadhi chakula"; "Sakinisha Mavuno kwenye simu yako"; "Mahindi: kausha vizuri, kisha hifadhi"; "Huchukua siku ngapi kukausha mahindi?"; "Soma kwa sauti"; tabs "Mwongozo / Bei / Ziada / Vyanzo".
- **Prices:** "Ubao wa bei za soko"; full Swahili disclaimer; "Ongeza bei ya leo"; "Mahindi / Nyanya"; "Kilo 1 / Gunia la kilo 90 / Kreti 1 / Ndoo 1"; "Jina la soko"; "Bei kwa KSh"; "Badilisha tarehe (si lazima)"; "Hifadhi bei"; card: "kwa gunia la kilo 90", "Imepanda KSh 300 (7.9%) tangu 15 Des 2026", "Awali: KSh 3,800 tarehe 15 Des 2026", "Ficha bei za awali", "Futa".
- **Surplus:** "Ubao wa chakula cha ziada"; "Tangaza chakula cha ziada"; "Chakula gani? / Kiasi gani? / Wapi? / Namba ya simu"; "Shiriki orodha"; "Tuma orodha kwa SMS"; card: "Piga simu", "SMS", "Ondoa".

Allowed unchanged text: brand `Mavuno`, language names `English` / `Kiswahili`, `KSh`, `SMS`, and my own typed entries (`Nakuru`, `Tomatoes`, `4 crates`, `Naivasha`), which are data rather than UI labels. The date field uses the browser's own picker.

Wording and layout notes:

- Disclaimer phrase "Si bei rasmi wala bei za moja kwa moja za soko." is understandable but sounds literal. "Si bei rasmi wala hazijasasishwa moja kwa moja kutoka sokoni." sounds more natural.
- Technical loanwords stay in the guide: `aflatoxin`, `hermetic`, `13%`, `18%`. They are accurate and sourced, but a low-confidence reader would need the read-aloud or a simpler gloss.
- In Kiswahili, "Tayari bila mtandao" wraps onto its own line under the brand at 393 px, so the header is taller than in English. Nothing is cut off and it did not block me.

## UX issues and friction

1. **Saved card off-screen after submit (minor).** Price and surplus forms both need a scroll to verify the new card. Success message reduces the risk of double-posting.
2. **Optional date hidden in a collapsed row (minor).** Fine once found; slower than a visible "Today / Earlier" choice would be.
3. **Undefined tomato crate size (product risk).** "1 crate" can mean different sizes to different people, which weakens price comparison.
4. **Swahili header wraps (cosmetic).** The offline pill moves to a second line and adds header height in Kiswahili.
5. **Source number chips are 34 × 34 px.** All 22 citation buttons on the Guide are below the 44 px touch guideline. Primary buttons, tabs and inputs were all ≥ 48 px. The chips are secondary; I did not need them, but a less confident user might tap the wrong number.
6. **No overflow or cut-off text at 393 px.** Buttons and fields were easy to hit. No runtime errors or external network requests.
7. **Install card before the guide.** It takes some space above the maize card, but the quick answer was still fully visible in the first viewport, so this did not cost me a scroll.

## Screenshots

- `reports/playtests/shots/r1-young-farmer-01-guide.png` — Guide, English, first screen
- `reports/playtests/shots/r1-young-farmer-02-price-saved.png` — price saved, card below the form
- `reports/playtests/shots/r1-young-farmer-03-price-change-history.png` — two-day change line and past prices
- `reports/playtests/shots/r1-young-farmer-04-surplus-posted.png` — surplus card with Call / SMS
- `reports/playtests/shots/r1-young-farmer-05-sw-guide.png` — Guide in Kiswahili
- `reports/playtests/shots/r1-young-farmer-06-sw-prices.png` — Prices in Kiswahili, top of form
- `reports/playtests/shots/r1-young-farmer-07-sw-price-card.png` — translated price card and history
- `reports/playtests/shots/r1-young-farmer-08-sw-surplus.png` — Surplus in Kiswahili
- `reports/playtests/shots/r1-young-farmer-09-readaloud.png` — disabled Read aloud button and note
