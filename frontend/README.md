# Interface web (React + Vite)

Prototype exporté depuis la branche GitHub **`origin/appliMobile`** (racine du dépôt, hors dossier Flutter `depiste_retino/`).

C’est une maquette **AI Studio** (Gemini) : formulaire patient, caméra navigateur et zone résultats. Ce n’est pas encore le dashboard médecin JWT décrit dans [backend/README.md](../backend/README.md) ; la liaison `POST /api/v1/mobile/scan` du backend peut servir de référence pour brancher l’UI.

## Prérequis

- Node.js 20+

## Démarrage

```bash
cd frontend
cp .env.example .env.local
# Renseigner GEMINI_API_KEY si vous utilisez les appels Gemini côté maquette.
npm install
npm run dev
```

Application par défaut : http://localhost:3000

## Build

```bash
npm run build
npm run preview
```

## Historique Git

Import monorepo : même source que l’app mobile sur `appliMobile`, séparée en `mobile/depiste_retino/` (Flutter) et `frontend/` (React).