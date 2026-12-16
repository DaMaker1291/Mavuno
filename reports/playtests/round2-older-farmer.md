# Round 2 playtest — Older farmer (Kiswahili, 320×568)

**Persona:** Older smallholder farmer in Wote, Makueni County. Age 58, basic Android phone (320×568), reads slowly, low reading confidence, most comfortable in Kiswahili, does not know technical jargon.

**Setup:** Headless Chromium via Playwright, fresh browser context, viewport 320×568, `isMobile: true`, `hasTouch: true`, locale `sw-KE`. Started at `http://localhost:3000/` with no saved data. Script: `.test-tools/playtests/r2-older-farmer.js`. Raw results: `.test-tools/playtests/r2-older-farmer-result.json`.

**How time and taps were measured:** Time is wall-clock script time from the first action of a task to clear success. It does not include human reading or thinking time. A tap is one pointer click/tap on a button, link, tab, summary or input (tapping a field to type counts; typing does not; scrolling does not). Because this is a scripted Playwright run, the times show flow friction and taps, not how long a real farmer would take to read.

## Results

| Task | Done? | Time (s) | Taps | Notes |
|---|---:|---:|---:|---|
| 0. Switch to Kiswahili | Yes | 0.3 | 1 | Tapped “Kiswahili”. Tabs, headings, crop title, question label, install card and page title all changed. Language names “English” and “Kiswahili” stayed as language names. |
| 1. Find how long to dry maize | Yes | 0.1 | 0 | **Answer fully visible without scrolling.** At scrollY 0, answer box ran y=372–491; fixed tab bar starts at y=501. No part was covered. |
| 2. Record today’s maize price (Wote, 3,200, 90 kg bag) | Yes | 0.9 | 4 | Taps: Bei tab, market field, price field, “Hifadhi bei”. “Mahindi” and “Gunia la kilo 90” were preselected. **App scrolled to the saved card** (scrollY 1169); card was fully visible (y=136–444, tab bar y=501) with heading focused. |
| 3. Post spare tomatoes (Nyanya, Ndoo 2, Wote, 0712 345 678) | Yes | 1.1 | 6 | Taps: Ziada tab, 4 fields, “Tangaza chakula”. **App scrolled to the saved card** (scrollY 980); card was fully visible (y=147–421). “Piga simu” and “SMS” buttons were visible above the tab bar (bottom y=348). |
| 4. Share controls (“Shiriki orodha yote”, “Tuma orodha yote kwa SMS”) | Checked | 0.3 | 0 | Found below the post by scrolling. Labels now clearly say **whole list**. Help text below them also says “orodha yote, si chapisho moja” and warns that anyone with the link can see phone numbers. |
| 5. Read-aloud on the maize guide | Checked; not heard | 0.4 | 1 | Tapped Mwongozo to return. Button **disabled**. Note: **“Sauti ya kusoma haikupatikana kwenye simu hii.”** Browser exposed 0 speech voices; no speech could be tested or heard. |

No JavaScript errors, no console errors, and 0 px horizontal overflow at 320 px.

## Exact drying answer shown

Question: **“Siku ngapi kukausha?”**

Main answer (bold, first line of the green box):

> **“Wakulima wengi katika utafiti walikausha mahindi jua kwa zaidi ya siku 6. [9]”**

Then:

> “Muda wa kukausha jua hubadilika kulingana na hali ya hewa na unyevu wa mahindi. Hakuna idadi maalum ya siku. Mahindi yako tayari yakiwa na unyevu wa 13% au chini. [1] Huna kipimo cha unyevu? Ng’ata punje: mahindi makavu ni magumu na hupasuka kwa sauti kali. [2]”

Plain reading: most farmers in the study dried maize in the sun for more than 6 days; the time changes with weather and wetness; there is no fixed number of days; it is dry at 13% moisture or less; without a meter, bite a grain.

## Round 1 versus Round 2

| Check | Round 1 | Round 2 |
|---|---|---|
| Drying answer above the fold at 320×568 | No — install card came first; needed a scroll | **Yes** — install card moved below the guide; answer ends 10 px above the tab bar |
| Drying answer shape | One dense paragraph mixing “no fixed days” and “more than 6 days” | **Bold headline answer**, then explanation, then a no-meter bite test |
| Saved price card in view after saving | No — card below the fold, needed a scroll | **Yes** — auto-scrolls to card and focuses its heading |
| Saved surplus card in view after posting | No — card below the fold, needed a scroll | **Yes** — auto-scrolls to card; Call and SMS buttons visible |
| Market name “Wote” | Stayed “Wote” | Shown as **“Wote (Makueni)”** (matched to the suggestion list) |
| Share buttons wording | “Shiriki orodha” / “Tuma orodha kwa SMS” — ambiguous: one post or whole list? | **“Shiriki orodha yote” / “Tuma orodha yote kwa SMS”** plus a help line stating it is the whole list |
| Citation chips | 34×34 px, stray numbers inside sentences | 36×36 px visual with brackets `[9]`; tap area extended to 44×44 px by CSS |
| Swahili header | “Tayari bila mtandao” pill wrapped to a second line | Pill removed; header is shorter and does not wrap |
| Share controls placement | Above the new post | Below the list; secondary, found by scrolling |
| Sample placeholders | Market and place examples clipped at 320 px | Shortened examples fit |

