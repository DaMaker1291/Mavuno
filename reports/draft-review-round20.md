# Draft-language review list — Round 20

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 20 adds the **Harvest countdown** card on Home and its own screen: planting a crop, the date picker, the days-to-harvest note, the planting list, the date-change sheet and the delete-confirmation sheet. It adds **54 new strings**: 6 under `home.countdown*` and 48 under `countdown.*`, in English, Kiswahili and all five draft languages. The English and Kiswahili text is written and checked by the project; the five draft languages are machine drafts that must not be treated as checked translations and still need review by a native speaker before release.

All draft text below lives in `EXTRA_PACKS.<code>.strings.home` (the `countdown*` keys) and `EXTRA_PACKS.<code>.strings.countdown` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND20` in `app.js` and `lang-packs.js`. Placeholders such as `{crop}`, `{status}`, `{date}`, `{days}`, `{source}`, `{n}`, `{planted}`, `{harvest}` must stay in curly braces and must not be translated.

## Key facts to check when reviewing

- The maize figure is **105 days**, the midpoint of the KALRO TIMPs medium-maturity hybrid range of **90–120 days** (`kalrotimps.com/timps/11`). `countdown.sourceMaize` must keep the range, the midpoint explanation and the source name.
- Tomatoes are deliberately **not** in the days table: the app says plainly that it has no single trusted figure and asks the farmer to type their own number of days. `countdown.unknownNote` and `countdown.sourceUnknown` must keep that meaning and must not suggest a guessed number.
- `countdown.daysLeft`, `countdown.dayLeft`, `countdown.readyToday`, `countdown.readyAgo` and `countdown.readyAgoOne` are separate so that English and Kiswahili singular/plural read properly. The overdue wording says "Ready to harvest" and how many days ago it was due; it never shows a negative number.
- `countdown.changeDateAria`, `countdown.deleteAria` and `countdown.srSummary` are screen-reader text: they must include the crop and the date (and, for `srSummary`, the harvest day and status).
- `countdown.emptyTitle` and `countdown.emptyBody` are the honest empty state; `countdown.emptyBody` is the one clear instruction.

## What the new screen says (English and Kiswahili)

| Key | English (`en`) | Kiswahili (`sw`) |
|---|---|---|
| `home.countdownTitle` | Harvest countdown | Hesabu ya siku za mavuno |
| `home.countdownText` | Record the day you planted. Mavuno counts the days left until harvest. | Andika siku uliyopanda. Mavuno huhesabu siku zilizobaki hadi kuvuna. |
| `home.countdownOpen` | Open harvest countdown | Fungua hesabu ya mavuno |
| `home.countdownOpenAria` | Open harvest countdown | Fungua hesabu ya siku za mavuno |
| `home.countdownEmpty` | No plantings saved yet. Open the countdown to add one. | Hakuna upandaji uliohifadhiwa bado. Fungua hesabu ya mavuno ili kuongeza mmoja. |
| `home.countdownNearest` | {crop}: {status}. Harvest day {date}. | {crop}: {status}. Siku ya mavuno {date}. |
| `countdown.title` | Harvest countdown | Hesabu ya siku za mavuno |
| `countdown.lead` | Know how many days are left until harvest. | Jua siku ngapi zimebaki hadi kuvuna. |
| `countdown.formTitle` | Add a planting | Ongeza upandaji |
| `countdown.cropLabel` | Crop | Zao |
| `countdown.dateLabel` | Planting date | Tarehe ya kupanda |
| `countdown.dateHelp` | Today is already filled in. Change it if you planted earlier. | Tarehe ya leo imejazwa. Ibadilishe kama ulipanda mapema. |
| `countdown.dateErr` | Choose a planting date that is today or earlier. | Chagua tarehe ya kupanda ambayo ni ya leo au mapema zaidi. |
| `countdown.unknownNote` | Mavuno does not have one trusted days-to-harvest figure for tomatoes: varieties differ. Type the number of days from your seed packet or extension officer instead of guessing. | Mavuno haina namba moja ya kuaminika ya siku za mavuno kwa nyanya: aina zinatofautiana. Andika idadi ya siku kutoka kwenye pakiti ya mbegu au kwa afisa wa ugani badala ya kukisia. |
| `countdown.daysLabel` | Days to harvest | Siku hadi mavuno |
| `countdown.daysHelp` | Type a whole number from 1 to 730. | Andika namba kamili kuanzia 1 hadi 730. |
| `countdown.daysErr` | Type a whole number of days from 1 to 730. | Andika namba kamili ya siku kuanzia 1 hadi 730. |
| `countdown.knownNote` | {crop} uses {days} days to harvest. {source} | {crop} hutumia siku {days} hadi mavuno. {source} |
| `countdown.sourceMaize` | Source: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Medium-maturity hybrids take 90–120 days; 105 is the midpoint. | Chanzo: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Mahibridi ya ukomavu wa kati huchukua siku 90–120; siku 105 ni katikati. |
| `countdown.sourceUnknown` | Tomato is not in the table: varieties and growing conditions change the days, so Mavuno asks you to type your own number. | Nyanya haiko kwenye jedwali: aina na hali ya kilimo hubadilisha siku, kwa hiyo Mavuno inakuomba uandike namba yako mwenyewe. |
| `countdown.sourceTitle` | Where the days come from | Siku hizi zinatoka wapi |
| `countdown.sourceIntro` | Only crops with a published figure are in this table. Other crops are left out so Mavuno does not guess. | Ni mazao yenye namba iliyochapishwa tu yaliyo kwenye jedwali hili. Mazao mengine yameachwa ili Mavuno isikisie. |
| `countdown.save` | Save planting | Hifadhi upandaji |
| `countdown.saved` | Planting saved | Upandaji umehifadhiwa |
| `countdown.listTitle` | My plantings | Upandaji wangu |
| `countdown.listNote` | Soonest harvest first. Saved only on this phone. | Yanayokaribia mavuno kwanza. Yamehifadhiwa kwenye simu hii tu. |
| `countdown.emptyTitle` | No plantings saved yet | Hakuna upandaji uliohifadhiwa bado |
| `countdown.emptyBody` | Tap Maize or Tomatoes above, check the date, then tap Save planting. | Gusa Mahindi au Nyanya hapo juu, angalia tarehe, kisha gusa Hifadhi upandaji. |
| `countdown.planted` | Planted | Ulipanda |
| `countdown.harvestDay` | Harvest day | Siku ya mavuno |
| `countdown.colDays` | Days to harvest | Siku hadi mavuno |
| `countdown.daysValue` | {n} days | siku {n} |
| `countdown.daysValueOwn` | {n} days (your figure) | siku {n} (namba yako) |
| `countdown.daysLeft` | {n} days to harvest | Siku {n} hadi mavuno |
| `countdown.dayLeft` | 1 day to harvest | Siku 1 hadi mavuno |
| `countdown.readyToday` | Ready to harvest — due today | Tayari kuvuna — imefikia leo |
| `countdown.readyAgo` | Ready to harvest — due {n} days ago | Tayari kuvuna — ilipaswa kuvunwa siku {n} zilizopita |
| `countdown.readyAgoOne` | Ready to harvest — due 1 day ago | Tayari kuvuna — ilipaswa kuvunwa siku 1 iliyopita |
| `countdown.changeDate` | Change date | Badilisha tarehe |
| `countdown.changeDateAria` | Change planting date for {crop} planted {date} | Badilisha tarehe ya kupanda kwa {crop} iliyopandwa {date} |
| `countdown.delete` | Delete | Futa |
| `countdown.deleteAria` | Delete {crop} planting planted {date} | Futa upandaji wa {crop} uliopandwa {date} |
| `countdown.confirmTitle` | Delete this planting? | Futa upandaji huu? |
| `countdown.confirmBody` | {crop} planted on {date}. This cannot be undone. | {crop} iliyopandwa tarehe {date}. Hii haiwezi kurudishwa. |
| `countdown.confirmNo` | Keep planting | Acha upandaji |
| `countdown.confirmYes` | Yes, delete planting | Ndiyo, futa upandaji |
| `countdown.deleted` | Planting deleted | Upandaji umefutwa |
| `countdown.editTitle` | Change planting date | Badilisha tarehe ya kupanda |
| `countdown.editLead` | {crop}. The crop and days stay the same. | {crop}. Zao na siku hazibadiliki. |
| `countdown.editDateLabel` | New planting date | Tarehe mpya ya kupanda |
| `countdown.editCancel` | Cancel | Ghairi |
| `countdown.editSave` | Save new date | Hifadhi tarehe mpya |
| `countdown.updated` | Planting date changed | Tarehe ya kupanda imebadilishwa |
| `countdown.srSummary` | {crop}, planted {planted}. Harvest day {harvest}. {status}. | {crop}, ilipandwa {planted}. Siku ya mavuno {harvest}. {status}. |

## Keys added in all five draft languages (54)

- `home.countdownTitle`
- `home.countdownText`
- `home.countdownOpen`
- `home.countdownOpenAria`
- `home.countdownEmpty`
- `home.countdownNearest`
- `countdown.title`
- `countdown.lead`
- `countdown.formTitle`
- `countdown.cropLabel`
- `countdown.dateLabel`
- `countdown.dateHelp`
- `countdown.dateErr`
- `countdown.unknownNote`
- `countdown.daysLabel`
- `countdown.daysHelp`
- `countdown.daysErr`
- `countdown.knownNote`
- `countdown.sourceMaize`
- `countdown.sourceUnknown`
- `countdown.sourceTitle`
- `countdown.sourceIntro`
- `countdown.save`
- `countdown.saved`
- `countdown.listTitle`
- `countdown.listNote`
- `countdown.emptyTitle`
- `countdown.emptyBody`
- `countdown.planted`
- `countdown.harvestDay`
- `countdown.colDays`
- `countdown.daysValue`
- `countdown.daysValueOwn`
- `countdown.daysLeft`
- `countdown.dayLeft`
- `countdown.readyToday`
- `countdown.readyAgo`
- `countdown.readyAgoOne`
- `countdown.changeDate`
- `countdown.changeDateAria`
- `countdown.delete`
- `countdown.deleteAria`
- `countdown.confirmTitle`
- `countdown.confirmBody`
- `countdown.confirmNo`
- `countdown.confirmYes`
- `countdown.deleted`
- `countdown.editTitle`
- `countdown.editLead`
- `countdown.editDateLabel`
- `countdown.editCancel`
- `countdown.editSave`
- `countdown.updated`
- `countdown.srSummary`

## Gĩkũyũ (`ki`) drafts (unchecked)

| Key | Draft |
|---|---|
| `home.countdownTitle` | Kũbara mĩthenya ya makũrĩmo |
| `home.countdownText` | Andĩka mũthenya ũrĩa wahandire. Mavuno ĩbaraga mĩthenya ĩrĩa ĩgĩtigaire nginya makũrĩmo. |
| `home.countdownOpen` | Tegũra kũbara mĩthenya ya makũrĩmo |
| `home.countdownOpenAria` | Tegũra kũbara mĩthenya ya makũrĩmo |
| `home.countdownEmpty` | Gũtirĩ mahanda maigĩtĩwe. Tegũra kũbara mĩthenya nĩguo ũongererere kĩmwe. |
| `home.countdownNearest` | {crop}: {status}. Mũthenya wa makũrĩmo {date}. |
| `countdown.title` | Kũbara mĩthenya ya makũrĩmo |
| `countdown.lead` | Ũmenye mĩthenya ĩrĩa ĩgĩtigaire nginya makũrĩmo. |
| `countdown.formTitle` | Ongererera kũhanda |
| `countdown.cropLabel` | Mũmera |
| `countdown.dateLabel` | Tarĩki ya kũhanda |
| `countdown.dateHelp` | Tarĩki ya ũmũthĩ ĩrahĩndĩtwo. Ĩhĩndũre kũngĩkorwo wahandire mbere. |
| `countdown.dateErr` | Chagua tarĩki ya kũhanda ĩrĩ ya ũmũthĩ kana mbere. |
| `countdown.unknownNote` | Mavuno ndĩrĩ na namba ĩmwe ya kwĩhokeka ya mĩthenya ya makũrĩmo ya nyanya: mĩthemba itiganĩte. Andĩka namba ya mĩthenya kuuma kĩhũrũ-inĩ kĩa mbeũ kana kũrĩ mũtaratara wa ũgĩmi. |
| `countdown.daysLabel` | Mĩthenya nginya makũrĩmo |
| `countdown.daysHelp` | Andĩka namba ĩothe kuma 1 nginya 730. |
| `countdown.daysErr` | Andĩka namba ĩothe ya mĩthenya kuma 1 nginya 730. |
| `countdown.knownNote` | {crop} ĩhũthagĩra mĩthenya {days} nginya makũrĩmo. {source} |
| `countdown.sourceMaize` | Kĩhunĩro: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Mahibridi ma ũkũrũ wa gatagatĩ mathũthagĩra mĩthenya 90–120; 105 nĩ gatagatĩ. |
| `countdown.sourceUnknown` | Nyanya ndĩrĩ harĩ ũrũbũrũ-inĩ: mĩthemba na mĩhaka ya kũrĩma ĩcokanagia mĩthenya, nĩ ũndũ Mavuno ĩkũũranaga ũandĩke namba yaku mwene. |
| `countdown.sourceTitle` | Mĩthenya ĩĩ ĩhumaga he? |
| `countdown.sourceIntro` | Nĩ mĩmera ĩrĩ na namba ĩandĩkĩtwe ĩrĩ harĩ ũrũbũrũ-inĩ ũũ. Mĩmera ĩngĩ ĩtigĩtwe nĩguo Mavuno ĩtaakire. |
| `countdown.save` | Iga kũhanda |
| `countdown.saved` | Kũhanda kũigĩtĩwe |
| `countdown.listTitle` | Mahanda makwa |
| `countdown.listNote` | Ma makũrĩmo ma mbere mbere. Maigĩtĩwe thimũ-inĩ ĩĩ o. |
| `countdown.emptyTitle` | Gũtirĩ mahanda maigĩtĩwe |
| `countdown.emptyBody` | Kanda Mbembe kana Nyanya igũrũ, cũthĩrĩria tarĩki, na hĩndĩ kanda Iga kũhanda. |
| `countdown.planted` | Wahandire |
| `countdown.harvestDay` | Mũthenya wa makũrĩmo |
| `countdown.colDays` | Mĩthenya nginya makũrĩmo |
| `countdown.daysValue` | mĩthenya {n} |
| `countdown.daysValueOwn` | mĩthenya {n} (namba yaku) |
| `countdown.daysLeft` | Mĩthenya {n} nginya makũrĩmo |
| `countdown.dayLeft` | Mũthenya 1 nginya makũrĩmo |
| `countdown.readyToday` | Ĩrĩ tayari kũrĩa — ĩgĩĩrĩire ũmũthĩ |
| `countdown.readyAgo` | Ĩrĩ tayari kũrĩa — ĩgĩĩrĩire kũrĩa mĩthenya {n} mĩthiru |
| `countdown.readyAgoOne` | Ĩrĩ tayari kũrĩa — ĩgĩĩrĩire kũrĩa mũthenya 1 mũthiru |
| `countdown.changeDate` | Hĩndũra tarĩki |
| `countdown.changeDateAria` | Hĩndũra tarĩki ya kũhanda ya {crop} yahandĩtwo {date} |
| `countdown.delete` | Thĩnia |
| `countdown.deleteAria` | Thĩnia kũhanda kwa {crop} kwahandĩtwo {date} |
| `countdown.confirmTitle` | Thĩnia kũhanda gũkũ? |
| `countdown.confirmBody` | {crop} yahandĩtwo tarĩki {date}. Gũkũ gũtingĩhĩndũrĩka. |
| `countdown.confirmNo` | Tiga kũhanda |
| `countdown.confirmYes` | Ĩĩ, thĩnia kũhanda |
| `countdown.deleted` | Kũhanda kũthĩnĩtwe |
| `countdown.editTitle` | Hĩndũra tarĩki ya kũhanda |
| `countdown.editLead` | {crop}. Mũmera na mĩthenya biũthĩte o biũ. |
| `countdown.editDateLabel` | Tarĩki njerũ ya kũhanda |
| `countdown.editCancel` | Reka |
| `countdown.editSave` | Iga tarĩki njerũ |
| `countdown.updated` | Tarĩki ya kũhanda ĩhĩndũrĩtwe |
| `countdown.srSummary` | {crop}, yahandĩtwo {planted}. Mũthenya wa makũrĩmo {harvest}. {status}. |

## Dholuo (`luo`) drafts (unchecked)

| Key | Draft |
|---|---|
| `home.countdownTitle` | Loyo ndalo nyaka keyo |
| `home.countdownText` | Ndik chieng' ma ipidhoe. Mavuno loyo ndalo mabiro nyaka keyo. |
| `home.countdownOpen` | Yawo loyo ndalo nyaka keyo |
| `home.countdownOpenAria` | Yawo loyo ndalo nyaka keyo |
| `home.countdownEmpty` | Pod onge pidho mokane. Yawo loyo ndalo mondo imed achiel. |
| `home.countdownNearest` | {crop}: {status}. Chieng' keyo {date}. |
| `countdown.title` | Loyo ndalo nyaka keyo |
| `countdown.lead` | Ng'ey ndalo adi mabiro nyaka keyo. |
| `countdown.formTitle` | Med pidho |
| `countdown.cropLabel` | Cham |
| `countdown.dateLabel` | Odiechieng' pidho |
| `countdown.dateHelp` | Odiechieng' kawuono oseketie. Loki toe ka ipidho mokwongo. |
| `countdown.dateErr` | Yier odiechieng' pidho ma en kawuono kata mokwongo. |
| `countdown.unknownNote` | Mavuno onge gi kwano achiel ma igeny nyaka ndalo keyo mar nyanya: kweche mopogore opogore. Ndik kwan ndalo moa e pakiti mar kodhi kata iri jathidh ekeyo kar pwodho. |
| `countdown.daysLabel` | Ndalo nyaka keyo |
| `countdown.daysHelp` | Ndik kwan opong' moa 1 nyaka 730. |
| `countdown.daysErr` | Ndik kwan opong' mar ndalo moa 1 nyaka 730. |
| `countdown.knownNote` | {crop} tiyo gi ndalo {days} nyaka keyo. {source} |
| `countdown.sourceMaize` | Kama oa: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Oduma ma hibrid mar nyalo matin ka matin kawo ndalo 90–120; 105 en e dier. |
| `countdown.sourceUnknown` | Nyanya onge ei mesa: kweche kod yore mag pur opogore kendo lok ndalo, emomiyo Mavuno penji mondo indik kwan mari in iwuon. |
| `countdown.sourceTitle` | Ndalo oa kanye? |
| `countdown.sourceIntro` | Tiende ma namba margi oseket e mesa ma nono. Tiende mamoko nowe mi Mavuno ok pwodh ng'at. |
| `countdown.save` | Kan pidho |
| `countdown.saved` | Pidho okane |
| `countdown.listTitle` | Pidho maga |
| `countdown.listNote` | Mabiro machiegni keyo mokwongo. Mokane e simu ma kende. |
| `countdown.emptyTitle` | Pod onge pidho mokane |
| `countdown.emptyBody` | Dii Oduma kata Nyanya malo, rang odiechieng', bang' ndi Kan pidho. |
| `countdown.planted` | Ipidhoe |
| `countdown.harvestDay` | Odiechieng' keyo |
| `countdown.colDays` | Ndalo nyaka keyo |
| `countdown.daysValue` | ndalo {n} |
| `countdown.daysValueOwn` | ndalo {n} (kwan mari) |
| `countdown.daysLeft` | Ndalo {n} nyaka keyo |
| `countdown.dayLeft` | Odiechieng' 1 nyaka keyo |
| `countdown.readyToday` | Ikruok keyo — ochopo kawuono |
| `countdown.readyAgo` | Ikruok keyo — onego okiy kane ndalo {n} mokalo |
| `countdown.readyAgoOne` | Ikruok keyo — onego okiy kane odiechieng' 1 mokalo |
| `countdown.changeDate` | Lok odiechieng' |
| `countdown.changeDateAria` | Lok odiechieng' pidho mar {crop} ma nopidhi {date} |
| `countdown.delete` | Golo |
| `countdown.deleteAria` | Gol pidho mar {crop} ma nopidhi {date} |
| `countdown.confirmTitle` | Gol pidho ma? |
| `countdown.confirmBody` | {crop} nopidhi odiechieng' {date}. Ma ok nyal loki. |
| `countdown.confirmNo` | We pidho |
| `countdown.confirmYes` | Ee, gol pidho |
| `countdown.deleted` | Pidho osegol |
| `countdown.editTitle` | Lok odiechieng' pidho |
| `countdown.editLead` | {crop}. Cham gi ndalo odong' kaka machalo. |
| `countdown.editDateLabel` | Odiechieng' pidho manyien |
| `countdown.editCancel` | Juk |
| `countdown.editSave` | Kan odiechieng' manyien |
| `countdown.updated` | Odiechieng' pidho oseloki |
| `countdown.srSummary` | {crop}, nopidhi {planted}. Odiechieng' keyo {harvest}. {status}. |

## Kikamba (`kam`) drafts (unchecked)

| Key | Draft |
|---|---|
| `home.countdownTitle` | Kũbala mĩthenya ya mavuno |
| `home.countdownText` | Andĩka mũthenya ũla wavandie. Mavuno ĩbalaga mĩthenya ĩtigĩte nginya mavuno. |
| `home.countdownOpen` | Tegũla kũbala mĩthenya ya mavuno |
| `home.countdownOpenAria` | Tegũla kũbala mĩthenya ya mavuno |
| `home.countdownEmpty` | Gũtirĩ mĩvando ila ikĩtwe. Tegũla kũbala mĩthenya nĩguo ũonge ĩmwe. |
| `home.countdownNearest` | {crop}: {status}. Mũthenya wa mavuno {date}. |
| `countdown.title` | Kũbala mĩthenya ya mavuno |
| `countdown.lead` | Manya mĩthenya ĩngĩ ĩtigĩte nginya mavuno. |
| `countdown.formTitle` | Ongela kũvanda |
| `countdown.cropLabel` | Mũmela |
| `countdown.dateLabel` | Tarĩki ya kũvanda |
| `countdown.dateHelp` | Tarĩki ya ũmũnthĩ ĩtũmĩtwe. Ĩtini ĩngĩkorwo wavandie mbele. |
| `countdown.dateErr` | Chagua tarĩki ya kũvanda ĩĩ ya ũmũnthĩ kana mbele. |
| `countdown.unknownNote` | Mavuno ĩna namba ĩmwe ya ũngĩmanyĩka ya mĩthenya ya mavuno ya inyaanya: mĩthemba itenganĩte. Andĩka namba ya mĩthenya kuuma kĩhũrũ kya mbeũ kana kwa mũtala wa ũmĩmi. |
| `countdown.daysLabel` | Mĩthenya nginya mavuno |
| `countdown.daysHelp` | Andĩka namba yothe kuma 1 nginya 730. |
| `countdown.daysErr` | Andĩka namba yothe ya mĩthenya kuma 1 nginya 730. |
| `countdown.knownNote` | {crop} ĩtũmĩaga mĩthenya {days} nginya mavuno. {source} |
| `countdown.sourceMaize` | Kĩhunĩlo: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Mahibridi ma ũkũlũ wa gatagati matũmĩaga mĩthenya 90–120; 105 nĩ gatagati. |
| `countdown.sourceUnknown` | Inyaanya ndĩĩ vala nthĩnĩ wa ũtala: mĩthemba na mĩtambĩko ya ũmĩmi mbĩtini mĩthenya, nũndũ Mavuno ĩkũũlaga ũandĩke namba yaku mwene. |
| `countdown.sourceTitle` | Mĩthenya ĩĩ ĩhumaga va? |
| `countdown.sourceIntro` | Nĩ mĩmela ĩna namba ĩandĩkĩtwe ĩĩ nthĩnĩ wa ũtala ũũ. Mĩmela ĩngĩ ĩtigĩtwe nĩguo Mavuno ĩtakie. |
| `countdown.save` | Ĩka kũvanda |
| `countdown.saved` | Kũvanda kwĩkĩtwe |
| `countdown.listTitle` | Mĩvando makwa |
| `countdown.listNote` | Ya mavuno ma mbele mbele. Ĩkĩtwe simu-inĩ ĩĩ pe. |
| `countdown.emptyTitle` | Gũtirĩ mĩvando ĩkĩtwe |
| `countdown.emptyBody` | Kanda Mbemba kana Inyaanya yĩlũ, ĩtĩa tarĩki, ĩngĩ kanda Ĩka kũvanda. |
| `countdown.planted` | Wavandie |
| `countdown.harvestDay` | Mũthenya wa mavuno |
| `countdown.colDays` | Mĩthenya nginya mavuno |
| `countdown.daysValue` | mĩthenya {n} |
| `countdown.daysValueOwn` | mĩthenya {n} (namba yaku) |
| `countdown.daysLeft` | Mĩthenya {n} nginya mavuno |
| `countdown.dayLeft` | Mũthenya 1 nginya mavuno |
| `countdown.readyToday` | Ĩĩ tayari kũĩta — ĩfĩdĩte ũmũnthĩ |
| `countdown.readyAgo` | Ĩĩ tayari kũĩta — ĩfĩdĩte kũĩta mĩthenya {n} mĩtukũ |
| `countdown.readyAgoOne` | Ĩĩ tayari kũĩta — ĩfĩdĩte kũĩta mũthenya 1 mũtukũ |
| `countdown.changeDate` | Tini tarĩki |
| `countdown.changeDateAria` | Tini tarĩki ya kũvanda ya {crop} yavandĩtwe {date} |
| `countdown.delete` | Thĩnia |
| `countdown.deleteAria` | Thĩnia kũvanda kwa {crop} kwavandĩtwe {date} |
| `countdown.confirmTitle` | Thĩnia kũvanda kũũ? |
| `countdown.confirmBody` | {crop} yavandĩtwe tarĩki {date}. Kũũ kũtingĩtiniwa. |
| `countdown.confirmNo` | Tiga kũvanda |
| `countdown.confirmYes` | Ĩĩ, thĩnia kũvanda |
| `countdown.deleted` | Kũvanda kũthĩnĩtwe |
| `countdown.editTitle` | Tini tarĩki ya kũvanda |
| `countdown.editLead` | {crop}. Mũmela na mĩthenya ĩtigĩte ĩtĩ mbingĩ. |
| `countdown.editDateLabel` | Tarĩki nzeo ya kũvanda |
| `countdown.editCancel` | Tiga |
| `countdown.editSave` | Ĩka tarĩki nzeo |
| `countdown.updated` | Tarĩki ya kũvanda ĩtiniwe |
| `countdown.srSummary` | {crop}, yavandĩtwe {planted}. Mũthenya wa mavuno {harvest}. {status}. |

## Lubukusu (`bxk`) drafts (unchecked)

| Key | Draft |
|---|---|
| `home.countdownTitle` | Khubala tsinyanga tsa khuseka |
| `home.countdownText` | Andika olwa wabyalisa. Mavuno ibalanga tsinyanga tsikhakhala khukhwoola khuseka. |
| `home.countdownOpen` | Kungula khubala tsinyanga tsa khuseka |
| `home.countdownOpenAria` | Kungula khubala tsinyanga tsa khuseka |
| `home.countdownEmpty` | Nabula ebyaliso birindiwe. Kungula khubala tsinyanga kho wongele endala. |
| `home.countdownNearest` | {crop}: {status}. Olwa lwa khuseka {date}. |
| `countdown.title` | Khubala tsinyanga tsa khuseka |
| `countdown.lead` | Manya tsinyanga tsinga tsikhakhala khukhwoola khuseka. |
| `countdown.formTitle` | Ongelesia ebyaliso |
| `countdown.cropLabel` | Ebisaa |
| `countdown.dateLabel` | Tariki ya khubyalisa |
| `countdown.dateHelp` | Tariki ya lero yamala khurindwa. Galua waaba wabyalisa kare. |
| `countdown.dateErr` | Londa tariki ya khubyalisa iya lero no kare. |
| `countdown.unknownNote` | Mavuno ina olukali lulala lwa khufwanilwa lwa tsinyanga tsa khuseka khu enyanya tawe: ebibyalo bikabukhana. Andika bukali bwa tsinyanga okhurula mu pakiti ya imbutsa no khu ofisa wa obulimi karani khufwana. |
| `countdown.daysLabel` | Tsinyanga khukhwoola khuseka |
| `countdown.daysHelp` | Andika bukali bwosi okhurula 1 khukhwoola 730. |
| `countdown.daysErr` | Andika bukali bwosi bwa tsinyanga okhurula 1 khukhwoola 730. |
| `countdown.knownNote` | {crop} ikholesia tsinyanga {days} khukhwoola khuseka. {source} |
| `countdown.sourceMaize` | Achikhurira: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Amahibridi ka khukhula khagati kakholesia tsinyanga 90–120; 105 ni khagati. |
| `countdown.sourceUnknown` | Enyanya ili mu shitali tawe: ebibyalo nende ebeeyi bya obulimi bilokha tsinyanga, kho Mavuno ikhusaba wandike bukali bwawe mwene. |
| `countdown.sourceTitle` | Tsinyanga tsino tsikhurira ana? |
| `countdown.sourceIntro` | Ni ebisaa binanyolekha bukali bwashindikwa mu shitali shino butswa. Ebisaa bindi bialekhwa kho Mavuno irekho khufwana tawe. |
| `countdown.save` | Rinda ebyaliso |
| `countdown.saved` | Ebyaliso birindiwe |
| `countdown.listTitle` | Ebyaliso biange |
| `countdown.listNote` | Ebia khuseka khuchia mbeli. Birindiwe khu simu ino butswa. |
| `countdown.emptyTitle` | Nabula ebyaliso birindiwe |
| `countdown.emptyBody` | Kanda Kamayindi no Enyanya aakha, lola tariki, kho kanda Rinda ebyaliso. |
| `countdown.planted` | Wabyalisa |
| `countdown.harvestDay` | Olwa lwa khuseka |
| `countdown.colDays` | Tsinyanga khukhwoola khuseka |
| `countdown.daysValue` | tsinyanga {n} |
| `countdown.daysValueOwn` | tsinyanga {n} (bukali bwawe) |
| `countdown.daysLeft` | Tsinyanga {n} khukhwoola khuseka |
| `countdown.dayLeft` | Olwa 1 khukhwoola khuseka |
| `countdown.readyToday` | Buli butswa khuseka — bwakholekha lero |
| `countdown.readyAgo` | Buli butswa khuseka — bwakholekha khuseka tsinyanga {n} tsia kare |
| `countdown.readyAgoOne` | Buli butswa khuseka — bwakholekha khuseka olwa 1 lwa kare |
| `countdown.changeDate` | Galua tariki |
| `countdown.changeDateAria` | Galua tariki ya khubyalisa khu {crop} yabyalisiwe {date} |
| `countdown.delete` | Futa |
| `countdown.deleteAria` | Futa ebyaliso bia {crop} bialyabisiwe {date} |
| `countdown.confirmTitle` | Futa ebyaliso bino? |
| `countdown.confirmBody` | {crop} yabyalisiwe tariki {date}. Shino shindakhakhalakhwo tawe. |
| `countdown.confirmNo` | Lekha ebyaliso |
| `countdown.confirmYes` | Ee, futa ebyaliso |
| `countdown.deleted` | Ebyaliso bifutwe |
| `countdown.editTitle` | Galua tariki ya khubyalisa |
| `countdown.editLead` | {crop}. Ebisaa nende tsinyanga bikhala nga bili. |
| `countdown.editDateLabel` | Tariki ntsya ya khubyalisa |
| `countdown.editCancel` | Lekha |
| `countdown.editSave` | Rinda tariki ntsya |
| `countdown.updated` | Tariki ya khubyalisa igalukhwe |
| `countdown.srSummary` | {crop}, yabyalisiwe {planted}. Olwa lwa khuseka {harvest}. {status}. |

## Soomaali (`so`) drafts (unchecked)

| Key | Draft |
|---|---|
| `home.countdownTitle` | Tirada maalmaha goosashada |
| `home.countdownText` | Qor maalinta aad beeratay. Mavuno waxay tirisaa maalmaha ka hadhay ilaa goosashada. |
| `home.countdownOpen` | Fur tirada maalmaha goosashada |
| `home.countdownOpenAria` | Fur tirada maalmaha goosashada |
| `home.countdownEmpty` | Weli beerasho lama kaydin. Fur tirada goosashada si aad mid ugu darto. |
| `home.countdownNearest` | {crop}: {status}. Maalinta goosashada {date}. |
| `countdown.title` | Tirada maalmaha goosashada |
| `countdown.lead` | Ogow inta maalmood ee ka hadhay ilaa goosashada. |
| `countdown.formTitle` | Ku dar beerasho |
| `countdown.cropLabel` | Dalag |
| `countdown.dateLabel` | Taariikhda beerashada |
| `countdown.dateHelp` | Taariikhda maanta horey ayaa loo buuxiyay. Beddel haddii aad hore u beeratay. |
| `countdown.dateErr` | Dooro taariikh beerasho oo maanta ama ka horeysa. |
| `countdown.unknownNote` | Mavuno ma haysato hal tiro la aamini karo oo maalmaha goosashada yaanyada ah: noocyadu way kala duwan yihiin. Qor tirada maalmood ee ku qoran baakadda abuurka ama ka weydii sarkaalka fidinta beeraha halkii aad qiyaasi lahayd. |
| `countdown.daysLabel` | Maalmaha ilaa goosashada |
| `countdown.daysHelp` | Qor tiro dhan oo u dhaxaysa 1 iyo 730. |
| `countdown.daysErr` | Qor tiro dhan oo maalmood ah oo u dhaxaysa 1 iyo 730. |
| `countdown.knownNote` | {crop} waxay isticmaashaa {days} maalmood ilaa goosashada. {source} |
| `countdown.sourceMaize` | Isha: KALRO TIMPs, Varieties in Maize TIMPs (kalrotimps.com/timps/11). Hybrid-ka bislaashadiisa dhexdhexaad ah wuxuu qaataa 90–120 maalmood; 105 waa dhexdhexaadka. |
| `countdown.sourceUnknown` | Yaanyada kuma jirto shaxda: noocyada iyo xaaladaha beerashada ayaa maalmaha beddela, sidaas darteed Mavuno waxay kusoo jeedisaa inaad qorto tiradaada. |
| `countdown.sourceTitle` | Maalmahanu xaggee ka yimaadaan? |
| `countdown.sourceIntro` | Waxaa jira oo kaliya dalagyada leh tiro la daabacay oo ku jirta shaxdan. Dalagyada kale waa la reebay si Mavuno aanay wax u qiyaasin. |
| `countdown.save` | Kaydi beerashada |
| `countdown.saved` | Beerashada waa la kaydiyay |
| `countdown.listTitle` | Beerashadayda |
| `countdown.listNote` | Kan ugu horreeya goosashada ayaa hore. Taleefankan oo keliya ayaa lagu kaydiyaa. |
| `countdown.emptyTitle` | Weli beerasho lama kaydin |
| `countdown.emptyBody` | Taabo Galley ama Yaanyo korka, hubi taariikhda, kadib taabo Kaydi beerashada. |
| `countdown.planted` | La beeray |
| `countdown.harvestDay` | Maalinta goosashada |
| `countdown.colDays` | Maalmaha ilaa goosashada |
| `countdown.daysValue` | {n} maalmood |
| `countdown.daysValueOwn` | {n} maalmood (tiradaada) |
| `countdown.daysLeft` | {n} maalmood ilaa goosashada |
| `countdown.dayLeft` | 1 maalin ilaa goosashada |
| `countdown.readyToday` | Diyaar u tahay goosashada — waqtigeedu waa maanta |
| `countdown.readyAgo` | Diyaar u tahay goosashada — waqtigeedu wuxuu ahaa {n} maalmood kahor |
| `countdown.readyAgoOne` | Diyaar u tahay goosashada — waqtigeedu wuxuu ahaa 1 maalin kahor |
| `countdown.changeDate` | Beddel taariikhda |
| `countdown.changeDateAria` | Beddel taariikhda beerashada {crop} oo la beeray {date} |
| `countdown.delete` | Tirtir |
| `countdown.deleteAria` | Tirtir beerashada {crop} oo la beeray {date} |
| `countdown.confirmTitle` | Ma tirtiraa beerashadan? |
| `countdown.confirmBody` | {crop} oo la beeray {date}. Tan lama celin karo. |
| `countdown.confirmNo` | Ka tag beerashada |
| `countdown.confirmYes` | Haa, tirtir beerashada |
| `countdown.deleted` | Beerashada waa la tirtiray |
| `countdown.editTitle` | Beddel taariikhda beerashada |
| `countdown.editLead` | {crop}. Dalagga iyo maalmahu sidoo kale ayay ahaanayaan. |
| `countdown.editDateLabel` | Taariikh cusub oo beerashada |
| `countdown.editCancel` | Jooji |
| `countdown.editSave` | Kaydi taariikhda cusub |
| `countdown.updated` | Taariikhda beerashada waa la beddelay |
| `countdown.srSummary` | {crop}, waxaa la beeray {planted}. Maalinta goosashada {harvest}. {status}. |

## Still needed

- A native speaker for each of the five draft languages must read the tables above, correct the wording and confirm the placeholders before these strings are treated as checked.
- English and Kiswahili were written for this round and should still get a farmer read-through for plain-language clarity.
