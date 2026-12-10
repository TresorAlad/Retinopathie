#!/bin/sh
set -eu

echo "==> Migrations SQL"
python -m scripts.migrate_db

if [ "${SEED_DEMO_SCREENINGS:-true}" = "true" ] \
  || [ "${SEED_DEMO_SCREENINGS:-}" = "1" ] \
  || [ "${SEED_DEMO_SCREENINGS:-}" = "yes" ]; then
  echo "==> Données de démo (IA, idempotent)"
  python -m scripts.seed_demo_screenings || echo "WARN: seed démo partiel ou échoué"
fi

exec uvicorn app.main:app --host 0.0.0.0 --port 8000