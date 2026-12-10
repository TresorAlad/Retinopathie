# Déploiement serveur (AWS / Ubuntu)

## Prérequis

- Ubuntu 22.04+ avec accès SSH (`retinelogie.pem`)
- Ports **8000** (API) et **8001** (IA) ouverts dans le **security group** AWS
- Fichiers locaux `backend/.env` et `ia/.env` (non versionnés)

## Déploiement automatique

Sur votre machine de dev :

```bash
export DEPLOY_HOST=ubuntu@16.171.61.145
export DEPLOY_KEY=/chemin/vers/retinelogie.pem
./scripts/deploy-server.sh
```

Le script :

1. Exporte Postgres + images chiffrées + blockchain depuis Docker local
2. Synchronise le dépôt et les secrets sur le serveur
3. Lance **PostgreSQL 16** (conteneur `db`), **API**, **IA** (réseau hôte pour Rodium)
4. Restaure la base et les volumes (`SEED_DEMO_SCREENINGS=false` pour ne pas dupliquer les démos)

## Synchroniser uniquement l’IA (clé Rodium)

Quand l’API répond mais les scans renvoient **503** (IA indisponible), copiez `ia/.env` et redémarrez `ia` + `api` :

```bash
export DEPLOY_HOST=ubuntu@16.171.61.145
export DEPLOY_KEY=/chemin/vers/retinelogie.pem
./scripts/sync-ia-to-server.sh
```

Le script vérifie `http://127.0.0.1:8001/health` sur le serveur (`rodium_configured: true` attendu).

## Logs en direct (serveur)

Blockchain et API tournent dans le **même conteneur** `api` ; deux commandes filtrées :

| Cible | Sur le serveur (`~/Retinopathie`) | Depuis votre Mac |
|--------|-----------------------------------|------------------|
| **Blockchain** | `./scripts/server-logs-blockchain.sh` | `DEPLOY_HOST=ubuntu@16.171.61.145 DEPLOY_KEY=./retinelogie.pem ./scripts/server-logs-blockchain.sh` |
| **API** | `./scripts/server-logs-api.sh` | `DEPLOY_HOST=ubuntu@16.171.61.145 DEPLOY_KEY=./retinelogie.pem ./scripts/server-logs-api.sh` |

Brut (sans filtre) : `sudo docker compose --env-file backend/.env logs -f api`  
Service IA seul : `sudo docker compose --env-file backend/.env logs -f ia`

## Vérification (sur le serveur)

```bash
curl -s http://127.0.0.1:8000/api/v1/health
curl -s http://127.0.0.1:8001/health
sudo docker compose --env-file backend/.env ps
```

Depuis Internet (optionnel, port **8001** ouvert dans le security group) :

```bash
curl -s http://16.171.61.145:8001/health
```

## Accès public

- API : `http://16.171.61.145:8000/docs`
- IA : `http://16.171.61.145:8001/health`

Si timeout depuis l’extérieur : ouvrir les ports dans AWS EC2 → Security groups → Inbound rules.

## Re-migrer les données locales

```bash
./scripts/export-local-data.sh
# puis relancer deploy-server.sh ou sur le serveur :
cat .deploy-export/diabetic_retinopathy.sql | sudo docker compose --env-file backend/.env exec -T db psql -U postgres -d diabetic_retinopathy
```