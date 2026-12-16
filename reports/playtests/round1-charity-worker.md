# Round 1 playtest — Charity worker

- **Date:** 16 Dec 2026
- **Persona:** 29-year-old charity worker in Nairobi. She links surplus food to families, uses an Android phone, and reads English well.
- **Test setup:** Playwright headless Chromium, 360 × 740, mobile and touch emulation, locale `en-KE`, fresh browser context. Headless Chromium has no speech voices, no dialer, no SMS app and no Web Share sheet. Those parts could only be checked as far as the link/state, not by using a real phone.
- **Start URL:** shared-list link `http://localhost:3000/#list=…` (one imported post: Tomatoes, 5 crates, Kawangware, Nairobi, 0712 345 678).
- **Script:** `.test-tools/playtests/r1-charity-worker.js`
- **Screenshots:** `reports/playtests/shots/r1-charity-worker-01-arrival.png`, `-02-shared-post.png`, `-03-share-toast.png`, `-04-surplus-swahili-top.png`, `-05-surplus-swahili-card.png`, `-06-read-aloud.png`.

Times below are measured from the first action to the success check in a scripted Playwright run. They do not include human reading or thinking time; all tasks were fast because the script acted immediately.

## Results

| Task | Done? | Time (s) | Taps | Notes |
|---|---|---:|---:|---|
| 0. Arrive from shared link | Observed | n/a | 0 | Opened on **Surplus**, hash cleared, toast: “Posts added from a shared list: 1”. Shared post was **not on screen**: card top was 1130 px, 390 px below the 740 px fold. The blank “Post spare food” form came first. |
| 1. Find how long to dry maize | Yes | 0.1 | 1 | Tapped **Guide**; “How long to dry maize?” box was visible (top 574 px). Answer read. |
| 2. Record maize price (Kisumu, 4,000, 90 kg bag) | Yes | 0.4 | 2 | Tapped **Prices**, typed market and price, tapped **Save price**. Maize and 90 kg bag were already selected. Card appeared with KSh 4,000. |
| 3. Post spare tomatoes (Tomatoes, 10 kg, Kisumu, 0733 777 888) | Yes | 0.3 | 2 | Tapped **Surplus**, filled four fields, tapped **Post food**. Card appeared with all details. |
| 4. Find shared farmer post; inspect Call/SMS | Yes | 0.6 | 1 | Found “Tomatoes / 5 crates / Kawangware, Nairobi / Posted 16 Dec 2026 / 0712 345 678” with big **Call** and **SMS** buttons, 1 tap was the trial tap on **Call**. |
| 5. Share the list | Yes | 0.6 | 1 | Tapped **Share the list**. Toast: “List link copied. Send it to a school or charity.” Link in clipboard was 355 characters and decoded to 2 posts. |
| 6. Switch to Kiswahili; check Surplus; switch back | Yes | 0.9 | 2 | All Surplus labels and buttons changed to Kiswahili. Switched back to English successfully. |
| 7. Check read-aloud button | Checked | 0.4 | 1 | Tapped **Guide**. Button was disabled and note read “No reading voice found on this phone.” No speech could be heard in headless Chromium. |

Total taps counted in the session: 10. No console or page errors.

## Exact drying answer shown

Under **“How long to dry maize?”** in the maize card:

> “There is no fixed number of days. In a study in lower eastern Kenya, most farmers dried maize in the sun for more than 6 days. [9] Weather and how wet the maize is change the time. Maize is ready when it has 13% moisture or less. [1] Check it; do not count days only.”

The numbers [9] and [1] are tappable citation chips in the app and go to the Sources screen.

## Arrival via shared link

- Screen: **Surplus food board**, Surplus tab active. URL hash was removed after import.
- Toast for about 5.5 seconds: **“Posts added from a shared list: 1”**.
- Note on screen: “No account needed. Posts stay on this phone. Share the list so others can see it.”
- First content on screen was the empty **“Post spare food”** form, not the received food.
- The shared post (“Tomatoes, 5 crates, Kawangware, Nairobi, 0712 345 678”) was found only after scrolling down past the whole form. By then the toast was still visible, but it faded after its timer.
- There is no label on the card saying it came from someone else. It looks the same as a post made on this phone and has the same **Remove** button.
- The toast confirms one post was added, but it does not say what the post is or who shared it.

## Shared post and Call/SMS

- Card text: `Tomatoes / 5 crates / Kawangware, Nairobi / Posted 16 Dec 2026 / 0712 345 678 / Call / SMS / Remove`.
- Quantity, place and phone number were clear and large. The posted date is shown, but there is no “still available?” date.
- **Call:** `href="tel:0712345678"`, `aria-label="Call 0712 345 678"`. Tapping it in headless Chromium produced no error and left the page on the app. A real dialer cannot be checked here.
- **SMS:** `href="sms:0712345678?body=Hello%2C%20I%20saw%20your%20post%20on%20Mavuno%3A%20Tomatoes%20%E2%80%94%205%20crates%2C%20Kawangware%2C%20Nairobi."` The prefilled text is clear. `aria-label="Send SMS to 0712 345 678"`.
- Safety/trust concern: anyone holding the shared link sees the phone number. There is no warning that the link contains phone numbers, and no marker that the post was shared rather than typed on this phone.

