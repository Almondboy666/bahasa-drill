#!/bin/sh
# Makes the website in ./site from the same page the Android app uses.
set -e
cd "$(dirname "$0")/.."
rm -rf site && mkdir -p site/fonts
cp -r web/icons web/manifest.webmanifest site/
cp app/src/main/assets/fonts/*.ttf site/fonts/ 2>/dev/null || true
cp -r app/src/main/assets/*.js app/src/main/assets/*.css app/src/main/assets/data app/src/main/assets/photos site/
sed "s/__VERSION__/${1:-dev}/" web/sw.js > site/sw.js
sed '/<meta charset/r web/head.html' app/src/main/assets/index.html > site/index.html
grep -q apple-touch-icon site/index.html
