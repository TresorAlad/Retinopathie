#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/.deploy-export"
mkdir -p "$OUT"
DB_C="${DB_CONTAINER:-retinopathie-db-1}"
API_C="${API_CONTAINER:-retinopathie-api-1}"
docker exec "$DB_C" pg_dump -U postgres --clean --if-exists diabetic_retinopathy >"$OUT/diabetic_retinopathy.sql"
docker cp "$API_C:/app/storage" "$OUT/storage"
docker cp "$API_C:/app/blockchain_data" "$OUT/blockchain_data"
echo "Export dans $OUT"