## Share the list

- `navigator.share` is not available in headless Chromium, so the copy-link fallback ran.
- Toast: **“List link copied. Send it to a school or charity.”**
- Clipboard contained `http://localhost:3000/#list=…` (355 characters). Decoding it gave 2 posts: “Tomatoes / 10 kg” and “Tomatoes / 5 crates”.
- **Send list by SMS** is a separate link that opens an SMS with a plain-text list, for example:
  `Food to share (Mavuno): 1. Tomatoes — 10 kg Kisumu 0733 777 888 2. Tomatoes — 5 crates Kawangware…`
- The copy confirmation tells the charity worker to send the link to “a school or charity” — she is the charity worker, so the wording felt odd. It also does not show the link on screen; if clipboard permission fails, there is no visible fallback.
- Two buttons, **Share the list** and **Send list by SMS**, are stacked together with similar wording. Only from the resulting toast or by inspecting the link could the tester tell that one copies a link and the other opens an SMS with plain text.
- On a real phone, **Share the list** should open the Android share sheet. That path was not exercised here.

## Kiswahili review (Surplus screen)

Everything in the app interface on this screen was translated:

- Heading: “Ubao wa chakula cha ziada”
- Lead: “Tangaza chakula cha ziada ili shule, shirika au jirani akuite.”
- Notice: “Hakuna akaunti. Machapisho yanabaki kwenye simu hii. Shiriki orodha ili wengine waione.”
- Form: “Tangaza chakula cha ziada”; labels “Chakula gani?”, “Kiasi gani?”, “Wapi?”, “Namba ya simu”; placeholders all start “Kwa mfano:”; help text: “Watu wataona namba hii na kupiga simu au kutuma SMS.”
- Buttons: “Tangaza chakula”, “Shiriki orodha”, “Tuma orodha kwa SMS”, “Piga simu”, “SMS”, “Ondoa”.
- Cards: “Imetangazwa 16 Des 2026”; **Piga simu**, **SMS**, **Ondoa**.
- Tabs and brand tag: “Mwongozo, Bei, Ziada, Vyanzo”; “Mahindi na nyanya · Kenya”.

Not translated, and expected: user-typed content (“Tomatoes”, “5 crates”, “Kawangware, Nairobi”), the language names “English” and “Kiswahili”, the brand “Mavuno”, and “SMS” (same word in Swahili). The toast was not visible during this check. No missing Swahili interface labels were found on the Surplus screen.

## Read-aloud

- Buttons are present on both guide cards as **“Read aloud”** / **“Soma kwa sauti”**.
- In headless Chromium: disabled, with the note **“No reading voice found on this phone.”**
- Real voice playback could not be tested on this machine. The test only confirms the disabled state and message when no voice is available.

## Where I got stuck / what I misunderstood

1. **On arrival I expected the shared food, not a posting form.** I saw “Surplus food board” and an empty “Post spare food” form. I only knew one post had arrived from the toast. The shared card was 390 px below the fold.
2. **Imported posts look the same as my own posts.** After the toast disappears there is no “Shared” badge or sender information. I could not tell which post came from the farmer and which one I created.
3. **The arrival toast sat over the bottom of the list.** It is fixed above the tab bar and covered part of a card while I scrolled. It stayed for about 5.5 seconds.
4. **The two share buttons are easy to confuse.** “Share the list” copied a link in this browser (native share sheet unavailable); “Send list by SMS” opens an SMS with plain text. The difference is not explained before tapping.
5. **The copy message felt addressed to someone else.** “Send it to a school or charity” is odd when the user is a charity worker, and the link was not shown anywhere on screen.
6. **Trust and safety are not explained.** There is no note that anyone with the link can see phone numbers, and no sign that a shared post is still available.

## Top blockers

1. Shared-list link opens on an empty posting form; the received food is below the fold. A recipient can miss it.
2. Imported posts have no “Shared” label or sender context, so they look like local posts.
3. “Share the list” vs “Send list by SMS” is not explained; copy fallback gives only a toast and wording aimed at a different audience.
4. Phone numbers are exposed to anyone with the link with no warning, and the card only shows the posted date, not whether the food is still available.
5. Toasts overlap the fixed bottom area and can cover controls.

## Files

- Script: `.test-tools/playtests/r1-charity-worker.js`
- Raw results: `.test-tools/playtests/r1-charity-worker-results.json`
- Screenshots (6): `reports/playtests/shots/r1-charity-worker-*.png`
- Report: `reports/playtests/round1-charity-worker.md`
