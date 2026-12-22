#!/usr/bin/env bash
# Build and sign the debug Android APK for Mavuno without Gradle.
# Needs: JDK 17+ (java, javac, keytool), Android SDK with platform android-34,
# build-tools 34.0.0 and platform-tools. Set JAVA_HOME and ANDROID_HOME.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PKG="com.mavuno.app"
BUILD="${MAVUNO_APK_BUILD:-$ROOT/.apk-build}"
OUT="$ROOT/download/Mavuno.apk"

if [ -z "${ANDROID_HOME:-}" ]; then
  for candidate in "$HOME/android-sdk" "$HOME/Android/Sdk" "$HOME/Library/Android/sdk" "/usr/local/lib/android/sdk"; do
    if [ -d "$candidate/platforms/android-34" ]; then ANDROID_HOME="$candidate"; break; fi
  done
fi
if [ -z "${ANDROID_HOME:-}" ] || [ ! -d "$ANDROID_HOME/platforms/android-34" ]; then
  echo "Android SDK not found. Set ANDROID_HOME to an SDK with platforms;android-34 and build-tools;34.0.0." >&2
  exit 1
fi
if [ -z "${JAVA_HOME:-}" ]; then
  if command -v javac >/dev/null 2>&1; then
    JAVA_HOME="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"
  else
    echo "JDK not found. Install JDK 17 and set JAVA_HOME." >&2
    exit 1
  fi
fi

BT="$ANDROID_HOME/build-tools/34.0.0"
AJAR="$ANDROID_HOME/platforms/android-34/android.jar"
AAPT2="$BT/aapt2"
D8="$BT/d8"
ZIPALIGN="$BT/zipalign"
APKSIGNER="$BT/apksigner"
export PATH="$JAVA_HOME/bin:$PATH"

if [ ! -f "$ROOT/download/mavuno-offline.html" ]; then
  echo "Missing download/mavuno-offline.html. Run: python3 scripts/build_offline.py" >&2
  exit 1
fi

rm -rf "$BUILD"
mkdir -p "$BUILD/assets" "$BUILD/gen" "$BUILD/classes" "$BUILD/dex"
cp "$ROOT/download/mavuno-offline.html" "$BUILD/assets/mavuno-offline.html"

echo "1/6 Compile resources"
"$AAPT2" compile --dir "$ROOT/android/res" -o "$BUILD/res.zip"

echo "2/6 Link resources and assets"
"$AAPT2" link \
  -o "$BUILD/app-unsigned.apk" \
  -I "$AJAR" \
  --manifest "$ROOT/android/AndroidManifest.xml" \
  -R "$BUILD/res.zip" \
  -A "$BUILD/assets" \
  --java "$BUILD/gen" \
  --min-sdk-version 21 \
  --target-sdk-version 34 \
  --auto-add-overlay

echo "3/6 Compile Java"
"$JAVA_HOME/bin/javac" -source 8 -target 8 -Xlint:-options \
  -classpath "$AJAR" \
  -d "$BUILD/classes" \
  "$ROOT/android/src/com/mavuno/app/MainActivity.java" \
  "$BUILD/gen/com/mavuno/app/R.java"

echo "4/6 Convert to dex"
"$D8" --release --lib "$AJAR" --min-api 21 --output "$BUILD/dex" \
  $(find "$BUILD/classes" -name '*.class' -print)
python3 "$ROOT/scripts/zip_add.py" "$BUILD/app-unsigned.apk" classes.dex "$BUILD/dex/classes.dex"

echo "5/6 Align"
"$ZIPALIGN" -f -p 4 "$BUILD/app-unsigned.apk" "$BUILD/app-aligned.apk"

echo "6/6 Sign with a debug key"
KS="$BUILD/debug.keystore"
"$JAVA_HOME/bin/keytool" -genkeypair -keystore "$KS" -storepass android -keypass android \
  -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
mkdir -p "$(dirname "$OUT")"
"$APKSIGNER" sign --ks "$KS" --ks-key-alias androiddebugkey \
  --ks-pass pass:android --key-pass pass:android \
  --out "$OUT" "$BUILD/app-aligned.apk"
rm -f "$OUT.idsig"
"$APKSIGNER" verify --verbose "$OUT" | head -5
echo "Built $OUT ($(stat -c%s "$OUT" 2>/dev/null || stat -f%z "$OUT") bytes)"
