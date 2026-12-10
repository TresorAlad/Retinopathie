#!/usr/bin/env bash
# APK release pointant vers l'API serveur (16.171.61.145:8000 par défaut).
#
# Prérequis : Flutter SDK, Android SDK (licences acceptées).
#
# Usage :
#   ./scripts/build-mobile-apk-server.sh
#   MOBILE_API_BASE_URL=http://autre-ip:8000 ./scripts/build-mobile-apk-server.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT/mobile/depiste_retino"
OUT_APK="$APP_DIR/build/app/outputs/flutter-apk/app-release.apk"

if ! command -v flutter >/dev/null 2>&1; then
  echo "Flutter introuvable. Installez-le : https://docs.flutter.dev/get-started/install" >&2
  exit 1
fi

"$ROOT/scripts/sync-mobile-api-config.sh" server

cd "$APP_DIR"
flutter pub get
flutter build apk --release --dart-define-from-file=dart_defines.json

if [[ -f "$OUT_APK" ]]; then
  mkdir -p "$ROOT/dist"
  cp -f "$OUT_APK" "$ROOT/dist/depiste-retino-server.apk"
  echo ""
  echo "APK prêt :"
  echo "  $OUT_APK"
  echo "  $ROOT/dist/depiste-retino-server.apk"
  ls -lh "$OUT_APK"
else
  echo "Build terminé mais APK introuvable à $OUT_APK" >&2
  exit 1
fi