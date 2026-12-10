# Données de démonstration (dépistages médecin)

Huit cas fictifs (`DEMO-01` … `DEMO-08`) ingérés via le même flux que le mobile (`POST /api/v1/mobile/scan` + service IA).

Images fond d’œil redimensionnées (~640 px), domaine public (Wikimedia Commons / NIH).

## Persistance

- Les dépistages sont stockés dans le volume Docker **Postgres** (`pgdata`) et les fichiers chiffrés dans **image_storage**.
- Un `docker compose up --build` **ne supprime pas** ces données.
- **À éviter** : `docker compose down -v` (efface les volumes).

## Ingestion

Automatique si `SEED_DEMO_SCREENINGS=true` au démarrage de l’API (défaut dans `docker-compose.yml`).

Manuel :

```bash
docker compose exec api python -m scripts.seed_demo_screenings
```

Le script est **idempotent** : chaque `patient_code` DEMO-* n’est ingéré qu’une fois.