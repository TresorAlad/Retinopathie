#!/usr/bin/env bash
# Ingère les 8 dépistages DEMO-* (IA réelle). Idempotent.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="${ENV_FILE:-backend/.env}"
docker compose --env-file "$ENV_FILE" exec api python -m scripts.seed_demo_screenings