Task times and taps were almost the same as Round 1 (0.9 s / 4 taps for price, 1.1 s / 6 taps for the post). The difference is that the result card is now on screen instead of below the fold.

## What I understood / what still needs care

- **The two-part answer now makes sense.** The headline answers “how long”, and the next sentence resolves “no fixed number of days”. I no longer had to reconcile two conflicting statements.
- **“13%”, “18%”, “aflatoxin”, “hermetic”** are still technical. The quick box now gives the bite test immediately after the 13% line, which helps someone without a meter. Step 5 repeats it in detail, and “hermetic” is still explained as “isiyopitisha hewa” in step 7.
- **The main answer does not say where the study was.** It says “katika utafiti” (in the study). The source card `[9]` says lower eastern Kenya. A reader who does not open sources may think “the study” means all farmers everywhere.
- **The price display changed “Wote” to “Wote (Makueni)”.** This is helpful and matches the suggestion list, but as a silent correction it may puzzle someone who typed only “Wote”. The card still clearly shows my price, unit and date.
- **The green “Bei imehifadhiwa kwenye simu hii.” message scrolls off-screen** when the app jumps to the price card. The card itself is clear evidence it saved, and a screen reader would announce the status message. For the post, the green message stayed visible above the card.
- **Share help text needs one more swipe.** The two share buttons are visible once scrolled to, but the help sentence below them sits partly under the tab bar at 320×568 until I scroll further. The button labels alone already say “orodha yote”, so I understood the main point before reading the help.
- **Citation chips are still visually small** (36×36 px) and open English documents, which a Swahili-only reader cannot use. They now look like references rather than stray numbers. I did not need to tap them.
- **Read-aloud could not be tested by ear.** The disabled state and note are honest on a browser with no voices, but this run cannot confirm Swahili speech on a phone that has a Kiswahili voice.
- **Bottom tab labels are 14.5 px**, up from 13.5 px. They are still much smaller than the 18 px body text but are readable.

## What worked well

- The drying answer is now the first thing inside the maize card and fits completely on the first screen in Kiswahili, with no scroll.
- Kiswahili switching is instant and complete; all tabs, headings, form labels, buttons, notices and validation messages changed.
- Price entry is fast: maize and 90 kg bag are already selected, and the saved card is brought into view.
- Posting shows the card, phone number and big “Piga simu” / “SMS” buttons on one screen. The success message is also visible.
- Share labels now say “orodha yote” twice, and the help line explains that anyone with the link can see phone numbers.
- Controls are big: primary buttons are 48–54 px high, inputs 54 px, tabs 66 px. Body, step and input text are 18 px.
- No horizontal overflow, no cut-off headings, no console or page errors.

## Screenshots

- `reports/playtests/shots/r2-older-farmer-01-first-screen-kiswahili.png` — first screen after switching to Kiswahili; drying answer fully visible.
- `reports/playtests/shots/r2-older-farmer-02-price-saved.png` — view after saving the price; app scrolled to the card.
- `reports/playtests/shots/r2-older-farmer-03-surplus-saved.png` — view after posting tomatoes; card, Call, SMS and top of share box visible.
- `reports/playtests/shots/r2-older-farmer-04-share-controls.png` — labels “Shiriki orodha yote” and “Tuma orodha yote kwa SMS”.
- `reports/playtests/shots/r2-older-farmer-05-read-aloud.png` — disabled read-aloud button and no-voice note.

## Remaining blockers / suggestions

1. **Read-aloud still needs a real phone check with a Swahili voice installed.** This test browser has no voices; the feature is unverified by ear.
2. **Add the study location to the headline answer** if it can be done without pushing the answer below the fold (for example, a short location phrase). Without it, “katika utafiti” is vague for someone who never opens `[9]`.
3. **Make the share help line visible with the buttons**, or shorten it, so the privacy warning is read before sharing. Minor; labels are already clear.
4. **Technical numbers remain.** 13% and 18% are accurate and sourced, but a low-reading farmer depends on the bite test or read-aloud. Keep the bite test close to those numbers.
5. **Citations stay secondary.** Tap area is now 44×44 px, but visual chips are 36 px and sources are in English. Fine for a guide, but do not rely on them to explain sources to this persona.
