#!/usr/bin/env bash
# Vérifie que l'API répond (santé publique + route mobile protégée).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${ENV_FILE:-$ROOT/backend/.env}"
BASE_URL="${MOBILE_API_BASE_URL:-http://127.0.0.1:8000}"

if [[ -f "$ENV_FILE" ]]; then
  MOBILE_API_KEY="$(grep -E '^MOBILE_API_KEY=' "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'")"
else
  MOBILE_API_KEY="${MOBILE_API_KEY:-dev-mobile-api-key-change-me}"
fi

echo "==> GET $BASE_URL/api/v1/health"
code="$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/v1/health")"
if [[ "$code" != "200" ]]; then
  echo "Échec santé API (HTTP $code). Docker démarré ?" >&2
  exit 1
fi

echo "==> POST $BASE_URL/api/v1/mobile/scan (sans image, doit être 422/400, pas 401)"
scan_code="$(curl -s -o /dev/null -w "%{http_code}" \
  -H "X-Mobile-Api-Key: $MOBILE_API_KEY" \
  -H "Accept: application/json" \
  -F "patient_code=M-TEST0001" \
  -F "first_name=Test" \
  -F "last_name=Reach" \
  "$BASE_URL/api/v1/mobile/scan")"
if [[ "$scan_code" == "401" ]]; then
  echo "Clé mobile refusée (401). Vérifiez MOBILE_API_KEY dans backend/.env et dart_defines.json." >&2
  exit 1
fi
echo "Route mobile joignable (HTTP $scan_code — normal sans fichier image)."
echo "OK"