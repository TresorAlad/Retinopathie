#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

ENV_FILE="${ENV_FILE:-$ROOT/backend/.env}"
COMPOSE=(docker compose --env-file "$ENV_FILE")

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Fichier $ENV_FILE introuvable." >&2
  echo "Exécutez : cd backend && ./scripts/prepare-env.sh" >&2
  exit 1
fi

echo "==> Images runtime (db, ia, api, web)"
"${COMPOSE[@]}" build

echo "==> Vérification monorepo (pytest + build frontend) — profil ci"
"${COMPOSE[@]}" --profile ci build verify

echo ""
echo "Terminé. Démarrer : docker compose --env-file backend/.env up -d"
echo "  API docs : http://localhost:8000/docs"
echo "  IA       : http://localhost:8001/health"
echo "  Médecin  : http://localhost:3000"
echo ""
echo "Mobile Flutter : build hors Docker (voir mobile/)."