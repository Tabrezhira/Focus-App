#!/usr/bin/env bash
# Builds the daily version and signs it with the owner's key from ../signing, which is not in git.
set -euo pipefail
cd "$(dirname "$0")/.."
signing="../signing"
[ -f "$signing/focus-app.jks" ] || { echo "Signing key not found in $signing. Never make a new one: see docs/DEPLOYMENT.md" >&2; exit 1; }
export APP_VARIANT=daily
CI=1 pnpm exec expo prebuild --platform android --clean --no-install
# Leaves this Mac's home folder, and so the account name, out of the compiled files. android/ is made new each time.
cat >> android/app/build.gradle <<GRADLE
android.defaultConfig.externalNativeBuild.cmake.cppFlags "-ffile-prefix-map=$HOME=~"
GRADLE
scripts/gradle.sh :app:assembleRelease "$@"
mkdir -p dist
KEYSTORE_PASSWORD="$(sed -n 's/^KEYSTORE_PASSWORD=//p' "$signing/password.txt")"
export KEYSTORE_PASSWORD
JAVA_HOME="$(/usr/libexec/java_home -v 17)"
export JAVA_HOME
tools="$(ls -d "${ANDROID_HOME:-$HOME/Library/Android/sdk}"/build-tools/* | sort -V | tail -1)"
"$tools/apksigner" sign --ks "$signing/focus-app.jks" --ks-key-alias focus-app --ks-pass env:KEYSTORE_PASSWORD \
  --out dist/focus-app.apk android/app/build/outputs/apk/release/app-release.apk
"$tools/apksigner" verify dist/focus-app.apk
echo "Built dist/focus-app.apk"
