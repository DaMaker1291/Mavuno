# Round 2 playtest — Charity worker (shared list, 360×740)

- **Date:** 16 Dec 2026
- **Persona:** 29-year-old charity worker in Nairobi. She links surplus food to families, uses an Android phone (360×740), and reads English well.
- **Setup:** Playwright headless Chromium, fresh browser context, `viewport 360×740`, `isMobile: true`, `hasTouch: true`, locale `en-KE`. Clipboard read/write permission was granted only to verify the copied share link. Started at the shared-list URL in the brief.
- **What this browser cannot do:** Headless Chromium has no real speech voices, dialer, SMS app, or Web Share sheet. Those parts were checked as far as links and states, not by using a real phone.
- **Method:** Visible UI only. I did not call app internals or edit localStorage. Time is wall-clock script time from the first action to the success check; it excludes human reading/thinking time. A tap is a tap/click on a button, link, tab, summary, or input. Typing via `fill` is not counted; scrolling is not counted.
- **Script:** `.test-tools/playtests/r2-charity-worker.js`
- **Raw data:** `.test-tools/playtests/r2-charity-worker-result.json`

## Results

| Task | Done? | Time (s) | Taps | Result |
|---|---|---:|---:|---|
| 0. Arrive from shared link | Observed | n/a | 0 | Opened **Surplus**. Toast: “Food posts added from a shared list: 1”. Banner: “Shared with you. Posts marked “Shared with you” came from someone else.” Posting form hidden. Shared card **visible in the first screen** (top 351, bottom 659; tab bar starts 673). |
| 1. Find how long to dry maize | Yes | 0.3 | 1 | Tapped **Guide**. Main answer visible immediately (top 340, bottom 432) with no scrolling. |
| 2. Record maize price: Kisumu, 4,000, 90 kg bag | Yes | 0.4 | 2 | Tapped **Prices**, typed market and price, tapped **Save price**. Page auto-scrolled to the saved card; card fully visible (top 308, bottom 616). Status: “Price saved on this phone.” Focus moved to the “Kisumu” heading. |
| 3. Post spare tomatoes: Tomatoes, 10 kg, Kisumu, 0733 777 888 | Yes | 0.8 | 3 | On tapping **Surplus**, the form was hidden. The “Post your own spare food” button was **behind the tab bar** (top 673 = tab bar top), so I had to scroll to find it. Tapped it, form appeared and focused “What food?”, filled four fields, tapped **Post food**. New card auto-scrolled fully into view (top 233, bottom 507). |
| 4. Find shared farmer post; inspect Call/SMS | Yes | 0.4 | 1 | Scrolled to the shared card. It shows “Shared with you”, “Tomatoes / 5 crates / Kawangware, Nairobi / Posted 16 Dec 2026 / 0712 345 678”. `Call` → `tel:0712345678`; `SMS` → `sms:0712345678?body=…` with a pre-filled greeting. Tapped **Call**; headless browser attempted the `tel:` link and stayed on the app (no dialer). |
| 5. Share whole list | Yes | 0.5 | 1 | Scrolled to the share box below the list. Buttons now read **Share whole list** and **Send whole list by SMS**, with the warning “These buttons share the whole list, not one post. Anyone with the link can see the phone numbers.” Tapped **Share whole list**; toast: “List link copied. Send it to someone you trust.” Clipboard held a 355-character `#list=…` link with 2 posts. |
| 6. Switch to Kiswahili; check received-mode Surplus; switch back | Yes | 0.7 | 3 | Switched page to Kiswahili, checked Surplus, switched back to English. Also opened the shared link in a second fresh context and switched to Kiswahili to check received mode cleanly (below). |
| 7. Read-aloud on maize guide | Checked only | n/a | 1 tap to open Guide | Button **disabled**. Note: “No reading voice found on this phone.” `speechSynthesis.getVoices()` returned 0. No speech could be heard. |

## Arrival details

