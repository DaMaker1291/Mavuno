# Draft-language review list — Round 21

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 21 adds the **"Your farm today"** summary card at the top of the Home screen: up to three short lines (harvest, prices, unsent items), each a large button that opens the matching screen, or one honest line when nothing needs the farmer. It adds **16 new strings** under the `today.*` group.

All draft text below lives in `EXTRA_PACKS.<code>.strings.today` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND21` in `lang-packs.js`. The card is drawn only from data already stored on the phone (saved plantings, the stored price as-of date and the offline queue); it makes no network request and invents no number or date.

## Key facts to check when reviewing

- The card shows at most three lines, in this order: harvest, prices, unsent. Each line is one `<button>` at least 48 px tall with the visible words and a separate `aria-label`.
- Harvest line: `today.harvestReady` / `today.harvestReadyOne` count plantings whose harvest day is today or earlier (never a negative day count); `today.harvestSoon` / `today.harvestSoonOne` name the nearest planting due within 14 days. When neither applies the line is left out.
- Prices line: `today.pricesSaved` fills `{date}` with the stored price data date (the as-of date shown on the price board, formatted like "15 Nov 2026"). When the chosen region has no stored price data the app says `today.pricesNone` plainly instead of inventing a date.
- Unsent line: only appears when the offline queue holds something. `today.queuePrice` / `today.queuePriceOne` for queued prices, `today.queuePost` / `today.queuePostOne` for queued surplus posts, and `today.queueItems` when both kinds are waiting. The button opens the screen that holds the queue (Prices when a price is waiting, otherwise Surplus).
- When all three are empty the card shows only `today.nothing` and no buttons.
- `today.ariaHarvest`, `today.ariaPrices` and `today.ariaQueue` are screen-reader labels: `{text}` is the visible line and `{screen}` is the translated name of the screen the button opens (`nav.prices` or `nav.surplus`).
- The Home "Hear this page" read-aloud script includes the card heading and its visible lines (or the "nothing needs you" line).
- Singular and plural are separate keys (`harvestReady` / `harvestReadyOne`, `harvestSoon` / `harvestSoonOne`, `queuePrice` / `queuePriceOne`, `queuePost` / `queuePostOne`) so each language can read naturally. Keep every `{placeholder}` exactly as written.

## What the card says (English and Kiswahili)

| Key | English (`en`) | Kiswahili (`sw`) |
|---|---|---|
| `today.title` | Your farm today | Shamba lako leo |
| `today.nothing` | Nothing needs you today | Hakuna kinachohitaji leo |
| `today.harvestReady` | {n} crops ready to harvest | Mazao {n} yako tayari kuvuna |
| `today.harvestReadyOne` | 1 crop ready to harvest | Zao 1 liko tayari kuvuna |
| `today.harvestSoon` | {crop} ready in {n} days | {crop} itakuwa tayari baada ya siku {n} |
| `today.harvestSoonOne` | {crop} ready in 1 day | {crop} itakuwa tayari baada ya siku 1 |
| `today.pricesSaved` | Prices saved {date} | Bei zimehifadhiwa {date} |
| `today.pricesNone` | No price is saved yet | Hakuna bei iliyohifadhiwa bado |
| `today.queuePrice` | {n} prices waiting to send | Bei {n} zinasubiri kutumwa |
| `today.queuePriceOne` | 1 price waiting to send | Bei 1 inasubiri kutumwa |
| `today.queuePost` | {n} surplus posts waiting to send | Matangazo {n} ya ziada yanasubiri kutumwa |
| `today.queuePostOne` | 1 surplus post waiting to send | Tangazo 1 la ziada linasubiri kutumwa |
| `today.queueItems` | {n} items waiting to send | Vitu {n} vinasubiri kutumwa |
| `today.ariaHarvest` | {text}. Open harvest countdown | {text}. Fungua hesabu ya siku za mavuno |
| `today.ariaPrices` | {text}. Open price board | {text}. Fungua ubao wa bei |
| `today.ariaQueue` | {text}. Open {screen} | {text}. Fungua {screen} |

## Gĩkũyũ (`ki`) — unchecked draft

Uses the words already in the Kikuyu pack: "thogora" (prices), "kĩrĩũ" (surplus), "kũrĩa" (to harvest, as in `countdown.readyToday`), "kũtũmwo" (to be sent, as in `offlineQueue.count`). Check especially `today.harvestSoonOne` ("rũciũ" = tomorrow) and the two queue-post lines.

| Key | Draft (Gĩkũyũ) | English for comparison |
|---|---|---|
| `today.title` | Mũgũnda waku ũmũthĩ | Your farm today |
| `today.nothing` | Gũtirĩ kĩndũ kĩngĩhokerera ũmũthĩ | Nothing needs you today |
| `today.harvestReady` | Mĩmera {n} ĩrĩ tayari kũrĩa | {n} crops ready to harvest |
| `today.harvestReadyOne` | Mũmera 1 ũrĩ tayari kũrĩa | 1 crop ready to harvest |
| `today.harvestSoon` | {crop} ĩgĩkĩra tayari kũrĩa thutha wa mĩthenya {n} | {crop} ready in {n} days |
| `today.harvestSoonOne` | {crop} ĩgĩkĩra tayari kũrĩa rũciũ | {crop} ready in 1 day |
| `today.pricesSaved` | Thogora ihĩndĩirwo {date} | Prices saved {date} |
| `today.pricesNone` | Gũtirĩ thogora ũhĩndĩirwo bado | No price is saved yet |
| `today.queuePrice` | Thogora {n} ĩrĩ kũtũmwo | {n} prices waiting to send |
| `today.queuePriceOne` | Thogora 1 ĩrĩ kũtũmwo | 1 price waiting to send |
| `today.queuePost` | Ihinda {n} cia kĩrĩũ irĩ kũtũmwo | {n} surplus posts waiting to send |
| `today.queuePostOne` | Ihinda 1 rĩa kĩrĩũ rĩrĩ kũtũmwo | 1 surplus post waiting to send |
| `today.queueItems` | Indo {n} irĩ kũtũmwo | {n} items waiting to send |
| `today.ariaHarvest` | {text}. Fungũra kũbara mĩthenya ya makũrĩmo | {text}. Open harvest countdown |
| `today.ariaPrices` | {text}. Fungũra ũbati wa thogora | {text}. Open price board |
| `today.ariaQueue` | {text}. Fungũra {screen} | {text}. Open {screen} |

## Dholuo (`luo`) — unchecked draft

Uses the words already in the Dholuo pack: "nengo" (prices), "chiemo" (surplus), "keyo" (harvest), "kiny" (tomorrow). Check especially `today.harvestReady` / `today.harvestReadyOne` ("cham ... ikruok keyo") and `today.queuePost`.

| Key | Draft (Dholuo) | English for comparison |
|---|---|---|
| `today.title` | Puodho mari kawuono | Your farm today |
| `today.nothing` | Onge gimoro makedo kodi kawuono | Nothing needs you today |
| `today.harvestReady` | Cham {n} ikruok keyo | {n} crops ready to harvest |
| `today.harvestReadyOne` | Cham 1 okruok keyo | 1 crop ready to harvest |
| `today.harvestSoon` | {crop} nobedie ikruok bang' ndalo {n} | {crop} ready in {n} days |
| `today.harvestSoonOne` | {crop} nobedie ikruok kiny | {crop} ready in 1 day |
| `today.pricesSaved` | Nengo osegore {date} | Prices saved {date} |
| `today.pricesNone` | Onge nengo mosegore pod | No price is saved yet |
| `today.queuePrice` | Nengo {n} nitie koro mondo ior | {n} prices waiting to send |
| `today.queuePriceOne` | Nengo 1 nitie koro mondo ior | 1 price waiting to send |
| `today.queuePost` | Wach moch {n} nitie koro mondo ior | {n} surplus posts waiting to send |
| `today.queuePostOne` | Wach moch 1 nitie koro mondo ior | 1 surplus post waiting to send |
| `today.queueItems` | Gik {n} nitie koro mondo ior | {n} items waiting to send |
| `today.ariaHarvest` | {text}. Yab kwan ndalo keyo | {text}. Open harvest countdown |
| `today.ariaPrices` | {text}. Yab bwoy nengo | {text}. Open price board |
| `today.ariaQueue` | {text}. Yab {screen} | {text}. Open {screen} |

## Kikamba (`kam`) — unchecked draft

Uses the words already in the Kikamba pack: "bei" (prices), "lĩu" (surplus), "kũĩta" (to harvest), "ũnĩ" (tomorrow). Check especially the queue lines and `today.harvestSoon`.

| Key | Draft (Kikamba) | English for comparison |
|---|---|---|
| `today.title` | Mũgũnda waku ũmũnthĩ | Your farm today |
| `today.nothing` | Gũtirĩ kĩndũ kĩngĩkwenda ũmũnthĩ | Nothing needs you today |
| `today.harvestReady` | Mĩmera {n} ĩtayari kũĩta | {n} crops ready to harvest |
| `today.harvestReadyOne` | Mũmera 1 ũtayari kũĩta | 1 crop ready to harvest |
| `today.harvestSoon` | {crop} ĩkatayari kũĩta ĩtina wa mĩthenya {n} | {crop} ready in {n} days |
| `today.harvestSoonOne` | {crop} ĩkatayari kũĩta ũnĩ | {crop} ready in 1 day |
| `today.pricesSaved` | Bei syahĩndĩwe {date} | Prices saved {date} |
| `today.pricesNone` | Gũtirĩ bei ĩhĩndĩwe bado | No price is saved yet |
| `today.queuePrice` | Bei {n} syĩ kũtũmwa | {n} prices waiting to send |
| `today.queuePriceOne` | Bei 1 ĩĩ kũtũmwa | 1 price waiting to send |
| `today.queuePost` | Mĩsango {n} ya lĩu ĩrĩ kũtũmwa | {n} surplus posts waiting to send |
| `today.queuePostOne` | Mũsango 1 wa lĩu ũrĩ kũtũmwa | 1 surplus post waiting to send |
| `today.queueItems` | Indũ {n} syĩ kũtũmwa | {n} items waiting to send |
| `today.ariaHarvest` | {text}. Tegũla kũbala mĩthenya ya mavuno | {text}. Open harvest countdown |
| `today.ariaPrices` | {text}. Tegũla ũbati wa bei | {text}. Open price board |
| `today.ariaQueue` | {text}. Tegũla {screen} | {text}. Open {screen} |

## Lubukusu (`bxk`) — unchecked draft

Uses the words already in the Lubukusu pack: "pei" (prices), "khulia" (surplus), "khweya" (harvest), "mangwana" (tomorrow). Check especially `today.title`, the queue lines and the aria labels.

| Key | Draft (Lubukusu) | English for comparison |
|---|---|---|
| `today.title` | Ebisambu byao lero | Your farm today |
| `today.nothing` | Nabula eshindu eshindi khukhuyeta lero | Nothing needs you today |
| `today.harvestReady` | Ebilimo {n} bili butswa khweya | {n} crops ready to harvest |
| `today.harvestReadyOne` | Ekilimo 1 kili butswa khweya | 1 crop ready to harvest |
| `today.harvestSoon` | {crop} biliba butswa khweya khulondelwa nende tsinyanga {n} | {crop} ready in {n} days |
| `today.harvestSoonOne` | {crop} biliba butswa khweya mangwana | {crop} ready in 1 day |
| `today.pricesSaved` | Pei tsikabwiilwe {date} | Prices saved {date} |
| `today.pricesNone` | Nabula pei yosi yabwiilwe rungu | No price is saved yet |
| `today.queuePrice` | Pei {n} tsili khurumwa | {n} prices waiting to send |
| `today.queuePriceOne` | Pei 1 ili khurumwa | 1 price waiting to send |
| `today.queuePost` | Tsimbuli {n} tsia khulia tsili khurumwa | {n} surplus posts waiting to send |
| `today.queuePostOne` | Embuli 1 ya khulia ili khurumwa | 1 surplus post waiting to send |
| `today.queueItems` | Ebindu {n} bili khurumwa | {n} items waiting to send |
| `today.ariaHarvest` | {text}. Kungula khubala tsinyanga tsa khweya | {text}. Open harvest countdown |
| `today.ariaPrices` | {text}. Kungula ebodi ya pei | {text}. Open price board |
| `today.ariaQueue` | {text}. Kungula {screen} | {text}. Open {screen} |

## Soomaali (`so`) — unchecked draft

Uses the words already in the Soomaali pack: "qiimaha" (prices), "dheeraad" (surplus), "goosashada" (harvest), "berri" (tomorrow). Check especially the singular queue lines and the aria labels.

| Key | Draft (Soomaali) | English for comparison |
|---|---|---|
| `today.title` | Beerahaaga maanta | Your farm today |
| `today.nothing` | Ma jiraan wax maanta kuu baahan | Nothing needs you today |
| `today.harvestReady` | Dalag {n} ayaa diyaar u ah goosashada | {n} crops ready to harvest |
| `today.harvestReadyOne` | Dalag 1 ayaa diyaar u ah goosashada | 1 crop ready to harvest |
| `today.harvestSoon` | {crop} wuxuu diyaar noqon doonaa {n} maalmood | {crop} ready in {n} days |
| `today.harvestSoonOne` | {crop} wuxuu diyaar noqon doonaa berri | {crop} ready in 1 day |
| `today.pricesSaved` | Qiimaha la kaydiyay {date} | Prices saved {date} |
| `today.pricesNone` | Weli qiime lama kaydin | No price is saved yet |
| `today.queuePrice` | Qiime {n} ayaa sugaya in la diro | {n} prices waiting to send |
| `today.queuePriceOne` | Qiime 1 ayaa sugaya in la diro | 1 price waiting to send |
| `today.queuePost` | Ogeysiis {n} oo dheeraad ah ayaa sugaya in la diro | {n} surplus posts waiting to send |
| `today.queuePostOne` | Ogeysiis 1 oo dheeraad ah ayaa sugaya in la diro | 1 surplus post waiting to send |
| `today.queueItems` | Walxaha {n} ayaa sugaya in la diro | {n} items waiting to send |
| `today.ariaHarvest` | {text}. Fur tirada goosashada | {text}. Open harvest countdown |
| `today.ariaPrices` | {text}. Fur sabuuradda qiimaha | {text}. Open price board |
| `today.ariaQueue` | {text}. Fur {screen} | {text}. Open {screen} |

## Singular crop words for the "1 day" line (new in Round 21)

When a crop is due tomorrow, the card names the crop in the singular: **"Tomato ready in 1 day"**, never "Tomatoes ready in 1 day". English and Kiswahili use their own checked words below; the five draft languages add a small `cropsOne` group with machine drafts that need the same native-speaker check as the rest of the pack.

| Key | English (checked) | Kiswahili (checked) |
| --- | --- | --- |
| `cropsOne.maize` | Maize | Mahindi |
| `cropsOne.tomato` | Tomato | Nyanya |

Draft `cropsOne` words (unchecked, listed here so a reviewer can approve or correct them):

| Language | `cropsOne.maize` | `cropsOne.tomato` |
| --- | --- | --- |
| Gĩkũyũ (`ki`) | Mbembe | Nyanya |
| Dholuo (`luo`) | Oduma | Nyanya |
| Kikamba (`kam`) | Mbemba | Inyaanya |
| Lubukusu (`bxk`) | Kamayindi | Enyanya |
| Soomaali (`so`) | Galley | Yaanyo |

These words are drafts and are recorded as such in `DRAFT_REVIEW_ROUND21` in `lang-packs.js` (`cropsOne.maize`, `cropsOne.tomato` after the 16 `today.*` keys).

## Status and what is still needed

- These five columns are **machine drafts** and have not been checked by a native speaker. They are labelled as drafts in the About screen and in the language picker, exactly like the other draft text in Mavuno.
- A reviewer should read the card aloud in each language at 320 px with the largest text size, check that the singular lines read naturally, and confirm that "waiting to send" and "ready to harvest" do not sound like the app has already sent or harvested anything.
- No line claims a fact the app cannot know: no price date unless one is stored, no day count for a crop without a harvest day, and no unsent line when the queue is empty.
