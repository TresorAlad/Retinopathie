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

### Données de démo (8 dépistages médecin)

Au démarrage, l’API ingère jusqu’à **8 cas** `DEMO-01` … `DEMO-08` via le **service IA** (idempotent : jamais de doublon). Voir [backend/fixtures/demo/README.md](../backend/fixtures/demo/README.md).

- Persistance : volumes `pgdata` + `image_storage` — un simple `up --build` **ne efface pas** les données.
- **Ne pas** utiliser `docker compose down -v` si vous voulez garder les dépistages.
- Désactiver l’ingestion auto : `SEED_DEMO_SCREENINGS=false` dans `backend/.env`.
- Relancer manuellement : `./scripts/seed-demo-screenings.sh`

Médecin de test : voir [backend/README.md](../backend/README.md) (`create_doctor`).

## Depuis `backend/`

```bash
cd backend
docker compose --env-file .env up -d --build
```

Inclut le même fichier que la racine via `include`.

## Application mobile

L’API est exposée sur le port **8000** ; l’app Flutter ne communique pas via le port 3000 (web médecin).

```bash
docker compose --env-file backend/.env up -d
./scripts/test-mobile-api-reachability.sh
MOBILE_TARGET=emulator ./scripts/mobile-run.sh
```

Guide complet : [MOBILE_CONNECT.md](MOBILE_CONNECT.md).

## Hors scope Docker

- **Build APK/IPA** Flutter (SDK local) — seule la **connexion HTTP** à l’API est documentée ci‑dessus.
- Clé **Rodium** : optionnelle dans `backend/.env` / variables `RODIUMAI_*` pour l’inférence live.