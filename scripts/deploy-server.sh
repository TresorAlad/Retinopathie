#!/usr/bin/env bash
# Déploiement API + IA + Postgres + blockchain sur un serveur Ubuntu (Docker).
# Usage (machine locale) :
#   export DEPLOY_HOST=ubuntu@16.171.61.145
#   export DEPLOY_KEY=/chemin/vers/retinelogie.pem
#   ./scripts/deploy-server.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_HOST="${DEPLOY_HOST:?DEPLOY_HOST requis (ex. ubuntu@16.171.61.145)}"
DEPLOY_KEY="${DEPLOY_KEY:?DEPLOY_KEY requis}"
SSH=(ssh -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new "$DEPLOY_HOST")
RSYNC_SSH="ssh -i $DEPLOY_KEY -o StrictHostKeyChecking=accept-new"
REMOTE_DIR="${REMOTE_DIR:-Retinopathie}"

echo "==> Sync dépôt + export local"
"$ROOT/scripts/export-local-data.sh"
rsync -az --delete -e "$RSYNC_SSH" \
  --exclude .git --exclude node_modules --exclude .deploy-export \
  "$ROOT/" "$DEPLOY_HOST:~/$REMOTE_DIR/"
rsync -az -e "$RSYNC_SSH" "$ROOT/.deploy-export/" "$DEPLOY_HOST:~/$REMOTE_DIR/.deploy-export/"
scp -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new \
  "$ROOT/backend/.env" "$DEPLOY_HOST:~/$REMOTE_DIR/backend/.env"
scp -i "$DEPLOY_KEY" -o StrictHostKeyChecking=accept-new \
  "$ROOT/ia/.env" "$DEPLOY_HOST:~/$REMOTE_DIR/ia/.env"

echo "==> Déploiement distant"
"${SSH[@]}" "bash -s" <<'REMOTE'
set -euo pipefail
cd ~/Retinopathie
if ! grep -q '^SEED_DEMO_SCREENINGS=' backend/.env 2>/dev/null; then
  echo 'SEED_DEMO_SCREENINGS=false' >> backend/.env
else
  sed -i 's/^SEED_DEMO_SCREENINGS=.*/SEED_DEMO_SCREENINGS=false/' backend/.env
fi
sudo docker compose --env-file backend/.env build api ia
sudo docker compose --env-file backend/.env up -d db
echo "Attente Postgres…"
for i in $(seq 1 30); do
  if sudo docker compose --env-file backend/.env exec -T db pg_isready -U postgres -d diabetic_retinopathy >/dev/null 2>&1; then
    break
  fi
  sleep 2
done
if [ -f .deploy-export/diabetic_retinopathy.sql ]; then
  cat .deploy-export/diabetic_retinopathy.sql | sudo docker compose --env-file backend/.env exec -T db \
    psql -U postgres -d diabetic_retinopathy
fi
sudo docker compose --env-file backend/.env up -d ia
sudo docker compose --env-file backend/.env create api
IMG_VOL=$(sudo docker volume ls -q | grep _image_storage | head -1)
CHAIN_VOL=$(sudo docker volume ls -q | grep _blockchain_data | head -1)
if [ -n "$IMG_VOL" ] && [ -d .deploy-export/storage ]; then
  sudo docker run --rm -v "$IMG_VOL":/dest -v "$PWD/.deploy-export/storage":/src:ro busybox sh -c 'cp -a /src/. /dest/'
fi
if [ -n "$CHAIN_VOL" ] && [ -d .deploy-export/blockchain_data ]; then
  sudo docker run --rm -v "$CHAIN_VOL":/dest -v "$PWD/.deploy-export/blockchain_data":/src:ro busybox sh -c 'cp -a /src/. /dest/'
fi
sudo docker compose --env-file backend/.env up -d api
sudo docker compose --env-file backend/.env ps
curl -sf http://127.0.0.1:8000/api/v1/health && echo " API OK"
curl -sf http://127.0.0.1:8001/health && echo " IA OK"
REMOTE

echo "Déploiement terminé. API : http://16.171.61.145:8000 (ouvrir le port 8000/8001 dans le security group AWS)."