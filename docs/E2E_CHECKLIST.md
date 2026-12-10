# Checklist bout en bout

À exécuter après modification backend / frontend / mobile.

## Prérequis

- Docker et volumes Postgres si besoin de persistance.
- `backend/.env` avec `MOBILE_API_KEY`, Fernet, blockchain (voir `backend/scripts/prepare-env.sh`).
- Médecin : `python -m scripts.create_doctor` dans `backend/`.

## 1. Backend et migrations

```bash
cd backend
docker compose up -d
docker compose exec api python -m scripts.migrate_db
```

## 2. Tests automatisés

```bash
cd ..
AI_SERVICE_URL= python -m pytest -q
```

Attendu : tous les tests verts (scénarios IA via `AI_TEST_SCENARIO`).

## 3. Chaîne mobile → API → IA → DB → blockchain

```bash
curl -s -o /dev/null -w "%{http_code}" \
  -H "X-Mobile-Api-Key: $MOBILE_API_KEY" \
  -F patient_code=M-E2E -F first_name=Test -F last_name=E2E \
  -F image=@retina.png \
  http://localhost:8000/api/v1/mobile/scan
```

- Réponse `200` avec `is_eye: true` et `screening_id` si IA OK.
- `GET /api/v1/screenings` (JWT) : dépistage visible.

## 4. Validation médecin

- `PATCH /api/v1/screenings/{id}/diagnosis` → `diagnosis_status: reviewed`, `blockchain_status` contient `review:`.

## 5. Frontend médecin

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Connexion → liste → détail (image) → validation → page blockchain.

## 6. Service IA (optionnel live)

```bash
cd ia && python app.py
```

Définir `AI_SERVICE_URL=http://localhost:8001` côté backend pour inférence Rodium réelle.