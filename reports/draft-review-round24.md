# Draft review — Round 24 (My costs and profit)

**These five language packs are machine drafts and need a native speaker's review.**
English and Kiswahili are checked. Kikuyu (`ki`), Dholuo (`luo`), Kamba (`kam`),
Bukusu (`bxk`) and Somali (`so`) are unchecked drafts for the 57 new `costs.*` keys
and the new page-help key `pageHelp.costs` below. The existing `backup.lead` was
rewritten in all five drafts too, because the backup file now also carries the
recorded costs, so `backup.lead` names costs among the things kept.

The manifest `DRAFT_REVIEW_ROUND24` in `lang-packs.js` lists these keys for all five codes.
The English and Kiswahili reference text is in `STRINGS.en` / `STRINGS.sw` in `app.js`.

| Key | English | Kiswahili |
|---|---|---|
| `costs.title` | My costs | Gharama zangu |
| `costs.lead` | Record what you spend on maize and tomato. It stays on this phone. | Andika unachotumia kwa mahindi na nyanya. Hubaki kwenye simu hii. |
| `costs.homeTitle` | My costs | Gharama zangu |
| `costs.homeText` | Record what you spend on seed, fertiliser, labour and transport. | Andika unachotumia kwa mbegu, mbolea, kazi na usafiri. |
| `costs.homeOpen` | Open my costs | Fungua gharama zangu |
| `costs.homeOpenAria` | Open my costs | Fungua gharama zangu |
| `costs.homeEmpty` | No costs recorded yet. | Bado hakuna gharama zilizoandikwa. |
| `costs.homeSummary` | All time costs: KES {total} | Gharama za muda wote: KES {total} |
| `costs.backHome` | Back to Home | Rudi Nyumbani |
| `costs.summaryTitle` | Cost totals | Jumla ya gharama |
| `costs.period30` | Last 30 days | Siku 30 zilizopita |
| `costs.periodAll` | All time | Muda wote |
| `costs.totalLine` | Total: KES {total} | Jumla: KES {total} |
| `costs.noneRecent` | No costs in the last 30 days. | Hakuna gharama katika siku 30 zilizopita. |
| `costs.countOne` | 1 cost | Gharama 1 |
| `costs.countMany` | {n} costs | Gharama {n} |
| `costs.formTitle` | Add a cost | Ongeza gharama |
| `costs.cropLabel` | Crop | Zao |
| `costs.typeLabel` | Cost type | Aina ya gharama |
| `costs.type.seed` | Seed | Mbegu |
| `costs.type.fertiliser` | Fertiliser | Mbolea |
| `costs.type.labour` | Labour | Kazi |
| `costs.type.transport` | Transport | Usafiri |
| `costs.type.other` | Other | Nyingine |
| `costs.amountLabel` | Amount in KES | Kiasi kwa KES |
| `costs.amountPh` | For example: 2500 | Kwa mfano: 2500 |
| `costs.dateLabel` | Date | Tarehe |
| `costs.save` | Save cost | Hifadhi gharama |
| `costs.saved` | Cost saved | Gharama imehifadhiwa |
| `costs.deleted` | Cost deleted | Gharama imefutwa |
| `costs.errCrop` | Choose maize or tomato. | Chagua mahindi au nyanya. |
| `costs.errType` | Choose seed, fertiliser, labour, transport or other. | Chagua mbegu, mbolea, kazi, usafiri au nyingine. |
| `costs.errAmount` | Enter a whole amount in KES from 1 to 1,000,000. | Weka kiasi kamili kwa KES kuanzia 1 hadi 1,000,000. |
| `costs.errDate` | Enter a valid date. It cannot be in the future. | Weka tarehe sahihi. Haiwezi kuwa baadaye. |
| `costs.listTitle` | Saved costs | Gharama zilizohifadhiwa |
| `costs.listNote` | Newest first. Only on this phone. | Mpya kwanza. Kwenye simu hii tu. |
| `costs.emptyTitle` | No costs recorded yet. | Bado hakuna gharama zilizoandikwa. |
| `costs.emptyBody` | Add your first cost to see your totals. Nothing is shown until you record one. | Ongeza gharama yako ya kwanza kuona jumla. Hakuna kinachoonyeshwa hadi uandike moja. |
| `costs.addFirst` | Add your first cost | Ongeza gharama yako ya kwanza |
| `costs.colAmount` | Amount (KES) | Kiasi (KES) |
| `costs.colCrop` | Crop | Zao |
| `costs.colType` | Cost type | Aina ya gharama |
| `costs.colDate` | Date | Tarehe |
| `costs.delete` | Delete | Futa |
| `costs.deleteAria` | Delete {type} cost for {crop}, KES {amount}, {date} | Futa gharama ya {type} kwa {crop}, KES {amount}, {date} |
| `costs.confirmTitle` | Delete this cost? | Futa gharama hii? |
| `costs.confirmBody` | Delete {type} for {crop}, KES {amount}, dated {date}? This cannot be undone. | Futa {type} kwa {crop}, KES {amount}, tarehe {date}? Hili haliwezi kurudishwa. |
| `costs.confirmNo` | Keep cost | Acha gharama |
| `costs.confirmYes` | Yes, delete cost | Ndiyo, futa gharama |
| `costs.profitTitle` | Profit by crop | Faida kwa zao |
| `costs.profitNote` | Shown only when this phone has both a sale and a cost for that crop. | Huonyeshwa tu wakati simu hii ina mauzo na gharama kwa zao hilo. |
| `costs.profitLine` | Money in KES {moneyIn} · Money out KES {moneyOut} · Difference KES {diff} | Pesa zilizoingia KES {moneyIn} · Pesa zilizotoka KES {moneyOut} · Tofauti KES {diff} |
| `costs.profitPeriod` | Period: {from} to {to} | Kipindi: {from} hadi {to} |
| `costs.profitPeriodOne` | Period: {date} | Kipindi: {date} |
| `costs.profitMissingSale` | No sale recorded for {crop} yet, so profit cannot be shown. | Bado hakuna mauzo yaliyoandikwa kwa {crop}, hivyo faida haiwezi kuonyeshwa. |
| `costs.profitMissingCost` | No cost recorded for {crop} yet, so profit cannot be shown. | Bado hakuna gharama iliyoandikwa kwa {crop}, hivyo faida haiwezi kuonyeshwa. |
| `costs.profitMissingBoth` | No sale or cost recorded for {crop} yet. | Bado hakuna mauzo wala gharama kwa {crop}. |
| `pageHelp.costs` | Here you record what you spend on maize or tomato. Choose the crop, cost type, amount in KES and date, then tap Save cost. Totals are shown for the last 30 days and all time. The profit line appears for a crop only when this phone has both a sale and a cost for that crop. | Hapa unaandika unachotumia kwa mahindi au nyanya. Chagua zao, aina ya gharama, kiasi kwa KES na tarehe, kisha gusa Hifadhi gharama. Jumla huonyeshwa kwa siku 30 zilizopita na muda wote. Mstari wa faida huonekana kwa zao tu wakati simu hii ina mauzo na gharama kwa zao hilo. |

