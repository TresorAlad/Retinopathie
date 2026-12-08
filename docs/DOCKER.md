# Docker — monorepo

## Prérequis

- Docker Engine + Compose v2.20+ (`include` dans les fichiers compose)
- Secrets : `cd backend && ./scripts/prepare-env.sh` → `backend/.env`

## Tout builder

```bash
chmod +x scripts/docker-build-all.sh
./scripts/docker-build-all.sh
```

Construit les images **api**, **ia**, **web**, puis l’image **verify** (profil `ci`) qui lance pendant le build :

- `pytest` (`backend/tests`, `blockchain/tests`, `AI_SERVICE_URL` vide)
- `npm run build` pour le dashboard médecin

## Démarrer la plateforme

```bash
docker compose --env-file backend/.env up -d --build
```

| Service | URL |
|---------|-----|
| API FastAPI | http://localhost:8000/docs |
| Service IA | http://localhost:8001/health |
| Web médecin | http://localhost:3000 (nginx proxy `/api` → `api`) |

Migration base (volume Postgres existant) :

```bash
docker compose --env-file backend/.env exec api python -m scripts.migrate_db
```

Médecin de test : voir [backend/README.md](../backend/README.md) (`create_doctor`).

## Depuis `backend/`

```bash
cd backend
docker compose --env-file .env up -d --build
```

Inclut le même fichier que la racine via `include`.

## Hors scope Docker

- **Mobile Flutter** : build APK/IPA avec le SDK local (`mobile/depiste_retino`).
- Clé **Rodium** : optionnelle dans `backend/.env` / variables `RODIUMAI_*` pour l’inférence live.