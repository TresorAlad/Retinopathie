# Retinopathie

Monorepo de dépistage de la rétinopathie diabétique : **backend**, **IA** et **blockchain**.

Le **mobile (Flutter)** est sous [`mobile/`](mobile/README.md) (agent de santé). Le **dashboard médecin** React/JWT est sous [`frontend/`](frontend/README.md). Voir [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) et [`AUDIT.md`](AUDIT.md).

## Modules

| Dossier | Rôle |
|---------|------|
| [backend/](backend/README.md) | API FastAPI : auth médecin, patients, dépistages, **parcours mobile** (`POST /api/v1/mobile/scan`), explorateur blockchain JWT |
| [ia/](ia/README.md) | Flask `POST /predict` via **Rodium AI** (vision + agent) |
| [blockchain/](blockchain/README.md) | Chaîne locale chiffrée, types de blocs dont `mobile_scan` |
| [mobile/](mobile/README.md) | Application Flutter **Dépiste Retino** (scan + ML Kit on-device) |
| [frontend/](frontend/README.md) | Dashboard médecin React/Vite (JWT, dépistages, blockchain) |

## Flux mobile (côté serveur)

1. Client envoie identité patient + image avec `X-Mobile-Api-Key`.
2. L'IA rejette ou classifie ; l'agent enrichit constantes simulées et recommandations.
3. Si œil valide : création du dépistage + **un** bloc `mobile_scan`.
4. Réponse JSON : `refer_to_doctor`, `patient_message`, `blockchain_block_index`, etc.

## Démarrer (Docker)

```bash
cd backend && ./scripts/prepare-env.sh   # une fois
cd ..
./scripts/docker-build-all.sh            # build api + ia + web + vérif pytest/frontend
docker compose --env-file backend/.env up -d
```

- API : http://localhost:8000/docs
- IA : http://localhost:8001/health
- Web médecin : http://localhost:3000
- **Données démo** : 8 dépistages `DEMO-*` ingérés par l’IA au démarrage de l’API (persistants dans les volumes Docker — voir [backend/fixtures/demo/README.md](backend/fixtures/demo/README.md)).

Détails : [docs/DOCKER.md](docs/DOCKER.md).

## Tests

À la racine :

```bash
pip install -r backend/requirements-dev.txt
python -m pytest -q
```

## Intégration futures équipes

- **Mobile** : app dans [mobile/depiste_retino](mobile/depiste_retino) ; API `POST /api/v1/mobile/scan`, voir [mobile/depiste_retino/docs/API_INTEGRATION.md](mobile/depiste_retino/docs/API_INTEGRATION.md).
- **Web médecin** : [frontend/](frontend) ; API JWT `GET/POST/PATCH` screenings, `POST /api/v1/patients`, `GET /api/v1/blockchain/blocks`.

Architecture détaillée IA : [ia/Arch_Gen_.md](ia/Arch_Gen_.md).