- Active tab: **Surplus**. URL hash was cleared after import.
- Toast (top of screen, about 5.5 s): “Food posts added from a shared list: 1”.
- Persistent banner: “Shared with you. Posts marked “Shared with you” came from someone else.”
- The posting form is hidden in received mode. The shared card is fully visible above the tab bar on arrival.
- The **“Post your own spare food”** button sits after the list. Its top edge is at y = 673, exactly where the fixed tab bar starts, so it is not visible until the user scrolls.

## Exact answer for drying time

Question: **“How long to dry maize?”**

Main answer: **“Most farmers in the study dried maize in the sun for more than 6 days. [9]”**

Following text: “Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound. [2]”

## What changed from Round 1

- The received food now appears in the first screen, above the fold; the empty form no longer comes first.
- A persistent banner and a “Shared with you” pill distinguish imported food from locally posted food even after the toast disappears.
- The share area is below the list, uses explicit “whole list” labels, and includes the phone-number warning. The copy toast no longer says “Send it to a school or charity”.
- Saved price and surplus cards auto-scroll into view, so checking the result no longer requires hunting below the form.
- The toast moved to the top, away from the Call/SMS and share controls.

## Remaining problems / friction

1. **The way to post your own food is hidden behind the tab bar on arrival (medium).** In received mode the first view shows the shared card but not the “Post your own spare food” button. A charity worker who also wants to post must scroll past the card before discovering it. Recorded position: button top 673, tab bar top 673.
2. **Top toast still overlaps something (minor).** On arrival it covers the brand/header (including part of the app name) for about 5.5 seconds. In the share test, at that scroll position it also covered a **Remove** button from the card above; it did not cover Call, SMS, or the share buttons. The toast is non-blocking visually below its 70 px band.
3. **Received-mode Swahili banner is repetitive (minor).** “Imelekezwa kwako. Machapisho yenye alama “Imelekezwa kwako” yalitoka kwa mtu mwingine.” repeats the same phrase twice. It is understandable, but could be shorter. Everything else on the Surplus screen is translated; `SMS`, `KSh`, language names and user-typed content are expected to stay.
4. **Phone-number privacy note is shown to the sharer, not the receiver (minor).** The recipient sees the “Shared with you” banner, but no note that the link contains someone else’s phone number.
5. **No freshness/availability signal (minor).** Cards show the posted date but nothing about whether the food is still available.
6. **Untestable on this machine:** real spoken audio (English and Kiswahili voices), real dialer, real SMS send, real native share sheet, and installation on a real Android phone.

## Swahili received-mode check (fresh context)

- Title: “Ubao wa chakula cha ziada”
- Banner: “Imelekezwa kwako. Machapisho yenye alama “Imelekezwa kwako” yalitoka kwa mtu mwingine.”
- Shared pill: “Imelekezwa kwako”
- Card: “Tomatoes / 5 crates / Kawangware, Nairobi / Imetangazwa 16 Des 2026 / 0712 345 678 / Piga simu / SMS / Ondoa”
- Show-form button: “Tangaza chakula chako cha ziada”
- Share box: “Shiriki orodha yote”, “Tuma orodha yote kwa SMS”, and “Vifungo hivi vinashiriki orodha yote, si chapisho moja. Yeyote mwenye kiungo anaweza kuona namba za simu.”
- Posting form hidden in received mode; only the stored shared post is present.

## Errors and network

- No console errors and no page errors.
- Only non-app request attempted: `tel:0712345678` when tapping Call (expected; headless has no dialer).

## Screenshots

- `reports/playtests/shots/r2-charity-worker-01-arrival.png`
- `reports/playtests/shots/r2-charity-worker-02-guide-answer.png`
- `reports/playtests/shots/r2-charity-worker-03-price-saved.png`
- `reports/playtests/shots/r2-charity-worker-04-after-own-post.png`
- `reports/playtests/shots/r2-charity-worker-05-shared-post.png`
- `reports/playtests/shots/r2-charity-worker-06-share-toast.png`
- `reports/playtests/shots/r2-charity-worker-07-surplus-sw-normal.png`
- `reports/playtests/shots/r2-charity-worker-08-surplus-sw-received.png`
- `reports/playtests/shots/r2-charity-worker-09-readaloud.png`
