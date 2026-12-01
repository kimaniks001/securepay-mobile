#!/usr/bin/env bash
set -euo pipefail
if [[ $# != 2 ]]; then
  printf 'Usage: %s APPROVED_D1_APPLICATION_ID ABSOLUTE_OUTPUT_DIRECTORY\n' "$0" >&2
  exit 2
fi
test_id="$1"
output="$2"
project="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project"
configured="$(node -p 'require("./app.json").expo.android.package')"
[[ "$test_id" == "$configured" && "$test_id" != "com.securepay.mobile" ]]
[[ "$output" == /* ]]
: "${ANDROID_HOME:?Specify the reviewed Android SDK root}"
: "${JAVA_HOME:?Specify the JDK 17 installation}"
: "${GRADLE_USER_HOME:?Specify a dedicated Gradle cache directory}"
: "${D1_EXPO_TEMPLATE:?Specify the exact Expo SDK 57 template archive}"
test -x "$JAVA_HOME/bin/javac"
test -f "$D1_EXPO_TEMPLATE"
mkdir -p "$output"
umask 077
signing="$(mktemp -d)"
trap 'rm -rf "$signing"' EXIT

export EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 EXPO_NO_DOTENV=1 CI=1
unset EXPO_PUBLIC_SECUREPAY_API_BASE_URL EXPO_PUBLIC_SECUREPAY_API_MODE
unset EXPO_PUBLIC_SECUREPAY_ENABLE_API_WRITES EXPO_PUBLIC_SECUREPAY_ALLOW_PRODUCTION_API
cp package.json "$signing/package.json"
./node_modules/.bin/expo prebuild --clean --platform android --no-install \
  --skip-dependency-update react,react-native,expo --template "$D1_EXPO_TEMPLATE"
# Expo can update template script entries. Keep the reviewed package manifest intact.
cp "$signing/package.json" package.json
python - <<'PY'
from pathlib import Path
gradle = Path('android/app/build.gradle')
source = gradle.read_text()
release = source.index('        release {')
prefix, tail = source[:release], source[release:]
debug = '            signingConfig signingConfigs.debug\n'
assert tail.count(debug) == 1, 'Review changes in the release signing template'
gradle.write_text(prefix + tail.replace(debug, '', 1))
PY
gradle="${D1_GRADLE:-./android/gradlew}"
"$gradle" --no-daemon --max-workers=3 -p android :app:assembleRelease \
  -PreactNativeArchitectures=arm64-v8a,x86_64

unsigned="android/app/build/outputs/apk/release/app-release-unsigned.apk"
command_dir="$ANDROID_HOME/build-tools/36.0.0"
apk="$output/SecurePay-Mini-D1-Test.apk"
"$command_dir/zipalign" -P 16 -f 4 "$unsigned" "$signing/aligned.apk"
openssl rand -hex 24 > "$signing/password"
"$JAVA_HOME/bin/keytool" -genkeypair -keystore "$signing/d1-test.p12" -storetype PKCS12 \
  -alias d1-isolated-test -keyalg RSA -keysize 3072 -validity 365 \
  -dname 'CN=SecurePay Mini D1 Offline Engineering Test' \
  -storepass:file "$signing/password" -keypass:file "$signing/password" -noprompt
"$command_dir/apksigner" sign --ks "$signing/d1-test.p12" --ks-key-alias d1-isolated-test \
  --ks-pass "file:$signing/password" --key-pass "file:$signing/password" \
  --out "$apk" "$signing/aligned.apk"
"$command_dir/apksigner" verify --verbose --print-certs "$apk" | tee "$output/signature.txt"
"$command_dir/zipalign" -c -P 16 4 "$apk"
"$command_dir/aapt2" dump badging "$apk" > "$output/package-metadata.txt"
"$command_dir/aapt2" dump permissions "$apk" > "$output/permissions.txt"
grep -F "package: name='$test_id'" "$output/package-metadata.txt"
if grep -E 'android.permission.(INTERNET|ACCESS_NETWORK_STATE)' "$output/permissions.txt"; then
  echo 'D1 package unexpectedly declares network permission' >&2
  exit 1
fi
(
  cd "$output"
  sha256sum SecurePay-Mini-D1-Test.apk > SHA256SUMS
)
