# Round 2 playtest — School cook (Eldoret, English, 320×568)

- **Persona:** 35-year-old school cook in Eldoret. Basic Android phone (320×568), reads simple English, not a technical user. Has spare tomatoes after a school event and wants a charity or neighbour to collect them.
- **Date:** 16 December 2026
- **Setup:** Headless Chromium via Playwright; fresh browser context; viewport 320×568, `isMobile: true`, `hasTouch: true`, locale `en-KE`. Started at `http://localhost:3000/` with no saved data.
- **Script / raw results:** `.test-tools/playtests/r2-school-cook.js`, `.test-tools/playtests/r2-school-cook.json`.
- **How to read the numbers:** Times are wall-clock script action times, not human reading or thinking time. One tap = one pointer click/tap on a button, link, tab, summary or input. Typing and scrolling are not taps. Headless Chromium has no speech voices, dialer, SMS app or native share sheet.

## Results

| # | Task | Done? | Time (s) | Taps | Notes |
|---|---|---|---|---|---|
| 1 | Find how long to dry maize | Yes | 0.0 | 0 | Main answer is fully visible on the first screen without scrolling. No tap needed. |
| 2 | Record today's maize price: Eldoret, KSh 3,900, 90 kg bag | Yes | 0.9 | 4 | Prices tab, market field, price field, Save price. Defaults were Maize and 90 kg bag. App scrolled to the new card; card fully in view. |
| 3 | Post spare tomatoes: Tomatoes, 2 buckets, Eldoret, 0721 333 444 | Yes | 1.0 | 6 | Surplus tab, four fields, Post food. App scrolled to the new card; card fully in view. |
| 4 | Inspect Call and SMS on my card | Yes | 0.0 | 0 | Phone number shown large. Call opens `tel:0721333444`. SMS opens `sms:0721333444` with a ready message. |
| 5 | Check and try “Share whole list” | Yes | 0.6 | 1 | Labels and warning are explicit. One tap showed “List link copied. Send it to someone you trust.” |
| 6 | Check read-aloud on the maize guide | Checked; audio not testable | 0.4 | 1 | Button is disabled. Note: “No reading voice found on this phone.” Browser has 0 voices. |

No page errors, console errors, external requests or horizontal overflow (0 px) on any view.

## Exact drying answer shown

Question: **“How long to dry maize?”**

Main answer line (fully in view on first load):

> “Most farmers in the study dried maize in the sun for more than 6 days. [9]”

Explanation below it:

> “Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound. [2]”

Layout measurement on first load: answer line spans y = 340 to 432 px; the fixed bottom bar starts at y = 501 px. The main answer is therefore fully visible before scrolling, with no install card in the way. (The bottom of the larger answer box extends below the fold; the explanatory text needs a short scroll.)

## Saved cards and auto-scroll

- **Price:** After Save price, the page scrolled to y = 1086. The card sits at y = 136–444, fully above the bottom bar at y = 501. The green “Price saved on this phone.” message is also still visible above the card. Focus moved to the card heading (`H3:Eldoret`).
- **Surplus:** After Post food, the page scrolled to y = 902. The card sits at y = 147–422, fully above the bottom bar. The green “Food posted on this phone.” message is still visible above the card. Focus moved to the card heading (`H3:Tomatoes`).
- Both cards now land in view instead of hiding below the fold. The success message wording no longer promises “below”; the card itself confirms the result.

## Contact controls on the post

Card text: `Tomatoes · 2 buckets · Eldoret · Posted 16 Dec 2026 · 0721 333 444 · Call · SMS · Remove`

- **Call:** label “Call”, `href="tel:0721333444"`, `aria-label="Call 0721 333 444"`.
- **SMS:** label “SMS”, `href="sms:0721333444?body=Hello%2C%20I%20saw%20your%20post%20on%20Mavuno%3A%20Tomatoes%20%E2%80%94%202%20buckets%2C%20Eldoret."`; decoded message is “Hello, I saw your post on Mavuno: Tomatoes — 2 buckets, Eldoret.”
- The phone number is large and easy to read, and both buttons are big and clearly labelled. A real dialer/SMS app cannot be exercised in headless Chromium; the link targets are correct.
- **Still missing for a charity:** no contact name (“ask for the school cook”), no pickup time window, and no “still available / collected” status other than Remove. These are useful additions, not failures of the assigned task.

## Share area and result

Text in the share box:

