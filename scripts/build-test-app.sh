#!/usr/bin/env bash
# Builds the test version as one file that can be installed on the phone.
# It is a release build, so blocking is tested the way the daily version will run.
set -euo pipefail
cd "$(dirname "$0")/.."
APP_VARIANT=test CI=1 pnpm exec expo prebuild --platform android --clean --no-install
scripts/gradle.sh :app:assembleRelease "$@"
mkdir -p dist
cp android/app/build/outputs/apk/release/app-release.apk dist/focus-app-test.apk
echo "Built dist/focus-app-test.apk"
