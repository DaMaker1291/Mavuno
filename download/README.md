# Mavuno downloads — files for farmers

Both files are free and work with no internet. This folder is included in the web deployment at `/download/`, and the app's **Save this app** page links to both files.

| File | Size | What it is | How to use it |
|---|---:|---|---|
| `mavuno-offline.html` | 130,932 bytes | One file with the whole app inside (HTML, CSS, JS and icons). No internet or server needed. | Send it to a phone (WhatsApp, Bluetooth, USB, SD card). Open it from the phone's **Files** app and choose Chrome or another browser. Works straight from the file. |
| `Mavuno.apk` | 78,729 bytes | Real Android app (debug-signed) that wraps the same one-file app in a WebView. Package `com.mavuno.app`, version 1.0, Android 5.0+ (API 21–34). **No permissions**, not even internet. | Copy it to an Android phone, tap it, and allow “Install unknown apps” for the app you used to open it. It installs as **Mavuno**. |

## Checksums (final build)

```text
SHA-256  mavuno-offline.html  74d1cf95cc5b9220354c86d00fcda7961e68c26b6103e9b8e53dc7692e176038
SHA-256  Mavuno.apk           9cfd0a8a8455eb2b4dce3f9893471a3ecad5f6872974619b8f829b2b2ada6ac0
```

The copy of `mavuno-offline.html` inside `Mavuno.apk` (`assets/mavuno-offline.html`) has the same SHA-256 as the file above.

## Important notes

- `Mavuno.apk` is a **debug-signed** build for sideloading and testing. It is not a Play Store release.
- Each run of `scripts/build_apk.sh` creates a fresh debug signing key in its temporary build folder. If you install a later rebuild over an older debug copy, uninstall the old one first: `adb uninstall com.mavuno.app` (uninstalling removes app data stored on the phone).
- The `.apk` has **no internet permission** and loads only `file:///android_asset/mavuno-offline.html`. Call, SMS and source links open in the phone's own apps.
- The one-file HTML works on more phones (Android and iPhone) and is the safer default to share widely.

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
