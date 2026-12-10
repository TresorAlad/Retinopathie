# Architecture — Plateforme rétinopathie

## Vue d’ensemble

```mermaid
flowchart TB
  subgraph clients [Clients]
    Mobile[Mobile Flutter agent_sante]
    Web[Web React medecin]
  end
  API[FastAPI backend port 8000]
  IA[Flask IA Rodium port 8001]
  PG[(PostgreSQL)]
  FS[(storage Fernet)]
  BC[blockchain locale JSON PoW AES]

  Mobile -->|"POST /api/v1/mobile/scan + X-Mobile-Api-Key"| API
  Web -->|"JWT Bearer"| API
  API --> IA
  API --> PG
  API --> FS
  API --> BC
```

## Parcours mobile (agent de santé)

1. Saisie patient + capture fond d’œil ([`mobile/depiste_retino/`](../mobile/depiste_retino/)).
2. Cadrage local ML Kit (on-device), envoi multipart vers le backend.
3. Backend valide identité et image, appelle `POST /predict` sur le service IA.
4. Si **œil non détecté** : réponse `200`, `is_eye: false`, pas de persistance ni bloc blockchain.
5. Si **IA indisponible** : `503`, rien n’est enregistré.
6. Si **œil OK** : image chiffrée (Fernet), ligne `screenings`, patient upsert, bloc `mobile_scan`.

## Parcours médecin (web)

1. Connexion `POST /api/v1/auth/login` → JWT.
2. Liste patients / dépistages, consultation image déchiffrée.
3. Validation `PATCH /api/v1/screenings/{id}/diagnosis` → ancrage `diagnosis_review`.
4. Explorateur `GET /api/v1/blockchain/blocks` (JWT).

Les dépistages créés via mobile apparaissent dans la liste médecin (`created_by` = utilisateur système mobile).

## Où sont les données ?

| Donnée | Stockage | Blockchain |
|--------|----------|------------|
| Image rétinienne | Fichiers Fernet (`storage/`) | Empreinte SHA-256 + métadonnées |
| Identité patient | PostgreSQL | Champs patient dans blocs d’ancrage |
| Résultats IA, message, recommandations | PostgreSQL (`screenings`) | Sous-ensemble dans payload `mobile_scan` / ancrages |
| Chaîne complète | `blockchain_data/blockchain.json` | PoW + AES-GCM par bloc |

Les lectures GET **ne créent pas** de bloc.

## IA : limites importantes

- **Vision** : modèle Rodium (LLM vision), pas d’algorithme réglementé dispositif médical.
- **Constantes simulées** (`simulated_constants`) : valeurs **pédagogiques** générées par l’agent texte ; ce ne sont pas des mesures clinicennes instrumentées (PIO, OCT, etc.).
- **Stades** : mapping ETDRS simplifié 0–4 vers `no_dr` … `proliferative`.

Voir [`ia/README.md`](../ia/README.md) et [`ia/Arch_Gen_.md`](../ia/Arch_Gen_.md).

## Politique IA indisponible

| Contexte | Comportement |
|----------|----------------|
| Mobile, `AI_SERVICE_URL` défini, IA en erreur | `503`, pas de scan enregistré |
| Médecin upload, `AI_SERVICE_URL` défini, IA en erreur | `503`, rollback image |
| Médecin upload, pas d’URL IA | `ai_status: pending`, enregistrement autorisé |
| Mobile, IA pending | `503` (le mobile exige une réponse IA) |

## Migrations base

Sur volume Postgres existant :

```bash
cd backend
docker compose exec api python -m scripts.migrate_db
```

Le script enregistre les fichiers SQL appliqués dans `schema_migrations`.

## Références

- Audit global : [`AUDIT.md`](../AUDIT.md)
- Mobile : [`mobile/AUDIT.md`](../mobile/AUDIT.md)
- API mobile : [`mobile/depiste_retino/docs/API_INTEGRATION.md`](../mobile/depiste_retino/docs/API_INTEGRATION.md)