#!/bin/bash
# Fabrique l'APK signé et la fiche lue par la mise à jour intégrée. Usage : ANDROID_HOME=… tools/publier.sh "nouveautés en français" "الجديد بالعربية"
set -e; cd "$(dirname "$0")/.."; [ -f keystore.properties ] || { echo "keystore.properties manquant : la mise à jour serait refusée"; exit 1; }
[ -n "$2" ] || { echo "Donner les nouveautés en français et en arabe"; exit 1; }
./gradlew -q assembleRelease; cp app/build/outputs/apk/release/app-release.apk dist/SafariMalin.apk
FR="$1" AR="$2" python3 - <<'P'
import hashlib, json, os, re
g = open('app/build.gradle').read(); a = open('dist/SafariMalin.apk', 'rb').read()
json.dump({'code': int(re.search(r'versionCode (\d+)', g)[1]), 'name': re.search(r'versionName "([^"]+)"', g)[1], 'size': len(a), 'sha256': hashlib.sha256(a).hexdigest(),
           'notes': {'fr': os.environ['FR'], 'ar': os.environ['AR']}}, open('dist/version.json', 'w'), ensure_ascii=False, indent=1)
P
cat dist/version.json