Rewritten existing key: `backup.lead` (now mentions costs), in English, Kiswahili and all five drafts:

- English: Keep a backup file of your buyers, plantings, saved prices, sales, posts, harvests, costs and language. Use it to move them to a new phone.
- Kiswahili: Weka faili ya nakala ya wateja wako, mipango yako ya kupanda, bei ulizohifadhi, mauzo, machapisho, mavuno, gharama na lugha. Itumie kuipeleka kwenye simu mpya.

Placeholders to keep exact: `{total}` (homeSummary, totalLine), `{n}` (countMany),
`{type}`, `{crop}`, `{amount}`, `{date}` (deleteAria, confirmBody, profitMissingSale,
profitMissingCost, profitMissingBoth), `{moneyIn}`, `{moneyOut}`, `{diff}` (profitLine),
`{from}`, `{to}` (profitPeriod), `{date}` (profitPeriodOne).

## Checklist for the reviewer
- Read each `costs.*` value aloud in the language and check the wording is natural for a farmer.
- Pay attention to the five cost type words (seed, fertiliser, labour, transport, other), the amount error message, and "Keep cost" (the safe choice in the delete sheet).
- Check the profit wording: money in, money out, difference, the period sentence, and the three "missing sale / missing cost / missing both" sentences, which must not invent a number.
- Check the rewritten `backup.lead` and the new `pageHelp.costs`.
- Do not change placeholder names; the app fills them in.
