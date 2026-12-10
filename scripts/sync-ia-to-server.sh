#!/usr/bin/env bash
# Synchronise ia/.env (et optionnellement backend/.env) puis redémarre ia + api.
# Usage:
#   export DEPLOY_HOST=ubuntu@16.171.61.145
#   export DEPLOY_KEY="$PWD/retinelogie.pem"
#   ./scripts/sync-ia-to-server.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_HOST="${DEPLOY_HOST:?DEPLOY_HOST requis}"
DEPLOY_KEY="${DEPLOY_KEY:?DEPLOY_KEY requis}"
REMOTE_DIR="${REMOTE_DIR:-Retinopathie}"

if [[ ! -f "$ROOT/ia/.env" ]]; then
  echo "Fichier manquant : ia/.env" >&2
  exit 1
fi

SSH=(ssh -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new "$DEPLOY_HOST")

scp -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new \
  "$ROOT/ia/.env" "$DEPLOY_HOST:~/$REMOTE_DIR/ia/.env"
if [[ -f "$ROOT/backend/.env" ]]; then
  scp -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new \
    "$ROOT/backend/.env" "$DEPLOY_HOST:~/$REMOTE_DIR/backend/.env"
fi

"${SSH[@]}" "bash -s" <<'REMOTE'
set -euo pipefail
cd ~/Retinopathie
sudo docker compose --env-file backend/.env build ia
sudo docker compose --env-file backend/.env up -d ia
sudo docker compose --env-file backend/.env up -d api
sleep 3
echo "--- IA ---"
curl -sf http://127.0.0.1:8001/health | head -c 500
echo ""
echo "--- Scan test (health via API chain) ---"
curl -sf http://127.0.0.1:8000/api/v1/health && echo ""
sudo docker compose --env-file backend/.env ps ia api
REMOTE

echo "Sync IA terminé."