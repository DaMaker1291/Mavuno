# Round 2 playtest — Young farmer (Nakuru)

- **Persona:** 24-year-old maize and tomato farmer near Nakuru. Uses a smartphone all day, reads English easily, impatient with slow or wordy apps.
- **Device / browser:** 393 × 851 CSS px, mobile, touch, DPR 2, `en-KE`; headless Chromium via Playwright. Fresh browser context.
- **App:** `http://localhost:3000/` (local server), tested 16 Dec 2026, 23:06 UTC. Local scripted load time 785 ms.
- **Method:** Visible UI only. Times are scripted wall-clock action times from first action to the success check; they exclude human reading and thinking time. Taps = clicks/taps on buttons, links, tabs, inputs or summaries. Typing via `fill` and scrolling are not counted as taps. Empty scripted times are not human speeds.
- **Artifacts:** script `.test-tools/playtests/r2-young-farmer.js`; raw results `.test-tools/playtests/r2-young-farmer-result.json`; screenshots `reports/playtests/shots/r2-young-farmer-*.png`.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|------|-------|----------|------|-------|
| 1 | Find how long to dry maize | Yes | 0.01 | 0 | Main answer and bite-test fallback are fully visible in the first viewport. No scroll or tap needed. |
| 2 | Record today's maize price: Nakuru, KSh 4,100, 90 kg bag | Yes | 0.14 | 2 | Taps: **Prices** tab, **Save price**. The app auto-scrolled to the new card. Status: “Price saved on this phone.” Card fully in view; focus moved to the **Nakuru** heading. |
| 3 | Post spare tomatoes: Tomatoes, 4 crates, Naivasha, 0722 111 222 | Yes | 0.20 | 2 | Taps: **Surplus** tab, **Post food**. The app auto-scrolled to the new card. Status: “Food posted on this phone.” Card fully in view; focus moved to **Tomatoes**. Call and SMS links are correct. |
| 4 | Record yesterday's maize price: Nakuru, KSh 3,800, 90 kg bag; confirm change over days | Yes | 0.18 | 3 | Taps: **Prices** tab, **Change date (optional)** summary, **Save price**. Change line: “↑ Up KSh 300 (7.9%) since 15 Dec 2026”. Card fully in view. Opening **Past prices (2)** added 1 tap and 0.12 s; history showed 16 Dec KSh 4,100 and 15 Dec KSh 3,800. |
| 5 | Switch to Kiswahili; inspect Guide, Prices, Surplus; switch back | Yes | 1.22 | 5 | Taps included an extra **Bei** tab to capture a screenshot, so 5 vs 4 in Round 1. No business UI labels left in English. Switched back to English successfully. |
| 6 | Read-aloud on maize guide | Checked; audio not testable | 0.38 | 1 | Button disabled, note: “No reading voice found on this phone.” Browser exposed 0 voices. No speech tested or heard. |
| 7 | Check tomato crate-size hint | Yes | 0.29 | 2 | Hint is visible in the first Prices viewport and stays visible after choosing **Tomatoes** (default unit changes to **1 crate**). |

## Exact drying answer shown

**How long to dry maize?**

> “Most farmers in the study dried maize in the sun for more than 6 days. [9]”

> “Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound. [2]”

The first viewport showed the whole quick box: quick box top 303 px, bottom 633 px; answer line top 343 px, bottom 435 px; bottom bar starts at 784 px. The install card is now below the guide cards, and the old guide lead paragraph was removed.

## Comparison with Round 1 (same persona and tasks)

| Task | Round 1 | Round 2 | Change |
|------|---------|---------|--------|
| 1. Drying answer | Answer visible, 0.0 s, 0 taps | Answer visible with bite-test fallback, 0.01 s, 0 taps | Clearer answer, shorter first screen; still instant. |
| 2. Record price | 0.2 s, 2 taps; saved card was below the fold, needed scroll | 0.14 s, 2 taps; app scrolls to card, card fully in view, focus on heading | Fixed. |
| 3. Post tomatoes | 0.2 s, 2 taps; saved card was below the fold, needed scroll | 0.20 s, 2 taps; app scrolls to card, card fully in view, focus on heading | Fixed. |
| 4. Price change over days | 0.4 s, 4 taps including opening history | 0.18 s, 3 taps to see change line; 4 taps / 0.30 s including history | Slightly quicker; change line is immediately visible. |
| 5. Kiswahili | All translated; 0.8 s, 4 taps | All translated; 1.22 s, 5 taps (one extra tab tap for a screenshot) | Still complete; no untranslated labels found. |
| 6. Read-aloud | Disabled with note; no voices | Disabled with note; no voices | Unchanged; real speech still not verified. |

## Auto-scroll and feedback checks

- **Price save:** after saving, page scrolled to y = 737. Card top 442 px, bottom 727 px, bottom bar top 784 px. Focus was on `H3: Nakuru`. Status message was visible above the list: “Price saved on this phone.”
- **Surplus post:** after posting, page scrolled to y = 741. Card top 288 px, bottom 563 px, bottom bar top 784 px. Focus was on `H3: Tomatoes`. Status: “Food posted on this phone.”
- **Yesterday's price:** after saving, card top 444 px, bottom 727 px; status “Price saved on this phone.” The optional date control was closed before use (`detailsOpenBefore: false`), opened with one tap, then closed again after saving.

## Kiswahili review

No UI label, button, notice, placeholder, help text or error text that should be translated stayed in English. Allowed unchanged text: brand **Mavuno**, language names **English** / **Kiswahili**, **KSh**, **SMS**, source titles, and my typed data (`Nakuru`, `Tomatoes`, `4 crates`, `Naivasha`, `0722 111 222`).

