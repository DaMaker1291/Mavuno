# Round 1 playtest — School cook

- **Persona:** 35-year-old school cook in Eldoret. Basic Android phone, 320 × 568 px, simple English, not a technical user. Has spare tomatoes after a school event.
- **Device profile:** Chromium mobile emulation, 320 × 568, touch on, English, fresh browser profile.
- **Date:** 16 December 2026
- **Script:** `.test-tools/playtests/r1-school-cook.js`
- **Screenshots:** `reports/playtests/shots/r1-school-cook-01…07-*.png`

**How to read the numbers.** Times and taps are measured by the browser script. They cover actions (scrolling, tapping, typing), not human reading or thinking time. "Taps" means clicks on buttons, links, tabs, inputs or summaries. Typing and scrolling are not taps. Headless Chromium has no speech voices. The test browser used a fallback font, which looks different from a real Android phone.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|---|---|---|---|---|
| 1 | Find how long to dry maize | Yes | 0.3 | 0 | Answer is in a green box at the top of the maize card. One swipe down from the first screen. |
| 2 | Record maize price: Eldoret, KSh 3,900 per 90 kg bag | Yes | 1.0 | 4 | Maize and 90 kg bag were already selected. Taps: Prices tab, market field, price field, Save price. Saved card showed KSh 3,900. |
| 3 | Post spare tomatoes: Tomatoes, 2 buckets, Eldoret, 0721 333 444 | Yes | 1.1 | 6 | Taps: Surplus tab, 4 fields, Post food. Card showed all details and the call/SMS buttons. |
| 4 | Check how a charity can contact me | Yes | 0.0 | 0 | Read the card and links. `Call` opens `tel:0721333444`. `SMS` opens `sms:0721333444` with a ready message: "Hello, I saw your post on Mavuno: Tomatoes — 2 buckets, Eldoret." |
| 5 | Read-aloud button on maize guide | Yes | 0.5 | 1 | Button was greyed out and disabled. Note said: "No reading voice found on this phone." No speech was produced or heard. |
| 6 | Share the list (optional) | Yes | 0.8 | 2 | Tapped Surplus tab, then "Share the list". Toast said: "List link copied. Send it to a school or charity." |

No JavaScript errors and no horizontal overflow at 320 px. All controls in the active Surplus view were at least 48 px high.

## Exact drying answer shown

> **How long to dry maize?**
> There is no fixed number of days. In a study in lower eastern Kenya, most farmers dried maize in the sun for more than 6 days. [9] Weather and how wet the maize is change the time. Maize is ready when it has 13% moisture or less. [1] Check it; do not count days only.

My plain summary: drying often takes more than 6 days in that study, but the weather and wetness change it. It is ready at 13% moisture or less, so check the grain and do not count days only.

## Where I got stuck

- I did not get stuck on any task.
- After saving the price, the saved card is below the screen. The message "Price saved on this phone. See it below." told me to scroll. Without that line I might have wondered if it worked.
- I first read "Surplus food board" as a public board. The note says posts stay on this phone and must be shared. I had to read that note to understand a charity will not see my post by itself.
- The chips like `[9]` and `[1]` are only 34 px and look like decoration. I did not tap them. A curious or careful user may not realise they open the sources.

## What I misunderstood or found unclear

- **"13% moisture"** is not something I can check at home without a meter. The later bite test helps, but the top answer assumes a number I cannot see. "Hermetic bags" was explained as "airtight bags", so that was fine.
- **Price disclaimer:** "entered by people on this phone" is clear, but it also means the price I saved stays on my phone only. Another trader cannot see it. The app does not say how to share prices.
- **Who sees posts:** "Posts stay on this phone" is clear once read. The buttons "Share the list" and "Send list by SMS" are two different ways to send it. I was not sure whether "Share the list" would post publicly or copy a link until I tapped it. The confirmation helped.
- **Contact details:** Call and SMS are clear and big. The post has no name to ask for, no pickup time, and no way to mark it "collected" other than Remove. I would expect a name or "ask for the school cook".
- **Share sheet on a real phone:** In the test browser "Share the list" copied a link. I did not test a real phone share sheet or an SMS app.
- **Read-aloud:** With no voice on this test browser, the button is disabled and the note is plain. I could not test a phone with a voice. A low-literacy user might not know how to add a voice.

## Cut-off text, layout and controls

- No cut-off headings, body text or buttons were seen.
- Minor: on a 320 px screen the example placeholder in **Market name** is clipped ("For example: Wakulima, Nakuru" needs 234 px, has 206 px). The **Where?** placeholder is also clipped ("For example: Kawangware, Nairobi" needs 253 px). Both are only examples and the labels are clear, so this did not stop me.
- Headings and step text are large and easy to read. Bottom tabs stayed visible and were easy to tap.
- Forms kept my entries on screen, and the green success message appeared directly under the Save/Post button.

## Top issues from this playtest

1. Surplus posts are not public; I expected a public board at first. The note explains it, but the wording "board" invites the wrong idea.
2. A surplus card has no contact name or pickup details. Charities may need to ask for a person and a time.
3. The key maize answer uses "13% moisture"; pair it more clearly with the bite test for users without a meter. "Hermetic" needed its "(airtight)" explanation.
4. Example placeholders for market and place are clipped at 320 px.
5. Read-aloud could not be exercised in headless Chromium; it needs a real-phone check with a voice installed.
