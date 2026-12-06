# Dashboard médecin (React + Vite)

Interface web pour **ophtalmologues / médecins** : consultation des dépistages envoyés par l’application mobile, validation diagnostique, patients et lecture de la blockchain locale.

L’API est le backend FastAPI (`JWT Bearer`). Voir [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

## Prérequis

- Node.js 20+
- Backend en marche sur le port 8000 (Docker ou local)

## Configuration

```bash
cd frontend
cp .env.example .env
# VITE_API_BASE_URL=http://localhost:8000
npm install
npm run dev
```

Application : http://localhost:3000

Identifiants médecin : créés via `backend/scripts/create_doctor.py` (voir [backend/README.md](../backend/README.md)).

## Fonctionnalités MVP

- Connexion `POST /api/v1/auth/login`
- Liste et détail des dépistages (`/api/v1/screenings`)
- Image rétinienne chiffrée côté serveur (`.../image`)
- Validation `PATCH .../diagnosis`
- Patients (`GET` / `POST /api/v1/patients`)
- Blockchain (`GET /api/v1/blockchain/blocks`, santé `/api/v1/health/blockchain`)

Les **constantes simulées** affichées sont générées par l’agent IA à titre pédagogique ; ce ne sont pas des mesures cliniques instrumentées.

## Build

```bash
npm run build
npm run preview
```

## Proxy de développement

`vite.config.ts` peut proxifier `/api` vers le backend si `VITE_API_BASE_URL` est défini au lancement de Vite.