# Round 3 offline downloads, APK build and Android emulator test

- **Date:** 16 December 2026
- **Files:** `download/mavuno-offline.html` and `download/Mavuno.apk`
- **Build scripts:** `scripts/build_offline.py`, `scripts/build_apk.sh`, source in `android/`.
- **Raw results:** `.test-tools/android/result-412.json`, `result-360.json`, `result-320.json`; screenshots `reports/shots/android-*-home.png` (ignored by git).

## 1. Single-file offline app — `download/mavuno-offline.html`

- Built from `index.html`, `styles.css`, `app.js` and the icons by `scripts/build_offline.py`. CSS, JS and both icons are inlined; the manifest link is removed; CSP allows the inline app and blocks external connections.
- Size: **130,932 bytes** (128 KB). SHA-256: `74d1cf95cc5b9220354c86d00fcda7961e68c26b6103e9b8e53dc7692e176038`.
- Tested in Chromium opened straight from a `file://` URL with browser offline and service workers blocked:
  - App loads with 0 external requests and 0 console/page errors.
  - Guide, Prices, Surplus, Sources, Save page and both languages work.
  - Saved maize price and surplus post survived reload.
  - In file mode, **Share whole list** copies a plain-text food list and shows “Food list copied. Send it to someone you trust.” (no invalid `null/...` link).
  - Save page detects `file:` and hides the HTTP-only download buttons; it shows the file note instead: “You are using the one-file copy of Mavuno. Keep this file in Files. Send this same file to share it with someone else.”
  - A `#list=…` shared hash was also imported successfully in the Android WebView copy.

## 2. Android debug APK — `download/Mavuno.apk`

- Built without Gradle using JDK 17, Android SDK platform 34 and build-tools 34.0.0 (`aapt2`, `javac`, `d8`, `zipalign`, `apksigner`).
- Size: **78,729 bytes**. SHA-256: `9cfd0a8a8455eb2b4dce3f9893471a3ecad5f6872974619b8f829b2b2ada6ac0`.
- Package `com.mavuno.app`, version 1.0 (code 1), minSdk 21, targetSdk 34, label **Mavuno**, Mavuno launcher icons in all five densities.
- **No permissions requested** — not even internet.
- Signed with a standard debug key; `apksigner verify` passed v1, v2 and v3 schemes. `scripts/build_apk.sh` makes a fresh debug key in its temporary build folder on each run, so uninstall an older debug copy before installing a rebuild (`adb uninstall com.mavuno.app`).
- `assets/mavuno-offline.html` inside the APK has the **same SHA-256** as `download/mavuno-offline.html` (checked with `unzip -p download/Mavuno.apk assets/mavuno-offline.html | sha256sum`).
- WebView wraps the asset file; `tel:`, `sms:` and `https:` links open outside the app; back button exits.
- `scripts/build_apk.sh` reproduces the build. Requirements: JDK 17+, Android SDK platform 34, build-tools 34.0.0, platform-tools, and `download/mavuno-offline.html`. Steps are also in `download/README.md`.

### Emulator test (real Android WebView)

- Android 14 (API 34) x86_64 emulator, default AOSP image, booted with KVM. **This is an emulator, not a physical phone.**
- Installed with `adb install download/Mavuno.apk` (after uninstalling the earlier test build, because each build uses a fresh debug key); cold launch on the final build succeeded in 997 ms.
- Airplane mode on; status bar showed the airplane icon. The APK has no internet permission and loads only `file:///android_asset/mavuno-offline.html`.
- WebView engine: Chrome 113.0.5672.136. Tests ran through WebView DevTools over adb at three densities so the CSS viewport matched the required widths:
  - 420 dpi → 412 × 660 CSS px
  - 480 dpi → 360 × 568 CSS px
  - 540 dpi → 320 × 497 CSS px
- Automated suite `.test-tools/android/cdp-suite.js` ran on each density with **0 failures**, on both the first build and the final post-polish rebuild. The final run also confirmed “Only price so far for this market…” on the saved price card and the updated “Tap the first download button…” step inside the APK.

| Check in the real APK WebView | 412 dp | 360 dp | 320 dp |
|---|---|---|---|
| Horizontal overflow on all views | 0 px | 0 px | 0 px |
| Language switch visible on every view and sticky after scroll to 800 | Yes | Yes | Yes |
| All EN/SW `data-i18n` keys resolved | 0 bad | 0 bad | 0 bad |
| Price size field hidden for 90 kg bag; shown/cleared for crate then bucket | Pass | Pass | Pass |
| Crate size + bucket price saved as 2 cards; survived reload | Pass | Pass | Pass |
| Surplus contact/pickup/status card; collected hidden; Show collected; restore | Pass | Pass | Pass |
| Shared list received mode: banner + card | Pass | Pass | Pass |
| “Post your own spare food” — fully visible above tab bar without scroll | y 150–204, tab bar 593 | y 151–205, tab bar 501 | y 147–201, tab bar 430 |
| Tap “Post your own spare food” reveals form and hides button | Pass | Pass | Pass |
| Sources: 9 cards, 9 links, Save button | Pass | Pass | Pass |
| Save page in file mode: HTTP links hidden, file note shown, 9 steps, back works | Pass | Pass | Pass |

Share warning / privacy and Call button were also checked in the Android WebView test: after scrolling to the share controls, the warning was fully visible above the buttons; marking collected hid the share box and removed Call/SMS from the collected card.

### Screenshots

- `reports/shots/android-01-home.png` — first launch (1080 × 1920 physical, 412 dp), airplane icon in status bar.
- `reports/shots/android-412-home.png`, `android-360-home.png`, `android-320-home.png`.

## What was not tested on the APK

- No physical Android phone was used. The emulator has no real SIM dialer, SMS app, native share sheet, or TTS voices, so Call/SMS/share/speech were checked only as link targets and states (and in headless Chromium separately).
- The APK is debug-signed for sideloading, not built for Google Play release.
- Android “Install unknown apps” consent is a phone-specific prompt and was not exercised on a physical device; the Save page explains it.

## Rebuild steps

```bash
# 1. Rebuild the single file after changing the app
python3 scripts/build_offline.py

# 2. Rebuild and sign the APK (JDK 17 + Android SDK platform 34 + build-tools 34.0.0)
ANDROID_HOME=/path/to/Android/Sdk JAVA_HOME=/path/to/jdk17 bash scripts/build_apk.sh

# 3. Install on a phone with USB debugging on
adb install -r download/Mavuno.apk
```
