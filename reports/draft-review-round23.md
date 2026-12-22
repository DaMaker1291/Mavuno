# Draft review — Round 23 (My buyers)

**These five language packs are machine drafts and need a native speaker's review.**
English and Kiswahili are checked. Kikuyu (`ki`), Dholuo (`luo`), Kamba (`kam`),
Bukusu (`bxk`) and Somali (`so`) are unchecked drafts for the 47 new `buyers.*` keys and
the 2 new `sales.*` keys below. The existing `backup.lead` and `sales.shareNote` were
rewritten in all five drafts too: `backup.lead` now mentions buyers first, and
`sales.shareNote` now says the buyer name is sent when one was chosen.

The manifest `DRAFT_REVIEW_ROUND23` in `lang-packs.js` lists these keys for all five codes.
The English and Kiswahili reference text is in `STRINGS.en` / `STRINGS.sw` in `app.js`.

| Key | English | Kiswahili |
|---|---|---|
| `buyers.title` | My buyers | Wateja wangu |
| `buyers.lead` | Keep the people who buy from you. Saved on this phone only. | Hifadhi watu wanaokununua. Wanahifadhiwa kwenye simu hii tu. |
| `buyers.countZero` | No buyers saved yet | Hakuna wateja waliohifadhiwa bado |
| `buyers.countOne` | 1 buyer saved | Mteja 1 amehifadhiwa |
| `buyers.count` | {n} buyers saved | Wateja {n} wamehifadhiwa |
| `buyers.listAria` | Saved buyers | Wateja waliohifadhiwa |
| `buyers.emptyTitle` | No buyers saved yet. | Hakuna wateja waliohifadhiwa bado. |
| `buyers.emptyBody` | Add a buyer to keep their number for calls and texts. It stays on this phone. | Ongeza mteja ili kuhifadhi namba yake kwa simu na ujumbe. Hubaki kwenye simu hii. |
| `buyers.formTitle` | Add a buyer | Ongeza mteja |
| `buyers.nameLabel` | Name | Jina |
| `buyers.namePh` | For example: Mama Njeri | Kwa mfano: Mama Njeri |
| `buyers.phoneLabel` | Phone number (optional) | Namba ya simu (si lazima) |
| `buyers.phonePh` | For example: 0712 345 678 | Kwa mfano: 0712 345 678 |
| `buyers.phoneHelp` | Digits, spaces, + and - only. Up to 20 characters. Start with a digit or +. | Namba, nafasi, + na - tu. Hadi herufi 20. Anza na namba au +. |
| `buyers.cropLabel` | Crop they buy (optional) | Zao lake (si lazima) |
| `buyers.cropNone` | No crop chosen | Hakuna zao |
| `buyers.noteLabel` | Short note (optional) | Maelezo mafupi (si lazima) |
| `buyers.notePh` | For example: buys 2 bags every Friday | Kwa mfano: hununua magunia 2 kila Ijumaa |
| `buyers.save` | Save buyer | Hifadhi mteja |
| `buyers.saved` | Buyer saved | Mteja amehifadhiwa |
| `buyers.updated` | Buyer updated | Mteja amesasishwa |
| `buyers.deleted` | Buyer deleted | Mteja amefutwa |
| `buyers.errName` | Enter a name, up to 60 characters. | Andika jina, hadi herufi 60. |
| `buyers.errNameDup` | A buyer with this name is already saved. | Mteja mwenye jina hili tayari amehifadhiwa. |
| `buyers.errPhone` | Use only digits, spaces, + and -, up to 20 characters. Start with a digit or +. | Tumia namba, nafasi, + na - tu, hadi herufi 20. Anza na namba au +. |
| `buyers.errCrop` | Choose maize, tomato or no crop. | Chagua mahindi, nyanya au hakuna zao. |
| `buyers.errNote` | Keep the note to 120 characters or fewer. | Weka maelezo hadi herufi 120 au chini. |
| `buyers.call` | Call | Piga simu |
| `buyers.text` | Text | Tuma ujumbe |
| `buyers.callAria` | Call {name} | Piga simu kwa {name} |
| `buyers.textAria` | Text {name} | Tuma ujumbe kwa {name} |
| `buyers.noPhone` | No phone number saved | Hakuna namba ya simu iliyohifadhiwa |
| `buyers.edit` | Edit | Hariri |
| `buyers.editAria` | Edit buyer {name} | Hariri mteja {name} |
| `buyers.delete` | Delete | Futa |
| `buyers.deleteAria` | Delete buyer {name} | Futa mteja {name} |
| `buyers.cropLine` | Buys: {crop} | Hununua: {crop} |
| `buyers.editTitle` | Edit buyer | Hariri mteja |
| `buyers.editCancel` | Cancel | Ghairi |
| `buyers.editSave` | Save changes | Hifadhi mabadiliko |
| `buyers.confirmTitle` | Delete this buyer? | Futa mteja huyu? |
| `buyers.confirmBody` | Delete {name} from your buyers? This cannot be undone. | Futa {name} kutoka kwa wateja wako? Hili haliwezi kurudishwa. |
| `buyers.confirmNo` | Keep buyer | Acha mteja |
| `buyers.confirmYes` | Yes, delete buyer | Ndiyo, futa mteja |
| `buyers.saleLabel` | Buyer (optional) | Mteja (si lazima) |
| `buyers.saleNone` | No buyer | Hakuna mteja |
| `buyers.saleHelp` | Pick a saved buyer or leave it as No buyer. | Chagua mteja aliyehifadhiwa au acha kama Hakuna mteja. |
| `sales.colBuyer` | Buyer | Mteja |
| `sales.shareLineBuyer` | {date}: {crop}, {kg} kg at {price} KES per kg = {total} KES. Buyer: {buyer} | {date}: {crop}, kilo {kg} kwa KES {price} kwa kilo = KES {total}. Mteja: {buyer} |

Rewritten existing keys: `backup.lead` (now names buyers first) and `sales.shareNote` (now mentions the buyer name), in English, Kiswahili and all five drafts.

Placeholders to keep exact: `{n}` (buyers.count), `{name}` (callAria, textAria, editAria, deleteAria, confirmBody), `{crop}` (cropLine),
`{date}`, `{crop}`, `{kg}`, `{price}`, `{total}`, `{buyer}` (sales.shareLineBuyer).

## Checklist for the reviewer
- Read each `buyers.*` value aloud in the language and check the wording is natural for a farmer.
- Pay attention to the Call / Text words, "Keep buyer" (the safe choice in the delete sheet) and the two error messages for the phone number.
- Check that the purpose of "optional" is clear on the phone, crop and note labels.
- Check the rewritten `backup.lead` and `sales.shareNote`, and the new `sales.shareLineBuyer` sentence.
- Do not change placeholder names; the app fills them in.
