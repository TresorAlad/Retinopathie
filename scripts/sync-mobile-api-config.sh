#!/usr/bin/env bash
# Génère mobile/depiste_retino/dart_defines.json (clé alignée sur backend/.env).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${ENV_FILE:-$ROOT/backend/.env}"
OUT="$ROOT/mobile/depiste_retino/dart_defines.json"
MODE="${1:-emulator}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Fichier $ENV_FILE introuvable. Lancez : cd backend && ./scripts/prepare-env.sh" >&2
  exit 1
fi

MOBILE_API_KEY="$(grep -E '^MOBILE_API_KEY=' "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'")"
if [[ -z "$MOBILE_API_KEY" ]]; then
  echo "MOBILE_API_KEY vide dans $ENV_FILE" >&2
  exit 1
fi

case "$MODE" in
  emulator)
    BASE_URL="http://10.0.2.2:8000"
  ;;
  lan)
    IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
    if [[ -z "$IP" ]]; then
      echo "Impossible de détecter l'IP LAN. Exportez MOBILE_API_BASE_URL=http://<ip>:8000" >&2
      exit 1
    fi
    BASE_URL="http://${IP}:8000"
  ;;
  custom)
    BASE_URL="${MOBILE_API_BASE_URL:?Définir MOBILE_API_BASE_URL (ex. https://xxx.ngrok-free.dev)}"
  ;;
  server)
    BASE_URL="${MOBILE_API_BASE_URL:-http://16.171.61.145:8000}"
  ;;
  *)
    echo "Usage: $0 [emulator|lan|server|custom]" >&2
    echo "  server : API AWS (défaut http://16.171.61.145:8000)" >&2
    echo "  custom : MOBILE_API_BASE_URL=https://..." >&2
    exit 1
  ;;
esac

python3 <<PY
import json
from pathlib import Path

out = Path(${OUT@Q})
data = {
    "API_BASE_URL": ${BASE_URL@Q},
    "API_KEY": ${MOBILE_API_KEY@Q},
}
out.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
print(f"Écrit {out}")
print(f"  API_BASE_URL = {data['API_BASE_URL']}")
PY