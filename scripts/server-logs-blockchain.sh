#!/usr/bin/env bash
# Logs live blockchain (filtrés sur le conteneur api).
#
# Sur le serveur :
#   cd ~/Retinopathie && ./scripts/server-logs-blockchain.sh
#
# Depuis votre Mac :
#   export DEPLOY_HOST=ubuntu@16.171.61.145 DEPLOY_KEY="$PWD/retinelogie.pem"
#   ./scripts/server-logs-blockchain.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REMOTE_DIR="${REMOTE_DIR:-Retinopathie}"

PATTERN='blockchain|ancrage|/api/v1/blockchain|Bloc #|\[SUCCESS\] Bloc|Échec ancrage|Impossible d.enregistrer.*blockchain|registered:|review:|mobile_scan|Genesis|Proof of Work'

compose_logs() {
  local dir="$1"
  cd "$dir"
  if docker compose --env-file backend/.env ps api &>/dev/null; then
    docker compose --env-file backend/.env logs -f --tail=200 api
  else
    sudo docker compose --env-file backend/.env logs -f --tail=200 api
  fi
}

if [[ -n "${DEPLOY_HOST:-}" && -n "${DEPLOY_KEY:-}" ]]; then
  REMOTE_CMD="cd ~/${REMOTE_DIR} && sudo docker compose --env-file backend/.env logs -f --tail=200 api 2>&1 | grep --line-buffered -iE '${PATTERN}' || true"
  exec ssh -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new -t "$DEPLOY_HOST" "$REMOTE_CMD"
fi

if [[ -f "$ROOT/backend/.env" ]]; then
  exec compose_logs "$ROOT" 2>&1 | grep --line-buffered -iE "$PATTERN" || true
fi

echo "DEPLOY_HOST + DEPLOY_KEY requis, ou lancer sur le serveur dans ~/Retinopathie." >&2
exit 1