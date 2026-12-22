# Draft-language review list — Round 18

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 18 adds the new **My sales** screen (sales log). It adds **47 new strings** under `sales.*` plus one new tab word, `nav.sales`, to English, Kiswahili and all five draft languages. The English and Kiswahili text is written and checked in `app.js`; the five drafts below are machine drafts that no native speaker has reviewed yet. They may contain mistakes in spelling, grammar or choice of words, and must not be treated as checked translations.

All draft text below lives in `EXTRA_PACKS.<code>.strings.sales` and `EXTRA_PACKS.<code>.strings.nav.sales` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND18` in `lang-packs.js`. Placeholders such as `{kg}`, `{price}`, `{total}`, `{date}`, `{crop}`, `{n}`, `{mine}`, `{theirs}`, `{market}` and `{wfpDate}` are filled by the app with the farmer’s own numbers and words; translators must keep each placeholder exactly as written.

## What the new screen says (English and Kiswahili)

| Key | English (`en`) | Kiswahili (`sw`) |
|---|---|---|
| `sales.title` | My sales | Mauzo yangu |
| `sales.lead` | Record what you sold. It stays on this phone. | Andika ulichouza. Hubaki kwenye simu hii. |
| `sales.formTitle` | Add a sale | Ongeza mauzo |
| `sales.cropLabel` | Crop | Zao |
| `sales.kgLabel` | Kilograms sold | Kilo zilizouzwa |
| `sales.kgPh` | For example: 20 | Kwa mfano: 20 |
| `sales.priceLabel` | Price per kg in KES | Bei kwa kilo kwa KES |
| `sales.pricePh` | For example: 62 | Kwa mfano: 62 |
| `sales.save` | Save sale | Hifadhi mauzo |
| `sales.saved` | Sale saved | Mauzo yamehifadhiwa |
| `sales.deleted` | Sale deleted | Mauzo yamefutwa |
| `sales.errKg` | Enter kilograms as a whole number from 1 to 100000. | Andika kilo kwa namba kamili kuanzia 1 hadi 100000. |
| `sales.errPrice` | Enter a price per kg as a whole number from 1 to 1000000. | Andika bei kwa kilo kwa namba kamili kuanzia 1 hadi 1000000. |
| `sales.summaryTitle` | Summary | Muhtasari |
| `sales.summaryAria` | Sales summary: last 30 days and all time | Muhtasari wa mauzo: siku 30 zilizopita na muda wote |
| `sales.period30` | Last 30 days | Siku 30 zilizopita |
| `sales.periodAll` | All time | Muda wote |
| `sales.colSales` | Sales | Mauzo |
| `sales.colKg` | kg | kg |
| `sales.colKes` | KES | KES |
| `sales.listTitle` | Saved sales | Mauzo yaliyohifadhiwa |
| `sales.listNote` | Newest first. Only on this phone. | Mapya kwanza. Kwenye simu hii tu. |
| `sales.emptyTitle` | No saved sales yet. | Hakuna mauzo yaliyohifadhiwa bado. |
| `sales.emptyBody` | Add a sale to keep your own record. It stays on this phone. | Ongeza mauzo ili kuhifadhi kumbukumbu yako. Hubaki kwenye simu hii. |
| `sales.addFirst` | Add your first sale | Ongeza mauzo yako ya kwanza |
| `sales.colCrop` | Crop | Zao |
| `sales.colPrice` | KES per kg | KES kwa kilo |
| `sales.colTotal` | Total KES | Jumla ya KES |
| `sales.colDate` | Date | Tarehe |
| `sales.delete` | Delete | Futa |
| `sales.deleteAria` | Delete sale: {crop}, {kg} kg, {date} | Futa mauzo: {crop}, kilo {kg}, {date} |
| `sales.confirmTitle` | Delete this sale? | Futa mauzo haya? |
| `sales.confirmBody` | {crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone. | {crop}: kilo {kg} kwa KES {price} kwa kilo tarehe {date}. Jumla KES {total}. Haya hayawezi kurudishwa. |
| `sales.confirmYes` | Yes, delete sale | Ndiyo, futa mauzo |
| `sales.confirmNo` | Keep sale | Acha mauzo |
| `sales.shareTitle` | Share my sales log | Shiriki orodha ya mauzo |
| `sales.shareNote` | Sends only what you sold: crop, kg, price, total and date. | Inatuma tu ulichouza: zao, kilo, bei, jumla na tarehe. |
| `sales.shareNone` | Add a sale first. Then you can share your log. | Ongeza mauzo kwanza. Kisha unaweza kushiriki orodha yako. |
| `sales.shareWaAria` | Share my sales log on WhatsApp | Shiriki orodha ya mauzo kwenye WhatsApp |
| `sales.shareSmsAria` | Share my sales log by SMS | Shiriki orodha ya mauzo kwa SMS |
| `sales.shareHeading` | My sales (Mavuno) | Mauzo yangu (Mavuno) |
| `sales.shareLine` | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES | {date}: {crop}, kilo {kg} kwa KES {price} kwa kilo = KES {total} |
| `sales.shareLast30` | Last 30 days: {n} sales, {kg} kg, {total} KES | Siku 30 zilizopita: mauzo {n}, kilo {kg}, KES {total} |
| `sales.shareAll` | All time: {n} sales, {kg} kg, {total} KES | Muda wote: mauzo {n}, kilo {kg}, KES {total} |
| `sales.shareFoot` | My own record from Mavuno. | Kumbukumbu yangu mwenyewe kutoka Mavuno. |
| `sales.compare` | You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}). | Uliuza kwa KES {mine} kwa kilo tarehe {date}. Bei inayoonyeshwa hapa ni karibu KES {theirs} kwa kilo ({market}, WFP {wfpDate}). |
| `sales.compareNote` | This compares your own record only. WFP prices are not today's local price. | Hii inalinganisha kumbukumbu yako mwenyewe tu. Bei za WFP si bei ya leo sokoni. |
| `nav.sales` | Sales | Mauzo |

Notes on the checked text:
- `sales.saved` ("Sale saved") and `sales.deleted` ("Sale deleted") are the two polite live-region announcements, and also the visible status line under the form.
- `sales.compare` and `sales.compareNote` are the honest line shown on a crop price screen only when the farmer has saved a sale for that crop. It compares the farmer’s own last sold price with the WFP market price shown on the same screen, and says plainly that it is their own record only and that WFP prices are not today’s local price.
- `sales.shareHeading`, `sales.shareLine`, `sales.shareLast30`, `sales.shareAll` and `sales.shareFoot` build the plain-text log shared by WhatsApp or SMS. It contains only what the farmer sold: crop, kilograms, price per kg, total and date.

## Keys added in all five draft languages (48)

- `sales.title`
- `sales.lead`
- `sales.formTitle`
- `sales.cropLabel`
- `sales.kgLabel`
- `sales.kgPh`
- `sales.priceLabel`
- `sales.pricePh`
- `sales.save`
- `sales.saved`
- `sales.deleted`
- `sales.errKg`
- `sales.errPrice`
- `sales.summaryTitle`
- `sales.summaryAria`
- `sales.period30`
- `sales.periodAll`
- `sales.colSales`
- `sales.colKg`
- `sales.colKes`
- `sales.listTitle`
- `sales.listNote`
- `sales.emptyTitle`
- `sales.emptyBody`
- `sales.addFirst`
- `sales.colCrop`
- `sales.colPrice`
- `sales.colTotal`
- `sales.colDate`
- `sales.delete`
- `sales.deleteAria`
- `sales.confirmTitle`
- `sales.confirmBody`
- `sales.confirmYes`
- `sales.confirmNo`
- `sales.shareTitle`
- `sales.shareNote`
- `sales.shareNone`
- `sales.shareWaAria`
- `sales.shareSmsAria`
- `sales.shareHeading`
- `sales.shareLine`
- `sales.shareLast30`
- `sales.shareAll`
- `sales.shareFoot`
- `sales.compare`
- `sales.compareNote`
- `nav.sales` — short tab word for the new screen

## New draft text by language

### ki (Gĩkũyũ)

| Key | Round 18 draft (to review) | English reference |
|---|---|---|
| `nav.sales` | Mauzo | Sales |
| `sales.title` | Mauzo makwa | My sales |
| `sales.lead` | Andĩka ũrĩa wendirie. Ikaga thimũ-inĩ ĩĩ. | Record what you sold. It stays on this phone. |
| `sales.formTitle` | Ongererera mauzo | Add a sale |
| `sales.cropLabel` | Mũmera | Crop |
| `sales.kgLabel` | Kilo iria wendirie | Kilograms sold |
| `sales.kgPh` | Kwa ngerekano: 20 | For example: 20 |
| `sales.priceLabel` | Thogora kwa kilo na KES | Price per kg in KES |
| `sales.pricePh` | Kwa ngerekano: 62 | For example: 62 |
| `sales.save` | Iga mauzo | Save sale |
| `sales.saved` | Mauzo nĩ maigĩtĩwe | Sale saved |
| `sales.deleted` | Mauzo nĩ mathĩnĩtwe | Sale deleted |
| `sales.errKg` | Andĩka kilo ta namba ĩothe kũrĩ 1 nginya 100000. | Enter kilograms as a whole number from 1 to 100000. |
| `sales.errPrice` | Andĩka thogora kwa kilo ta namba ĩothe kũrĩ 1 nginya 1000000. | Enter a price per kg as a whole number from 1 to 1000000. |
| `sales.summaryTitle` | Kĩrĩta kĩa mauzo | Summary |
| `sales.summaryAria` | Kĩrĩta kĩa mauzo: mĩthenya 30 mĩthiru na ihinda rĩothe | Sales summary: last 30 days and all time |
| `sales.period30` | Mĩthenya 30 mĩthiru | Last 30 days |
| `sales.periodAll` | Ihinda rĩothe | All time |
| `sales.colSales` | Mauzo | Sales |
| `sales.colKg` | kg | kg |
| `sales.colKes` | KES | KES |
| `sales.listTitle` | Mauzo maigĩtĩre | Saved sales |
| `sales.listNote` | Ma haana mbere. Thimũ-inĩ ĩĩ o. | Newest first. Only on this phone. |
| `sales.emptyTitle` | Gũtirĩ mauzo maigĩtĩre. | No saved sales yet. |
| `sales.emptyBody` | Ongererera mauzo nĩguo ũige kumbukumbu yaku. Ikaga thimũ-inĩ ĩĩ. | Add a sale to keep your own record. It stays on this phone. |
| `sales.addFirst` | Ongererera mauzo maku ma mbere | Add your first sale |
| `sales.colCrop` | Mũmera | Crop |
| `sales.colPrice` | KES kwa kilo | KES per kg |
| `sales.colTotal` | Jumla ya KES | Total KES |
| `sales.colDate` | Tarĩki | Date |
| `sales.delete` | Thĩnia | Delete |
| `sales.deleteAria` | Thĩnia mauzo: {crop}, kilo {kg}, {date} | Delete sale: {crop}, {kg} kg, {date} |
| `sales.confirmTitle` | Thĩnia mauzo maya? | Delete this sale? |
| `sales.confirmBody` | {crop}: kilo {kg} kwa KES {price} kwa kilo tarĩki {date}. Jumla KES {total}. Maya matingĩhĩndũrĩka. | {crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone. |
| `sales.confirmYes` | Ĩĩ, thĩnia mauzo | Yes, delete sale |
| `sales.confirmNo` | Tiga mauzo | Keep sale |
| `sales.shareTitle` | Gawana mũtaratara wa mauzo | Share my sales log |
| `sales.shareNote` | Ĩtũmaga o ũrĩa wendirie: mũmera, kilo, thogora, jumla na tarĩki. | Sends only what you sold: crop, kg, price, total and date. |
| `sales.shareNone` | Ongererera mauzo mbere. Hĩndĩ ĩno nĩ ũngĩgawana mũtaratara waku. | Add a sale first. Then you can share your log. |
| `sales.shareWaAria` | Gawana mũtaratara wa mauzo kwa WhatsApp | Share my sales log on WhatsApp |
| `sales.shareSmsAria` | Gawana mũtaratara wa mauzo na SMS | Share my sales log by SMS |
| `sales.shareHeading` | Mauzo makwa (Mavuno) | My sales (Mavuno) |
| `sales.shareLine` | {date}: {crop}, kilo {kg} kwa KES {price} kwa kilo = KES {total} | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES |
| `sales.shareLast30` | Mĩthenya 30 mĩthiru: mauzo {n}, kilo {kg}, KES {total} | Last 30 days: {n} sales, {kg} kg, {total} KES |
| `sales.shareAll` | Ihinda rĩothe: mauzo {n}, kilo {kg}, KES {total} | All time: {n} sales, {kg} kg, {total} KES |
| `sales.shareFoot` | Kumbukumbu yakwa mwene kuuma Mavuno. | My own record from Mavuno. |
| `sales.compare` | Wendirie kwa KES {mine} kwa kilo tarĩki {date}. Thogora ũrĩa ũnyonekaga haha nĩ ta KES {theirs} kwa kilo ({market}, WFP {wfpDate}). | You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}). |
| `sales.compareNote` | Ũũ ũlinganagia kumbukumbu yaku mwene o. Thogora cia WFP ti thogora wa leo sokoni. | This compares your own record only. WFP prices are not today's local price. |

### luo (Dholuo)

| Key | Round 18 draft (to review) | English reference |
|---|---|---|
| `nav.sales` | Ng'iecho | Sales |
| `sales.title` | Ng'iecho maga | My sales |
| `sales.lead` | Ndik gima iusoe. Odong' e simu ma. | Record what you sold. It stays on this phone. |
| `sales.formTitle` | Med ng'iecho | Add a sale |
| `sales.cropLabel` | Cham | Crop |
| `sales.kgLabel` | Kilo miuso | Kilograms sold |
| `sales.kgPh` | Kuom ranyisi: 20 | For example: 20 |
| `sales.priceLabel` | Nengo mar kilo e KES | Price per kg in KES |
| `sales.pricePh` | Kuom ranyisi: 62 | For example: 62 |
| `sales.save` | Kan ng'iecho | Save sale |
| `sales.saved` | Ng'iecho okane | Sale saved |
| `sales.deleted` | Ng'iecho osegol | Sale deleted |
| `sales.errKg` | Ndik kilo kaka namba achiel kochakore e 1 nyaka 100000. | Enter kilograms as a whole number from 1 to 100000. |
| `sales.errPrice` | Ndik nengo mar kilo kaka namba achiel kochakore e 1 nyaka 1000000. | Enter a price per kg as a whole number from 1 to 1000000. |
| `sales.summaryTitle` | Ler mar ng'iecho | Summary |
| `sales.summaryAria` | Ler mar ng'iecho: ndalo 30 mokalo gi ndalo duto | Sales summary: last 30 days and all time |
| `sales.period30` | Ndalo 30 mokalo | Last 30 days |
| `sales.periodAll` | Ndalo duto | All time |
| `sales.colSales` | Ng'iecho | Sales |
| `sales.colKg` | kg | kg |
| `sales.colKes` | KES | KES |
| `sales.listTitle` | Ng'iecho mokane | Saved sales |
| `sales.listNote` | Manyien mokwongo. E simu ma kende. | Newest first. Only on this phone. |
| `sales.emptyTitle` | Pod onge ng'iecho mokane. | No saved sales yet. |
| `sales.emptyBody` | Med ng'iecho mondo ikan rekod mari. Odong' e simu ma. | Add a sale to keep your own record. It stays on this phone. |
| `sales.addFirst` | Med ng'iecho mari mokwongo | Add your first sale |
| `sales.colCrop` | Cham | Crop |
| `sales.colPrice` | KES e kilo | KES per kg |
| `sales.colTotal` | Duto KES | Total KES |
| `sales.colDate` | Odiechieng | Date |
| `sales.delete` | Golo | Delete |
| `sales.deleteAria` | Gol ng'iecho: {crop}, kilo {kg}, {date} | Delete sale: {crop}, {kg} kg, {date} |
| `sales.confirmTitle` | Gol ng'iecho ma? | Delete this sale? |
| `sales.confirmBody` | {crop}: kilo {kg} kuom KES {price} e kilo odiechieng {date}. Duto KES {total}. Ma ok nyal loki. | {crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone. |
| `sales.confirmYes` | Ee, gol ng'iecho | Yes, delete sale |
| `sales.confirmNo` | We ng'iecho | Keep sale |
| `sales.shareTitle` | Pog list mar ng'iecho | Share my sales log |
| `sales.shareNote` | Oro mana gima iusoe: cham, kilo, nengo, duto kod odiechieng. | Sends only what you sold: crop, kg, price, total and date. |
| `sales.shareNone` | Med ng'iecho mokwongo. Eka inyalo pog list mari. | Add a sale first. Then you can share your log. |
| `sales.shareWaAria` | Pog list mar ng'iecho e WhatsApp | Share my sales log on WhatsApp |
| `sales.shareSmsAria` | Pog list mar ng'iecho gi SMS | Share my sales log by SMS |
| `sales.shareHeading` | Ng'iecho maga (Mavuno) | My sales (Mavuno) |
| `sales.shareLine` | {date}: {crop}, kilo {kg} kuom KES {price} e kilo = KES {total} | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES |
| `sales.shareLast30` | Ndalo 30 mokalo: ng'iecho {n}, kilo {kg}, KES {total} | Last 30 days: {n} sales, {kg} kg, {total} KES |
| `sales.shareAll` | Ndalo duto: ng'iecho {n}, kilo {kg}, KES {total} | All time: {n} sales, {kg} kg, {total} KES |
| `sales.shareFoot` | Rekod maga awuon moa Mavuno. | My own record from Mavuno. |
| `sales.compare` | Ne iuso kuom KES {mine} e kilo odiechieng {date}. Nengo minyis kae chal gi KES {theirs} e kilo ({market}, WFP {wfpDate}). | You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}). |
| `sales.compareNote` | Ma pimo mana rekod mari awuon. Nengo mag WFP ok gin nengo mar rero e soko. | This compares your own record only. WFP prices are not today's local price. |

### kam (Kikamba)

| Key | Round 18 draft (to review) | English reference |
|---|---|---|
| `nav.sales` | Mauzo | Sales |
| `sales.title` | Mauzo makwa | My sales |
| `sales.lead` | Andĩka ĩla wendie. Ĩkalaa simu-inĩ ĩĩ. | Record what you sold. It stays on this phone. |
| `sales.formTitle` | Ongela mauzo | Add a sale |
| `sales.cropLabel` | Mũmela | Crop |
| `sales.kgLabel` | Kilo ila wendie | Kilograms sold |
| `sales.kgPh` | Kwa ngelekanyo: 20 | For example: 20 |
| `sales.priceLabel` | Bei kwa kilo na KES | Price per kg in KES |
| `sales.pricePh` | Kwa ngelekanyo: 62 | For example: 62 |
| `sales.save` | Ĩka mauzo | Save sale |
| `sales.saved` | Mauzo nĩmakĩtwe | Sale saved |
| `sales.deleted` | Mauzo nĩmathĩnĩtwe | Sale deleted |
| `sales.errKg` | Andĩka kilo ta namba ĩmwe kũambĩa 1 nginya 100000. | Enter kilograms as a whole number from 1 to 100000. |
| `sales.errPrice` | Andĩka bei kwa kilo ta namba ĩmwe kũambĩa 1 nginya 1000000. | Enter a price per kg as a whole number from 1 to 1000000. |
| `sales.summaryTitle` | Muhtasari wa mauzo | Summary |
| `sales.summaryAria` | Muhtasari wa mauzo: mĩthenya 30 mĩthiru na ĩvinda yothe | Sales summary: last 30 days and all time |
| `sales.period30` | Mĩthenya 30 mĩthiru | Last 30 days |
| `sales.periodAll` | Ĩvinda yothe | All time |
| `sales.colSales` | Mauzo | Sales |
| `sales.colKg` | kg | kg |
| `sales.colKes` | KES | KES |
| `sales.listTitle` | Mauzo maikĩtwe | Saved sales |
| `sales.listNote` | Ma manya mbeli. Simu-inĩ ĩĩ pe. | Newest first. Only on this phone. |
| `sales.emptyTitle` | Gũtirĩ mauzo maikĩtwe. | No saved sales yet. |
| `sales.emptyBody` | Ongela mauzo nĩguo ũike kumbukumbu yaku. Ĩkalaa simu-inĩ ĩĩ. | Add a sale to keep your own record. It stays on this phone. |
| `sales.addFirst` | Ongela mauzo maku ma mbeli | Add your first sale |
| `sales.colCrop` | Mũmela | Crop |
| `sales.colPrice` | KES kwa kilo | KES per kg |
| `sales.colTotal` | Jumla ya KES | Total KES |
| `sales.colDate` | Tarĩki | Date |
| `sales.delete` | Thĩnia | Delete |
| `sales.deleteAria` | Thĩnia mauzo: {crop}, kilo {kg}, {date} | Delete sale: {crop}, {kg} kg, {date} |
| `sales.confirmTitle` | Thĩnia mauzo maya? | Delete this sale? |
| `sales.confirmBody` | {crop}: kilo {kg} kwa KES {price} kwa kilo tarĩki {date}. Jumla KES {total}. Maya matindĩka ũmũthya. | {crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone. |
| `sales.confirmYes` | Ĩĩ, thĩnia mauzo | Yes, delete sale |
| `sales.confirmNo` | Tiga mauzo | Keep sale |
| `sales.shareTitle` | Gawana mũtaratara wa mauzo | Share my sales log |
| `sales.shareNote` | Ĩtũmaga pe ĩla wendie: mũmela, kilo, bei, jumla na tarĩki. | Sends only what you sold: crop, kg, price, total and date. |
| `sales.shareNone` | Ongela mauzo mbeli. Kisha ũtonya kugawana mũtaratara waku. | Add a sale first. Then you can share your log. |
| `sales.shareWaAria` | Gawana mũtaratara wa mauzo kwa WhatsApp | Share my sales log on WhatsApp |
| `sales.shareSmsAria` | Gawana mũtaratara wa mauzo na SMS | Share my sales log by SMS |
| `sales.shareHeading` | Mauzo makwa (Mavuno) | My sales (Mavuno) |
| `sales.shareLine` | {date}: {crop}, kilo {kg} kwa KES {price} kwa kilo = KES {total} | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES |
| `sales.shareLast30` | Mĩthenya 30 mĩthiru: mauzo {n}, kilo {kg}, KES {total} | Last 30 days: {n} sales, {kg} kg, {total} KES |
| `sales.shareAll` | Ĩvinda yothe: mauzo {n}, kilo {kg}, KES {total} | All time: {n} sales, {kg} kg, {total} KES |
| `sales.shareFoot` | Kumbukumbu yakwa mwene kuuma Mavuno. | My own record from Mavuno. |
| `sales.compare` | Wendie kwa KES {mine} kwa kilo tarĩki {date}. Bei ĩlĩ ĩonikaga hapa nĩ ta KES {theirs} kwa kilo ({market}, WFP {wfpDate}). | You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}). |
| `sales.compareNote` | Ĩĩ ĩlinganyĩsya kumbukumbu yaku mwene pe. Bei sya WFP ti bei ya ĩvinda yĩu ndunyu-inĩ. | This compares your own record only. WFP prices are not today's local price. |

### bxk (Lubukusu)

| Key | Round 18 draft (to review) | English reference |
|---|---|---|
| `nav.sales` | Mauzo | Sales |
| `sales.title` | Bibiyicho biange | My sales |
| `sales.lead` | Andika shia wasa. Bikhalanga khu simu ino. | Record what you sold. It stays on this phone. |
| `sales.formTitle` | Ongeza eshisa | Add a sale |
| `sales.cropLabel` | Ebisaa | Crop |
| `sales.kgLabel` | Kilo shia wasa | Kilograms sold |
| `sales.kgPh` | Khu ngero: 20 | For example: 20 |
| `sales.priceLabel` | Pei khu kilo mu KES | Price per kg in KES |
| `sales.pricePh` | Khu ngero: 62 | For example: 62 |
| `sales.save` | Rinda eshisa | Save sale |
| `sales.saved` | Eshisa shirindiwe | Sale saved |
| `sales.deleted` | Eshisa shifutwe | Sale deleted |
| `sales.errKg` | Andika kilo nga enamba ndala okhurula khu 1 okhula 100000. | Enter kilograms as a whole number from 1 to 100000. |
| `sales.errPrice` | Andika pei khu kilo nga enamba ndala okhurula khu 1 okhula 1000000. | Enter a price per kg as a whole number from 1 to 1000000. |
| `sales.summaryTitle` | Eshisakani shia eshisa | Summary |
| `sales.summaryAria` | Eshisakani shia eshisa: ebise 30 biakhalakho nende ebise biosi | Sales summary: last 30 days and all time |
| `sales.period30` | Ebise 30 biakhalakho | Last 30 days |
| `sales.periodAll` | Ebise biosi | All time |
| `sales.colSales` | Eshisa | Sales |
| `sales.colKg` | kg | kg |
| `sales.colKes` | KES | KES |
| `sales.listTitle` | Eshisa shirindiwe | Saved sales |
| `sales.listNote` | Eshisha khu mbeli. Khu simu ino butswa. | Newest first. Only on this phone. |
| `sales.emptyTitle` | Nabula eshisa eshirindiwe. | No saved sales yet. |
| `sales.emptyBody` | Ongeza eshisa kho urinde ebikhandikha bibio. Bikhalanga khu simu ino. | Add a sale to keep your own record. It stays on this phone. |
| `sales.addFirst` | Ongeza eshisa shiao shia khuuya | Add your first sale |
| `sales.colCrop` | Ebisaa | Crop |
| `sales.colPrice` | KES khu kilo | KES per kg |
| `sales.colTotal` | Jumla KES | Total KES |
| `sales.colDate` | Tariki | Date |
| `sales.delete` | Futa | Delete |
| `sales.deleteAria` | Futa eshisa: {crop}, kilo {kg}, {date} | Delete sale: {crop}, {kg} kg, {date} |
| `sales.confirmTitle` | Futa eshisa shino? | Delete this sale? |
| `sales.confirmBody` | {crop}: kilo {kg} khu KES {price} khu kilo tariki {date}. Jumla KES {total}. Shino shindakhakhalakhwo tawe. | {crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone. |
| `sales.confirmYes` | Ee, futa eshisa | Yes, delete sale |
| `sales.confirmNo` | Lekha eshisa | Keep sale |
| `sales.shareTitle` | Kabana orodha ya eshisa | Share my sales log |
| `sales.shareNote` | Shirumanga butswa shia wasa: ebisaa, kilo, pei, jumla nende tariki. | Sends only what you sold: crop, kg, price, total and date. |
| `sales.shareNone` | Ongeza eshisa khu mbeli. Khandi ni ukhaba ukhakabana orodha yao. | Add a sale first. Then you can share your log. |
| `sales.shareWaAria` | Kabana orodha ya eshisa khu WhatsApp | Share my sales log on WhatsApp |
| `sales.shareSmsAria` | Kabana orodha ya eshisa khu SMS | Share my sales log by SMS |
| `sales.shareHeading` | Eshisa shiange (Mavuno) | My sales (Mavuno) |
| `sales.shareLine` | {date}: {crop}, kilo {kg} khu KES {price} khu kilo = KES {total} | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES |
| `sales.shareLast30` | Ebise 30 biakhalakho: eshisa {n}, kilo {kg}, KES {total} | Last 30 days: {n} sales, {kg} kg, {total} KES |
| `sales.shareAll` | Ebise biosi: eshisa {n}, kilo {kg}, KES {total} | All time: {n} sales, {kg} kg, {total} KES |
| `sales.shareFoot` | Ebikhandikha biange mwene okhurula Mavuno. | My own record from Mavuno. |
| `sales.compare` | Wasa khu KES {mine} khu kilo tariki {date}. Pei shionekhana ano shili nga KES {theirs} khu kilo ({market}, WFP {wfpDate}). | You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}). |
| `sales.compareNote` | Shino shikwananisya ebikhandikha biao mwene butswa. Pei shia WFP si pei ya leru musoko tawe. | This compares your own record only. WFP prices are not today's local price. |

### so (Soomaali)

| Key | Round 18 draft (to review) | English reference |
|---|---|---|
| `nav.sales` | Iibka | Sales |
| `sales.title` | Iibkayga | My sales |
| `sales.lead` | Qor wixii aad iibisay. Waxay ku sii jiraan taleefankan. | Record what you sold. It stays on this phone. |
| `sales.formTitle` | Ku dar iib | Add a sale |
| `sales.cropLabel` | Dalag | Crop |
| `sales.kgLabel` | Kiilo la iibiyay | Kilograms sold |
| `sales.kgPh` | Tusaale: 20 | For example: 20 |
| `sales.priceLabel` | Qiimaha kiilo kasta KES | Price per kg in KES |
| `sales.pricePh` | Tusaale: 62 | For example: 62 |
| `sales.save` | Kaydi iibka | Save sale |
| `sales.saved` | Iibka waa la kaydiyay | Sale saved |
| `sales.deleted` | Iibka waa la tirtiray | Sale deleted |
| `sales.errKg` | Qor kiilo tiro buuxda ah laga bilaabo 1 ilaa 100000. | Enter kilograms as a whole number from 1 to 100000. |
| `sales.errPrice` | Qor qiimaha kiilo kasta tiro buuxda ah laga bilaabo 1 ilaa 1000000. | Enter a price per kg as a whole number from 1 to 1000000. |
| `sales.summaryTitle` | Soo koobid | Summary |
| `sales.summaryAria` | Soo koobidda iibka: 30 maalmood ee ugu dambeeyay iyo wakhti walba | Sales summary: last 30 days and all time |
| `sales.period30` | 30 maalmood ee ugu dambeeyay | Last 30 days |
| `sales.periodAll` | Wakhti walba | All time |
| `sales.colSales` | Iib | Sales |
| `sales.colKg` | kg | kg |
| `sales.colKes` | KES | KES |
| `sales.listTitle` | Iibka la kaydiyay | Saved sales |
| `sales.listNote` | Kuwa cusub marka hore. Taleefankan oo keliya. | Newest first. Only on this phone. |
| `sales.emptyTitle` | Weli iib la kaydiyay ma jiro. | No saved sales yet. |
| `sales.emptyBody` | Ku dar iib si aad u kaydsato diiwaankaaga. Waxay ku sii jiraan taleefankan. | Add a sale to keep your own record. It stays on this phone. |
| `sales.addFirst` | Ku dar iibkaaga ugu horreeya | Add your first sale |
| `sales.colCrop` | Dalag | Crop |
| `sales.colPrice` | KES kiilo kasta | KES per kg |
| `sales.colTotal` | Wadarta KES | Total KES |
| `sales.colDate` | Taariikhda | Date |
| `sales.delete` | Tirtir | Delete |
| `sales.deleteAria` | Tirtir iibka: {crop}, {kg} kg, {date} | Delete sale: {crop}, {kg} kg, {date} |
| `sales.confirmTitle` | Ma tirtiraa iibkan? | Delete this sale? |
| `sales.confirmBody` | {crop}: {kg} kg qiimaha {price} KES kiilo kasta taariikhda {date}. Wadarta {total} KES. Lama celin karo. | {crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone. |
| `sales.confirmYes` | Haa, tirtir iibka | Yes, delete sale |
| `sales.confirmNo` | Ka tag iibka | Keep sale |
| `sales.shareTitle` | Wadaag liiska iibkayga | Share my sales log |
| `sales.shareNote` | Waxay diraysaa oo keliya wixii aad iibisay: dalag, kiilo, qiime, wadar iyo taariikh. | Sends only what you sold: crop, kg, price, total and date. |
| `sales.shareNone` | Marka hore ku dar iib. Kadib waad wadaagi kartaa liiskaaga. | Add a sale first. Then you can share your log. |
| `sales.shareWaAria` | Wadaag liiska iibkayga WhatsApp | Share my sales log on WhatsApp |
| `sales.shareSmsAria` | Wadaag liiska iibkayga SMS | Share my sales log by SMS |
| `sales.shareHeading` | Iibkayga (Mavuno) | My sales (Mavuno) |
| `sales.shareLine` | {date}: {crop}, {kg} kg qiimaha {price} KES kiilo kasta = {total} KES | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES |
| `sales.shareLast30` | 30 maalmood ee ugu dambeeyay: iib {n}, {kg} kg, {total} KES | Last 30 days: {n} sales, {kg} kg, {total} KES |
| `sales.shareAll` | Wakhti walba: iib {n}, {kg} kg, {total} KES | All time: {n} sales, {kg} kg, {total} KES |
| `sales.shareFoot` | Diiwaankayga gaarka ah oo ka yimid Mavuno. | My own record from Mavuno. |
| `sales.compare` | Waxaad ku iibisay {mine} KES kiilo kasta taariikhda {date}. Qiimaha halkan lagu muujiyay waa qiyaastii {theirs} KES kiilo kasta ({market}, WFP {wfpDate}). | You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}). |
| `sales.compareNote` | Tani waxay isbarbardhigaysaa diiwaankaaga gaarka ah oo keliya. Qiimaha WFP ma aha qiimaha suuqa maanta. | This compares your own record only. WFP prices are not today's local price. |

## Reviewer checklist

- [ ] Read every row aloud with a native speaker of that language.
- [ ] Check the tab word (`nav.sales`) is short enough for a 320 px phone screen at the largest text size.
- [ ] Check placeholders are unchanged and in a natural order.
- [ ] Check the two live-region lines ("Sale saved" / "Sale deleted") are clear when read by a screen reader.
- [ ] Check the comparison sentence is honest and does not promise a price.
