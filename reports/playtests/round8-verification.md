# Mavuno — Round 8 verification on this Mac (21 December 2026)

Live: https://mavuno-phi.vercel.app
Commit: 6263b20 (branch `readiness/round-8-mass-usage`, pushed to `main`)

## What changed in git

- The deployed Round 8 source (11 countries, 7 languages, honest no-data
  states) was live but the GitHub `main` branch still held Round 7. The
  deployed files were copied back into git unchanged (`7657a68`).
- Added `scripts/r8-check.js`, a repeatable check (`347220a`).
- Corrected the page description in `app.js` (all 7 languages) and
  `index.html`, which still said the app was only for Kenya (`6263b20`).
  Rebuilt `download/mavuno-offline.html`; its README checksum was updated.
  The APK was not rebuilt: this Mac has no JDK. The README now says the APK
  embeds the earlier copy (the only difference is that description text).

## Checks run (headless Chromium through Playwright, real click/type input)

`node scripts/r8-check.js https://mavuno-phi.vercel.app/`

- **1,558 checks, 1,558 passed, 0 failed** on the live site (same result on
  the local server before deploy).
- Data: snapshot holds exactly Kenya, Ethiopia and Malawi; each has the WFP
  HDX page, CSV URL, licence CC BY-IGO, retrieved date, data date and source
  on every series. Latest point equals the stated data date. No future or
  non-positive price. Bundled points: Kenya 76, Ethiopia 132, Malawi 92.
  No unverified country has bundled data.
- Welcome: 7 language buttons, 11 country buttons, only Kenya, Ethiopia and
  Malawi marked verified, 8 marked no data. Uganda welcome note states there
  is no verified local data. Language and country choices apply.
- All **77 country × language states** (11 × 7): verified countries show
  their own currency and dated WFP prices; the 8 no-data countries show the
  plain no-data message and never show KSh, Br, MK, Kenyan ministry numbers
  or the Kenya weather source. No empty translated labels, no raw i18n keys,
  no horizontal overflow at 320 px or 360 px.
- Own price: Kenya price saves in KSh, does not appear under Uganda, Uganda
  price label uses USh, invalid input is rejected with an error.
- Offline: service worker `mavuno-v9` caches 10 files; reload with network
  cut renders the home screen in English, Kiswahili and Soomaali.
- Downloads: one-file HTML has all 11 countries, no external script, matches
  its README checksum; APK is present.
- No page errors, no console errors.

## Files checked against the live site

- Live `app.js` SHA-256 `0079b2d0…1431` equals the repo file.
- Live `download/mavuno-offline.html` SHA-256 `4e0d29d1…51bb` equals the repo file.

## Still open (honest limits)

1. **Native speakers:** Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali are
   draft translations. A fluent speaker must read the screens and the new
   region wording (for example Bega, Belg, Kiremt) aloud.
2. **Real phone:** the APK was not installed on a real Android phone here
   (no device/emulator run this turn). The one-file HTML and offline reload
   were tested in Chromium only.
3. **APK rebuild:** needs a JDK on this Mac (or any machine with JDK 17 and
   Android SDK 34) to refresh the embedded HTML.
4. **Contacts:** call the Kenyan, Ethiopian and Malawian ministry numbers
   from a local phone to confirm they still work.
5. **Prices:** WFP wholesale/retail values are dated 15 November 2026 and
   are not local farmgate prices. No live price feed exists.
