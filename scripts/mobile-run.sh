#!/usr/bin/env bash
# Sync dart_defines.json puis flutter run (émulateur Android par défaut).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${MOBILE_TARGET:-emulator}"

"$ROOT/scripts/sync-mobile-api-config.sh" "$TARGET"

cd "$ROOT/mobile/depiste_retino"
flutter pub get
exec flutter run --dart-define-from-file=dart_defines.json "$@"