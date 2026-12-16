# Round 1 playtest — Older farmer (Kiswahili, 320×568)

**Persona:** Older smallholder farmer in Wote, Makueni County. Age 58, basic Android phone (320×568), reads slowly, low reading confidence, most comfortable in Kiswahili, does not know technical jargon.

**Setup:** Headless Chromium via Playwright, fresh browser context, viewport 320×568, `isMobile: true`, `hasTouch: true`, locale `sw-KE`. Started at `http://localhost:3000/` with no saved data. Script: `.test-tools/playtests/r1-older-farmer.js`.

**How time and taps were measured:** Time is wall-clock script time from the first action of a task to clear success. It does not include human reading or thinking time. A tap is one pointer click/tap on a button, link, tab, summary or input (tapping a field to type counts; typing does not; scrolling does not).

## Results

| Task | Done? | Time (s) | Taps | Notes |
|---|---:|---:|---:|---|
| 0. Switch to Kiswahili | Yes | 0.3 | 1 | Tapped “Kiswahili”. All screen words changed, including bottom navigation, buttons, install card, title and footnote. “English” and “Kiswahili” stay as the language names. |
| 1. Find how long to dry maize | Yes | 0.2 | 0 | Scrolled to the bold question box. No tap needed. Answer is near the top of the maize card. |
| 2. Record today’s maize price (Wote, 3,200, 90 kg bag) | Yes | 0.9 | 4 | Taps: Bei tab, market field, price field, “Hifadhi bei”. “Gunia la kilo 90” was already selected. Had to scroll down to see the saved card. |
| 3. Post spare tomatoes (Nyanya, Ndoo 2, Wote, 0712 345 678) | Yes | 1.1 | 6 | Taps: Ziada tab, 4 field taps, “Tangaza chakula”. Had to scroll down to see the post. Card showed “Piga simu” and “SMS” (SMS link had a pre-filled message). |
| 4. Read-aloud on the maize guide | Not tested by ear | 0.4 | 1 | Tapped back to “Mwongozo”. The “Soma kwa sauti” button is **disabled**. Note shown: “Sauti ya kusoma haikupatikana kwenye simu hii.” No voice exists in headless Chromium, so I could not hear it. |

## Exact answer found for drying time

Question shown: **“Huchukua siku ngapi kukausha mahindi?”**

Answer shown (exact, with citation chips shown as numbers in brackets):

> “Hakuna idadi maalum ya siku. Katika utafiti wa mashariki ya chini ya Kenya, wakulima wengi walikausha mahindi jua kwa zaidi ya siku 6. [9] Hali ya hewa na unyevu wa mahindi hubadilisha muda. Mahindi yako tayari yakiwa na unyevu wa 13% au chini. [1] Yapime; usihesabu siku tu.”

## Where I got stuck or slowed down

- **The first screen does not show the guide yet.** At 320×568 the first screen is the header, page title, a one-line intro and the “Sakinisha Mavuno kwenye simu yako” card. Only the top of the maize card peeks above the bottom bar. I had to scroll to reach the drying question. A low-reading farmer may think the page is only about installing the app.
- **Long single maize card.** Seven numbered steps run together in one card without pictures. I found the quick answer box, but a slow reader has to scroll a long way to reach storage advice.
- **After saving, the new item is below the fold.** Both success messages say “Ione hapa chini”, which is good, but I still had to scroll. If I did not read the green message I could think nothing was saved.
- **Citation numbers look like stray numbers inside the sentences.** “siku 6. [9] Hali ya hewa…” interrupts reading. The chips are also only 34×34 px; I could tap the wrong one. I did not know they open English source documents until I tried one.
- **Read-aloud could not be checked here.** The disabled button plus note is honest, but on this test device the feature is not usable. I could not confirm it reads Swahili on a phone that has a Kiswahili voice.

## What I misunderstood or found hard

- **“Hakuna idadi maalum ya siku” then “zaidi ya siku 6”.** At first I heard “there is no set number of days”, then I read “more than 6 days”. I was not sure whether 6 days is the rule. Only after reading the whole box did I understand: the study found most farmers took more than 6 days, but I must check the maize, not count days.
- **Technical words and numbers:** “aflatoxin” (no simple Swahili word), “unyevu wa 13% au chini”, “18%”, “hermetic”, “kipimo cha unyevu”. “Hermetic” is explained in brackets as “isiyopitisha hewa”, which helped. The percentages are not something I can check without a meter; the bite test in step 5 is clearer.
- **“Yapime”** sounds like I need a meter. Step 5 does give the bite test, but the short answer alone could put me off.
- **Citations open English documents.** As a Swahili reader with low confidence, the sources tab does not help me check the claim.
- **“Shiriki orodha” / “Tuma orodha kwa SMS”** appear above my own post. I was not sure if I was sharing my post or sending the whole list to a charity. The note “Shiriki orodha ili wengine waione” helped a little, but it is still not obvious who should do this.
- **“Bei ya kwanza kwa soko hili na kiasi hiki. Ongeza bei ya siku nyingine kuona mabadiliko.”** I understood it after reading slowly, but it is a long sentence. The price notice “Si bei rasmi wala bei za moja kwa moja za soko” was clear.

## What worked well

- Swahili switch is instant and complete (tabs, buttons, headings, placeholders, notices, success messages).
- The bold green question box “Huchukua siku ngapi kukausha mahindi?” is easy to find once I scroll to the maize card.
- The selected unit “Gunia la kilo 90” was already green for maize, so I did not have to choose it.
- Form labels are plain (“Jina la soko”, “Bei kwa KSh”, “Chakula gani?”, “Kiasi gani?”, “Wapi?”, “Namba ya simu”).
- Success messages say clearly that the price/post stays on this phone.
- Main buttons and tabs are big and easy to hit (buttons 48–54 px high; tab bar ~66 px high). Body, step and input text are 18 px. No horizontal overflow in any view.
- The post card shows my phone number large, with big “Piga simu” and “SMS” buttons.

## Swahili wording notes

- “Tangaza chakula” and “Hifadhi bei” are clear.
- “Imetangazwa 16 Des 2026” is clear.
- “Sauti ya kusoma haikupatikana kwenye simu hii” is clear.
- “Yapime” is the least clear instruction for someone without a moisture meter.
- Bottom tab labels are 13.5 px. I could read them, but they are much smaller than the rest of the text.

## Screenshots

- `reports/playtests/shots/r1-older-farmer-01-kiswahili-top.png` — first screen after switching to Kiswahili.
- `reports/playtests/shots/r1-older-farmer-02-answer.png` — maize drying-time answer box.
- `reports/playtests/shots/r1-older-farmer-03-price-list.png` — saved maize price.
- `reports/playtests/shots/r1-older-farmer-04-surplus-card.png` — saved tomato post with share controls.
- `reports/playtests/shots/r1-older-farmer-05-read-aloud.png` — disabled read-aloud button and note.

## Top blockers / confusions for the main agent

1. **Guide content starts below the fold** because the install card comes before it; a low-reading farmer may not scroll past the install prompt.
2. **The drying-time answer mixes “no fixed number of days” with “more than 6 days” in one dense paragraph** and uses unexplained percentages. It needs a shorter, plainer headline answer for low-reading users.
3. **Inline citation chips (34 px) interrupt sentences and look like stray numbers**; they also open English documents that this persona cannot read.
4. **Read-aloud is untestable on a phone/browser without voices**; in this test it was disabled and showed the note. Need to verify on a real Android device with TTS voices.
5. **Share controls above the post are ambiguous for a poster**; it is not clear whether they share one post or the whole list.
