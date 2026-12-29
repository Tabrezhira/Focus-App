#!/usr/bin/env bash
# Runs Android's build tool for the test version, with Java 17 and only the chip type modern phones use.
set -euo pipefail
cd "$(dirname "$0")/.."
export APP_VARIANT="${APP_VARIANT:-test}"
JAVA_HOME="$(/usr/libexec/java_home -v 17)"
export JAVA_HOME
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
[ -d android ] || CI=1 pnpm exec expo prebuild --platform android --no-install
cd android
exec ./gradlew -PreactNativeArchitectures=arm64-v8a "$@"
