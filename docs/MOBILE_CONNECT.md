# Relier l’app mobile à l’API

## 1. Démarrer le backend (Docker)

```bash
cd backend && ./scripts/prepare-env.sh   # une fois
cd ..
docker compose --env-file backend/.env up -d --build
./scripts/test-mobile-api-reachability.sh
```

L’API écoute sur **0.0.0.0:8000** (port publié par Compose).

## 2. Choisir l’URL selon l’appareil

| Cible | `API_BASE_URL` | Commande |
|--------|----------------|----------|
| **Émulateur Android** | `http://10.0.2.2:8000` | `MOBILE_TARGET=emulator ./scripts/mobile-run.sh` |
| **Téléphone sur le même Wi‑Fi** | `http://<IP-LAN-PC>:8000` | `MOBILE_TARGET=lan ./scripts/mobile-run.sh` |
| **Serveur AWS** | `http://16.171.61.145:8000` | `./scripts/build-mobile-apk-server.sh` ou `./scripts/sync-mobile-api-config.sh server` |
| **Internet (ngrok, etc.)** | `https://…` | `MOBILE_API_BASE_URL=https://xxx.ngrok-free.dev ./scripts/sync-mobile-api-config.sh custom` puis `flutter run --dart-define-from-file=dart_defines.json` |

La clé **`API_KEY`** est lue automatiquement depuis **`MOBILE_API_KEY`** dans `backend/.env` (fichier local `dart_defines.json`, non versionné).

## 3. Fichiers générés

- `mobile/depiste_retino/dart_defines.json` — créé par `scripts/sync-mobile-api-config.sh`
- Modèle : `dart_defines.example.json`

## 4. Dépannage

| Symptôme | Cause probable |
|----------|----------------|
| Connexion impossible / timeout | Mauvaise `API_BASE_URL`, PC firewall, Docker arrêté |
| 401 sur scan | `API_KEY` ≠ `MOBILE_API_KEY` serveur |
| 503 | Service IA down ou clé Rodium manquante (`ia` + `RODIUMAI_API_KEY`) |
| HTTP bloqué sur Android | Build **debug** autorise le cleartext (`android/app/src/debug`) |

Vérifier la route mobile :

```bash
./scripts/test-mobile-api-reachability.sh
# Téléphone : MOBILE_API_BASE_URL=http://192.168.x.x:8000 ./scripts/test-mobile-api-reachability.sh
```

## 5. Contrat

`POST /api/v1/mobile/scan` — détails : [mobile/depiste_retino/docs/API_INTEGRATION.md](../mobile/depiste_retino/docs/API_INTEGRATION.md).