> **Share whole list**
> **Send whole list by SMS**
> “These buttons share the whole list, not one post. Anyone with the link can see the phone numbers.”

- The new labels remove the Round 1 ambiguity about whether one post or the whole list is shared. The phone-number warning is explicit.
- At the scroll position where both buttons first fit on screen, the warning line starts below them and its lower part is hidden by the fixed bottom bar; I had to scroll down a little to read the whole warning. It is present and clear once scrolled to.
- The SMS control builds a plain-text list SMS: href starts with `sms:?body=Food%20to%20share%20(Mavuno)%3...` (115 characters for this one post).
- Headless Chromium has no `navigator.share`. Tapping **Share whole list** ran the copy-link fallback and showed the toast **“List link copied. Send it to someone you trust.”** at the top of the screen. The wording no longer assumes the user is a farmer sending to a charity. The copied link itself could not be read back without clipboard permissions; the confirmation implies the copy succeeded.

## Read-aloud

- Label: “Read aloud” on the maize card. State: **disabled**.
- Exact note: **“No reading voice found on this phone.”** Browser voice count: 0.
- No speech was produced or heard in headless Chromium, so real speech output on a phone with English or Kiswahili voices remains unverified by this run.

## What improved since Round 1

- The drying answer is now on the first screen without a swipe; the install card no longer sits above the guide.
- The answer leads with a single plain sentence (“more than 6 days”) and then explains the uncertainty and the bite test, instead of mixing “no fixed days” and “more than 6 days” in one dense paragraph.
- Saving a price or posting food now scrolls the new card into view; the saved card and confirmation were both visible in this test.
- “Share whole list” and “Send whole list by SMS” state that they act on the whole list, and the help line warns that anyone with the link can see phone numbers.
- The copy-link toast uses inclusive wording and appears at the top, so it does not cover the Call/SMS buttons.

## Remaining issues / confusions

1. **“Surplus food board” still sounds public at first glance.** The lead says “Post spare food so a school, charity or neighbour can call you,” which suggests they will see it. Only the green note (“Posts stay on this phone. Share the list so others can see it.”) corrects that. Moving “Share the list” into the lead would set the right expectation earlier.
2. **Share warning needs a small scroll.** Both buttons are visible before the phone-number warning is fully readable; the bottom bar covers its last line at that position. Keep the warning directly above the buttons, or reduce space so it shows with them.
3. **No contact name, pickup time or availability marker on a post.** A charity knows the food and phone number but not who to ask for or when to collect. Remove is the only way to mark it gone.
4. **Citation chips remain visually small.** The 24 `[n]` chips on the Guide measure 36×36 px (primary buttons, tabs, inputs and cards are all at least 48 px high). They are secondary, though a low-confidence reader may still tap the wrong number.
5. **Toast persists across tabs briefly.** After sharing and immediately tapping Guide, the “List link copied…” toast was still at the top and covered part of the answer text until its timer ended. It is transient and does not block controls.
6. **Read-aloud still needs a real-device check** with actual English and Kiswahili voices. This run only confirms the disabled state and note when no voice exists.
7. **Optional:** no “how many posts are shared” confirmation beyond the “List link copied…” toast; a charity passing the list on may want to see the link or a copy fallback if clipboard access fails. Not blocking.

## Verdict

All six assigned tasks were completed. The Round 1 blockers for this persona (answer below the fold, saved card below the fold, ambiguous share buttons, wording aimed at a different audience) are fixed in this run. The remaining items are minor copy/layout polish and product additions for a real pilot, plus the unavoidable headless-browser limits on speech, dialer, SMS and native share.

## Screenshots

- `reports/playtests/shots/r2-school-cook-01-guide-start.png` — first screen with main answer visible
- `reports/playtests/shots/r2-school-cook-02-drying-answer.png` — full drying answer box
- `reports/playtests/shots/r2-school-cook-03-prices-form.png` — Prices screen top
- `reports/playtests/shots/r2-school-cook-04-price-card.png` — price card in view after save
- `reports/playtests/shots/r2-school-cook-05-surplus-form.png` — Surplus screen top
- `reports/playtests/shots/r2-school-cook-06-surplus-card.png` — surplus card in view after posting
- `reports/playtests/shots/r2-school-cook-07-share-area.png` — share box and help text
- `reports/playtests/shots/r2-school-cook-08-share-toast.png` — copy confirmation toast
- `reports/playtests/shots/r2-school-cook-09-read-aloud.png` — disabled read-aloud button and note
