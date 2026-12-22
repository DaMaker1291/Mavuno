# Draft review — Round 22 (Back up my data / Restore my data)

**These five language packs are machine drafts and need a native speaker's review.**
English and Kiswahili are checked. Kikuyu (`ki`), Dholuo (`luo`), Kamba (`kam`),
Bukusu (`bxk`) and Somali (`so`) are unchecked drafts for the 20 new `backup.*` keys below.

The manifest `DRAFT_REVIEW_ROUND22` in `lang-packs.js` lists these keys for all five codes.
The English and Kiswahili reference text is in `STRINGS.en.backup` / `STRINGS.sw.backup` in `app.js`.

| Key | English | Kiswahili |
|---|---|---|
| `backup.fileBtn` | Back up my data | Hifadhi data yangu |
| `backup.fileReady` | Backup file ready: {file}. It holds {n} items. Keep it private. | Faili ya nakala iko tayari: {file}. Ina vitu {n}. Iweke kwa faragha. |
| `backup.restoreTitle` | Restore my data | Rejesha data yangu |
| `backup.restoreLead` | Paste a backup below or pick the backup file. Nothing changes until you confirm. | Bandika nakala hapa chini au chagua faili ya nakala. Hakuna kinachobadilika hadi uthibitishe. |
| `backup.pickBtn` | Pick a backup file | Chagua faili ya nakala |
| `backup.restoreBtn` | Restore my data | Rejesha data yangu |
| `backup.notBackup` | This is not a Mavuno backup. Nothing was changed. | Hii si nakala ya Mavuno. Hakuna kilichobadilishwa. |
| `backup.fileErr` | Could not read that file. Nothing was changed. | Imeshindikana kusoma faili hiyo. Hakuna kilichobadilishwa. |
| `backup.confirmTitle` | Restore this backup? | Rejesha nakala hii? |
| `backup.confirmLead` | This backup holds {n} items, saved on {date}. | Nakala hii ina vitu {n}, iliyohifadhiwa tarehe {date}. |
| `backup.noDate` | an unknown date | tarehe isiyojulikana |
| `backup.modeLegend` | How should it be restored? | Inapaswa kurejeshwa vipi? |
| `backup.modeMerge` | Merge with my data | Unganisha na data yangu |
| `backup.modeMergeHint` | Adds items that are not already on this phone. Nothing is deleted. | Huongeza vitu visivyo kwenye simu hii tayari. Hakuna kinachofutwa. |
| `backup.modeReplace` | Replace my data | Badilisha data yangu |
| `backup.modeReplaceHint` | Deletes what is on this phone now and uses the backup instead. | Hufuta vilivyo kwenye simu hii sasa na kutumia nakala badala yake. |
| `backup.keep` | Keep my current data | Weka data yangu ya sasa |
| `backup.confirmBtn` | Restore backup | Rejesha nakala |
| `backup.merged` | Backup merged: {added} items added, {kept} were already on this phone. | Nakala imeunganishwa: vitu {added} vimeongezwa, {kept} vilikuwa tayari kwenye simu hii. |
| `backup.replaced` | Backup restored: {n} items now on this phone. | Nakala imerejeshwa: vitu {n} sasa viko kwenye simu hii. |

The page title `backup.title`, lead `backup.lead` and placeholder `backup.exportPh` were also
rewritten in English and Kiswahili and given draft versions in the five packs.

## Reviewer checklist

- Read each drafted line aloud to a farmer who speaks the language; say plainly what the button does.
- Keep the placeholders exactly: `{file}`, `{n}`, `{date}`, `{added}`, `{kept}`.
- Check that "Keep my current data" sounds like the safe choice and "Replace my data" sounds serious.
- Send corrections as a list of `code → key → better text`; placeholders must stay.
