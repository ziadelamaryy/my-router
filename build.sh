#!/bin/bash
# Builds out/MyRouter.apk. The signing key is never part of this repository:
#   KEYSTORE=/path/to/my.keystore KEYSTORE_PASS=... bash build.sh
# Without KEYSTORE, a throwaway key is created in debug.keystore (git-ignored).
set -e
cd "$(dirname "$0")"; J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
KS=${KEYSTORE:-debug.keystore}; export KSP=${KEYSTORE_PASS:-android}
python3 ui/build.py
rm -rf out; mkdir -p out/c
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath "$J" -d out/c src/app/myrouter/dg8045/*.java
dalvik-exchange --dex --min-sdk-version=23 --output=out/classes.dex out/c
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$J" -F out/u.apk
(cd out && zip -q u.apk classes.dex)
zipalign -f 4 out/u.apk out/a.apk
[ -f "$KS" ] || [ -n "$KEYSTORE" ] || keytool -genkeypair -keystore "$KS" -storepass "$KSP" -keypass "$KSP" -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=My Router debug"
apksigner sign --ks "$KS" --ks-pass env:KSP --out out/MyRouter.apk out/a.apk
apksigner verify -v out/MyRouter.apk | head -5
# What installed copies read to learn about this version (see Update.java)
python3 - <<'PY'
import hashlib, json, re
m = open('AndroidManifest.xml').read(); v = re.search(r'versionName="([^"]+)"', m)[1]; b = open('out/MyRouter.apk', 'rb').read()
json.dump(dict(code=int(re.search(r'versionCode="(\d+)"', m)[1]), v=v, file='MyRouter-%s.apk' % v, size=len(b), sha=hashlib.sha256(b).hexdigest(), **json.load(open('ui/news.json', encoding='utf8'))), open('out/android.json', 'w', encoding='utf8'), ensure_ascii=False)
PY
