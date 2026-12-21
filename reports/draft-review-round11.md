# Draft-language review list — Round 11

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 11 added **8 new keys** to English, Kiswahili and all five draft languages: a home-screen install tip (`installTip.*`), the offline-queue notice and the small “saved on this phone, not sent yet” label (`offlineQueue.*`), and a plain message shown when a draft-language file cannot be loaded (`lang.loadError`).

All draft text below lives in `EXTRA_PACKS.<code>.strings` in `lang-packs.js` (moved out of `app.js` in Round 11 so first load stays small). The same key list is in `DRAFT_REVIEW_ROUND11` in `lang-packs.js`. A fluent speaker should check that each line is short, natural and clear on a phone.

## Keys added in all five draft languages (8)

- `installTip.title`, `installTip.body`, `installTip.dismiss` — home-screen install tip shown on Home and in About until dismissed
- `offlineQueue.label`, `offlineQueue.savedPrice`, `offlineQueue.savedPost`, `offlineQueue.synced` — offline queue label, saved messages and back-online message
- `lang.loadError` — message when a draft-language file cannot be loaded (for example, offline with no cached copy)

## New draft text by language

### ki

| Key | Round 11 draft (to review) | English reference |
|---|---|---|
| `installTip.title` | Ongerera Mavuno kũrĩ skrini ya mbere ya thimu yaku | Add Mavuno to your home screen |
| `installTip.body` | Iga Mavuno thimu-ini yaku. Ĩhumbũraga ta mũteng'ere na ĩtũmĩkaga hatarĩ intaneti. | Keep Mavuno on your phone. It opens like an app and works offline. |
| `installTip.dismiss` | Tiguo rĩu | Not now |
| `offlineQueue.label` | Kĩigũĩte thimu-ini ĩno, gĩtĩndĩgĩtwo | Saved on this phone, not sent yet |
| `offlineQueue.savedPrice` | Kĩigũĩte thimu-ini ĩno, gĩtĩndĩgĩtwo. Gĩgacokanĩrio thutha. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.savedPost` | Kĩigũĩte thimu-ini ĩno, gĩtĩndĩgĩtwo. Gĩgacokanĩrio thutha. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.synced` | Ũrĩ intaneti-ini rĩngĩ. Indũ ciaku iria ciigĩtĩre nĩ tayari. | Back online. Your saved items are ready. |
| `lang.loadError` | Rũthiomi rũũ ntirũahotete kũtungatĩrwo. Rora mũkanda waku na ũgerie rĩngĩ. | Could not load this language. Check your connection and try again. |

### luo

| Key | Round 11 draft (to review) | English reference |
|---|---|---|
| `installTip.title` | Med Mavuno e skrin maduong' mar simu | Add Mavuno to your home screen |
| `installTip.body` | Ket Mavuno e simu. Ofungore ka programa kendo tiyo maonge intanet. | Keep Mavuno on your phone. It opens like an app and works offline. |
| `installTip.dismiss` | Ok sani | Not now |
| `offlineQueue.label` | Osero e simu ma, pok oori | Saved on this phone, not sent yet |
| `offlineQueue.savedPrice` | Osero e simu ma, pok oori. Biro losore bang'e. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.savedPost` | Osero e simu ma, pok oori. Biro losore bang'e. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.synced` | Idwogoe e intanet. Gik mosek e simu in gi teko sani. | Back online. Your saved items are ready. |
| `lang.loadError` | Dhok ma ok nyal ket e tich. Rangri intanet mari kendo item teni. | Could not load this language. Check your connection and try again. |

### kam

| Key | Round 11 draft (to review) | English reference |
|---|---|---|
| `installTip.title` | Ongela Mavuno kwa skrini ya mbee ya simu yaku | Add Mavuno to your home screen |
| `installTip.body` | Ika Mavuno simuini yaku. Ĩyathukũla ta mũteng'ele na ĩtũmĩka ũtethye intaneti. | Keep Mavuno on your phone. It opens like an app and works offline. |
| `installTip.dismiss` | Ti ĩndĩ yĩu | Not now |
| `offlineQueue.label` | Ĩtũmĩtwo simu ĩnu, ndĩndũmĩtwo | Saved on this phone, not sent yet |
| `offlineQueue.savedPrice` | Ĩtũmĩtwo simu ĩnu, ndĩndũmĩtwo. Ĩkabwĩa mbee. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.savedPost` | Ĩtũmĩtwo simu ĩnu, ndĩndũmĩtwo. Ĩkabwĩa mbee. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.synced` | Wĩ intanetiinĩ ĩngĩ. Indũ syaku sya ĩtũmĩtwo syĩ tayari. | Back online. Your saved items are ready. |
| `lang.loadError` | Ĩthyomo ĩnu ndĩtonya kũtũmĩka. Nzenge intaneti yaku na ũtingĩe. | Could not load this language. Check your connection and try again. |

### bxk

| Key | Round 11 draft (to review) | English reference |
|---|---|---|
| `installTip.title` | Metela Mavuno khu skrini ya kwanza ya simu yao | Add Mavuno to your home screen |
| `installTip.body` | Rekha Mavuno mu simu yao. Kabukulanga shifana nende app khandi kakholekha butoka internet. | Keep Mavuno on your phone. It opens like an app and works offline. |
| `installTip.dismiss` | Sasa tawuli | Not now |
| `offlineQueue.label` | Kabwiilwe khu simu ino, kakhali kokhurumwa | Saved on this phone, not sent yet |
| `offlineQueue.savedPrice` | Kabwiilwe khu simu ino, kakhali kokhurumwa. Kalakhalifuha munyuma. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.savedPost` | Kabwiilwe khu simu ino, kakhali kokhurumwa. Kalakhalifuha munyuma. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.synced` | Wakobolae khu internet. Bintu biao ebwiilwe bilimo tayari. | Back online. Your saved items are ready. |
| `lang.loadError` | Lulomo luno lulakhinyalila khufuna. Reba internet yao khandi uleme. | Could not load this language. Check your connection and try again. |

### so

| Key | Round 11 draft (to review) | English reference |
|---|---|---|
| `installTip.title` | Ku dar Mavuno shaashadda guriga taleefanka | Add Mavuno to your home screen |
| `installTip.body` | Mavuno ku hay taleefankaaga. Wuxuu u furmaa sida app wuxuuna ka shaqeeyaa internet la'aan. | Keep Mavuno on your phone. It opens like an app and works offline. |
| `installTip.dismiss` | Hadda ma aha | Not now |
| `offlineQueue.label` | Waxaa lagu kaydiyay taleefankan, wali lama dirin | Saved on this phone, not sent yet |
| `offlineQueue.savedPrice` | Waxaa lagu kaydiyay taleefankan, wali lama dirin. Waa la isku waafajin doonaa hadhow. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.savedPost` | Waxaa lagu kaydiyay taleefankan, wali lama dirin. Waa la isku waafajin doonaa hadhow. | Saved on this phone, not sent yet. It will sync later. |
| `offlineQueue.synced` | Waad ku soo noqotay internet. Waxyaabahaaga kaydsan hadda waa diyaar. | Back online. Your saved items are ready. |
| `lang.loadError` | Luuqaddan lama soo rari karo. Hubi internetkaaga oo isku day mar kale. | Could not load this language. Check your connection and try again. |