What I saw:

- **Guide:** “Kausha na kuhifadhi chakula”; quick box “Siku ngapi kukausha?”; answer “Wakulima wengi katika utafiti walikausha mahindi jua kwa zaidi ya siku 6. [9]”; bite test “Huna kipimo cha unyevu? Ng’ata punje…”; “Soma kwa sauti”; tabs “Mwongozo / Bei / Ziada / Vyanzo”.
- **Prices:** “Ubao wa bei za soko”; disclaimer “Bei hapa zimeandikwa na watu kwenye simu hii. Si bei rasmi wala hazijasasishwa moja kwa moja kutoka sokoni.”; labels “Chagua chakula / Bei ya kiasi gani? / Jina la soko / Bei (KSh) / Tarehe”; units “Kilo 1 / Gunia la kilo 90 / Kreti 1 / Ndoo 1”; hint “Kreti au ndoo inaweza kuwa na ukubwa tofauti. Tumia ukubwa huo huo kila unapolinganisha bei.”; button “Hifadhi bei”; list title “Bei zilizohifadhiwa kwenye simu hii”; card “kwa gunia la kilo 90”, “↑ Imepanda KSh 300 (7.9%) tangu 15 Des 2026”, “Awali: KSh 3,800 tarehe 15 Des 2026”, “Ficha bei za awali”, “Futa”.
- **Surplus:** “Ubao wa chakula cha ziada”; notice “Hakuna akaunti. Machapisho yanabaki kwenye simu hii. Shiriki orodha ili wengine waione.”; form labels “Chakula gani? / Kiasi gani? / Wapi? / Namba ya simu”; placeholders “Kwa mfano: nyanya / kreti 3 / Kawangware / 0712 345 678”; buttons “Tangaza chakula / Piga simu / SMS / Ondoa”; share buttons “Shiriki orodha yote” and “Tuma orodha yote kwa SMS”; help “Vifungo hivi vinashiriki orodha yote, si chapisho moja. Yeyote mwenye kiungo anaweza kuona namba za simu.”; card “Imetangazwa 16 Des 2026”.

The shorter Swahili disclaimer now reads naturally to me. No awkward Swahili wording blocked me. One note: clicking **Kiswahili** while deep in a page still needs a scroll back to the top first; that did not change from Round 1.

## Read-aloud

- Button label: `Read aloud`; **disabled**.
- Visible note: `No reading voice found on this phone.`
- Browser reported `speechSynthesis` present but 0 voices. I could not hear or judge real speech. The button state and note are honest for this device.

## Tomato crate-size hint

- Visible in the first Prices viewport (even before the user taps Tomatoes): “A crate or bucket can be a different size. Use the same size each time you compare prices.”
- After tapping **Tomatoes**, selected crop is `Tomatoes`, default unit is `1 crate`, and the hint is still visible. Useful clarification, though the app still does not record an actual crate weight, so two users with different crate sizes can still record different things under the same unit label.

## Remaining friction and issues

1. **Read-aloud is unverified on real speech.** Headless Chromium has no voices, so only the disabled state and note were tested. A real Android phone with an English or Swahili voice is still needed.
2. **Citation chips are small visually.** All 24 guide citation chips measured 36 × 36 px (below the 44 px touch guideline), even though their tap area is extended to 44 × 44 px by a CSS `::after { inset: -4px }`. Primary buttons, tabs, inputs and other controls are ≥ 48 px. None of the 24 chips blocked any task.
3. **Optional date is still folded away.** To back-date yesterday's price I still had to notice and open **Change date (optional)**. It took 1 extra tap. The first-price helper now says “Add a price on another day to see the change”, which helps, but the date control itself is still easy to miss.
4. **History row partly below the fold.** With the history open after auto-scroll, the 16 Dec row was visible but the 15 Dec row sat partly behind the fixed bottom bar at 393 × 851; one small scroll shows it. Not a blocker.
5. **Cosmetic heading wrap at 393 px.** “Maize: dry it well, then store it” leaves the final word “it” alone on a second line at 393 px; at 320 px it broke more evenly. Not confusing.
6. **Crate/bucket size is still not recorded.** The hint is visible and useful, but the underlying comparability risk remains.
7. **Language switch is still at the top only.** After saving deep in a list, changing language needs a scroll to the top (same as Round 1).

## Layout and technical audit

- Horizontal overflow: 0 px on Guide, Prices, Surplus and Sources at 393 px.
- Primary controls: all ≥ 48 px; the only sub-44 px items are the 24 inline citation chips (36 px visual, 44 px hit area as above).
- Page errors: 0. Console errors: 0. External requests: 0.
- Service worker controlling the page and cache `mavuno-v3` present.

## Screenshots

- `reports/playtests/shots/r2-young-farmer-01-guide-top.png`
- `reports/playtests/shots/r2-young-farmer-02-price-saved.png`
- `reports/playtests/shots/r2-young-farmer-03-surplus-posted.png`
- `reports/playtests/shots/r2-young-farmer-04-price-change-history.png`
- `reports/playtests/shots/r2-young-farmer-05-sw-guide.png`
- `reports/playtests/shots/r2-young-farmer-06-sw-prices.png`
- `reports/playtests/shots/r2-young-farmer-07-sw-surplus.png`
- `reports/playtests/shots/r2-young-farmer-08-readaloud.png`
- `reports/playtests/shots/r2-young-farmer-09-crate-size-hint.png`
- `reports/playtests/shots/r2-young-farmer-10-guide-full.png`
