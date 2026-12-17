# Mavuno downloads — files for farmers

Both files are free and work with no internet. This folder is included in the web deployment at `/download/`, and the app's **Save this app** page links to both files. The live site is **https://mavuno-phi.vercel.app/**.

| File | Size | What it is | How to use it |
|---|---:|---|---|
| `mavuno-offline.html` | 229,039 bytes | One file with the whole app inside (HTML, CSS, JS and icons). No internet or server needed. | Send it to a phone (WhatsApp, Bluetooth, USB, SD card). Open it from the phone's **Files** app and choose Chrome or another browser. Works straight from the file. |
| `Mavuno.apk` | 103,305 bytes | Real Android app (debug-signed) that wraps the same one-file app in a WebView. Package `com.mavuno.app`, version 1.0, Android 5.0+ (API 21–34). **No permissions**, not even internet. | Copy it to an Android phone, tap it, and allow “Install unknown apps” for the app you used to open it. It installs as **Mavuno**. |

## Checksums (final build, Round 5)

```text
SHA-256  mavuno-offline.html  882ea840585f2f0a0d7f7f4c408cd4b7fdd3c6e896d8179f8363909909c9308c
SHA-256  Mavuno.apk           2760173f3dbc56d3d0dd4637ec57be0ea20ad9c1356472b8bb97ddbc9f4f72cc
```

The copy of `mavuno-offline.html` inside `Mavuno.apk` (`assets/mavuno-offline.html`) has the same SHA-256 as the file above.

**Round 5 (17 December 2026):** Mavuno now has **seven languages**: English, Kiswahili, Gĩkũyũ (Kikuyu), Dholuo (Luo), Kikamba (Kamba), Lubukusu (Bukusu, a Luhya language) and Soomaali (Somali). Every screen and message is translated in each language. This build adds a first-run welcome screen (pick language and see three short lines), a language picker sheet in the top bar, a simpler top bar and bottom tabs, larger touch targets (44 px or more), clearer icons drawn in code (maize, tomato, price, share, save, language), and saved language and `Aa` text size. Read aloud stays removed; there is no sound.

## Languages in Round 5

| Code | Language (own name) | Written teaching material | Checked by a native speaker? |
|---|---|---|---|
| `en` | English | Good | Earlier rounds only; not re-checked in Round 5 |
| `sw` | Kiswahili | Good | Earlier rounds only; not re-checked in Round 5 |
| `ki` | Gĩkũyũ (Kikuyu) | Good (dictionaries, grammars, school books) | **Not checked** |
| `luo` | Dholuo (Luo) | Good (dictionaries, grammars) | **Not checked** |
| `kam` | Kikamba (Kamba) | Moderate (primers, school materials) | **Not checked** |
| `bxk` | Lubukusu (Bukusu, Luhya) | Little (no standardised spelling; few teaching books) | **Not checked** |
| `so` | Soomaali (Somali) | Good (dictionaries, technical terms) | **Not checked** |

### Honest limits of the translations

- **No native speaker checked any of the five new languages in Round 5.** Every label, guide step, quick answer, error message, share message, welcome line and source summary in Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali was written for this build and needs review by a fluent speaker before wider release.
- **What was checked:** basic vocabulary and spelling conventions were compared with online dictionaries, grammar sketches and Kenyan language materials (for example Gĩkũyũ `mbembe`, `kũiga`, `mũrĩmi`; Dholuo `oduma`, `chiro`, `nengo`, `japur`; Kikamba `mbemba`, `inyaanya`, `ndunyu`, `mũĩmi`; Bukusu `kamayindi`, `enyanya`, `khusoko`, `khukabana`; Somali `galley`, `yaanyo`, `suuq`, `qiimo`, `beeraley`, `caaryo`). Technical words with no settled local form use common Kenyan loanwords (for example `kreti`, `simu`, `SMS`, `tariki`, `orodha`, plus `KSh`, `APK`, `Chrome`, `WhatsApp` and `Bluetooth`).
- **Lubukusu needs the most care.** Bukusu has little written teaching material and no single standard spelling. Expect spelling and word choices to differ between speakers.
- **Automated checks do not judge meaning.** The tests prove that all 178 interface strings, both crop guides (7 maize steps + 6 tomato steps), 9 source notes and the welcome screen exist in all 7 languages, match the English key structure and placeholders, render without untranslated keys, and fit at 320/360/412 px at all three text sizes with good contrast. They cannot prove that the grammar or tone is natural. **Please have a fluent speaker read the guide and forms in each new language before sharing widely.**
- Guide text in the new languages uses short, simple sentences because written teaching material is limited, especially for Lubukusu. English and Kiswahili keep the fuller Round 4 wording.
- Dates in Gĩkũyũ, Dholuo, Kikamba and Lubukusu use numbers (`10/1/2025`) because month names are commonly written in English or Kiswahili. Somali uses Somali month names.

## Important notes

- `Mavuno.apk` is a **debug-signed** build for sideloading and testing. It is not a Play Store release.
- Each run of `scripts/build_apk.sh` creates a fresh debug signing key in its temporary build folder. If you install a later rebuild over an older debug copy, uninstall the old one first: `adb uninstall com.mavuno.app` (uninstalling removes app data stored on the phone).
- The `.apk` has **no internet permission** and loads only `file:///android_asset/mavuno-offline.html`. Call, SMS and source links open in the phone's own apps.
- The one-file HTML works on more phones (Android and iPhone) and is the safer default to share widely.
- The Round 5 APK was rebuilt and its signature checked (v1/v2/v3), but it was not re-run on an Android emulator (the emulator is not available in this environment). The earlier Round 3 emulator test still stands for the wrapper; the app inside is the same one-file HTML that passed all browser checks.
- Round 4 note: read aloud was removed because phone browser voices sounded bad and no clear offline voice was available for both English and Kiswahili. The `Aa` text-size button (Normal → Large → Largest) remains in the top bar and is saved on the phone.

## Rebuild from source

```bash
# 1. One-file offline app (Python 3 only)
python3 scripts/build_offline.py

# 2. Android debug APK (needs JDK 17+, Android SDK platform 34, build-tools 34.0.0, platform-tools)
#    SDK packages: sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
ANDROID_HOME=/path/to/Android/Sdk JAVA_HOME=/path/to/jdk17 bash scripts/build_apk.sh

# 3. Install on a phone with USB debugging enabled
adb install download/Mavuno.apk
```

Android source is in `android/` (`AndroidManifest.xml`, `res/`, `src/com/mavuno/app/MainActivity.java`). Build files are produced by the scripts; no Gradle or Android Studio is needed.
