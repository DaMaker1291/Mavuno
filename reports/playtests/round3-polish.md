# Post-Round-3 polish — small friction fixes and re-checks

After the five Round 3 playtests (all tasks passed, no blockers), four small friction items that several personas named were fixed. The persona reports above describe the app at the moment of their run; this page lists what changed afterwards and the re-checks on the final files.

## Changes

1. **Opening “Show collected” brings the first collected card into view.** The card is scrolled to the centre and its heading receives focus, as already happens when a card is restored. Before: at 320 and 393 px the opened card sat mostly below the fold / behind the tab bar.
2. **Toast clears when the user moves to another tab.** A status message no longer follows across tabs for 5.5 s. The shared-list arrival toast still appears because it is shown after the tab switch.
3. **Price helper wording fixed.** “First price for this market…” became **“Only price so far for this market. Add a price on another day to see the change.”** in English, and **“Bei pekee kwa soko hili hadi sasa. Ongeza bei ya siku nyingine kuona mabadiliko.”** in Kiswahili. This is accurate both on first entry and after a same-day update.
4. **Save page wording tightened.** Step 1 now says **“Tap the first download button below for the one-file version. It is one file with the whole app inside.”** and the Swahili step 1 says **“Gusa kitufe cha kwanza cha kupakua hapa chini kwa faili moja. Ni faili moja yenye programu yote ndani yake.”** Swahili step 2 now adds the folder alias: **“Ihifadhi kwenye Faili au Vipakuliwa (Downloads). Usiifute.”**

## Rebuild

- `python3 scripts/build_offline.py` → `download/mavuno-offline.html`, **130,932 bytes**, SHA-256 `74d1cf95cc5b9220354c86d00fcda7961e68c26b6103e9b8e53dc7692e176038`.
- `bash scripts/build_apk.sh` → `download/Mavuno.apk`, **78,729 bytes**, SHA-256 `9cfd0a8a8455eb2b4dce3f9893471a3ecad5f6872974619b8f829b2b2ada6ac0`. The asset inside the APK has the same SHA-256 as the rebuilt HTML file.

## Re-checks on the final build

| Check | Result |
|---|---|
| `.test-tools/r3-probe.js` (320×568 received view EN/SW, Call reachability, share warning, Save page, real downloads) | Passed; downloaded files matched rebuilt project files by SHA-256 |
| `.test-tools/r3-polish.js` (HTTP 320×568 + `file://` offline single file + fresh shared link) | Passed; 0 failures, 0 errors |
| First price card and same-day update | Both show “Only price so far for this market…”; update shows new price on one card |
| Collected card after tapping “Show collected (1)” at 320×568 | Card y = 129–444 (top bar ends 64, tab bar starts 501), heading focused; fully visible above the tab bar |
| Toast after restore, then tapping Prices tab | Visible before tab change (“Marked as still available.”); hidden after |
| Shared link arrival toast | Still visible (“Food posts added from a shared list: 1”) in received mode |
| Save page EN/SW step wording | Matches the new wording; 0 unresolved `data-i18n` keys |
| Single-file offline from `file://` | Loads offline, 0 external requests/errors, new helper text shown, file-only note shown on Save page |
| Android 14 emulator, fresh install of rebuilt APK, `cdp-suite.js` at 412/360/320 dp | 0 failures; new price helper and Save step 1 confirmed inside the WebView |
| `.test-tools/r3-network.js` at 320/360/412 on slow 3G then offline | All assertions passed; numbers updated in `round3-network.md` |

Still not verified on real hardware: spoken read-aloud, real dialler, real SMS send, native share sheet, and installing the APK on a physical phone.
