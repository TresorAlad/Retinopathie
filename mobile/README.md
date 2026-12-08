# Application mobile Flutter

Le client de dépistage **Dépiste Retino** vit dans [`depiste_retino/`](depiste_retino/). Il appelle le backend de ce monorepo via `POST /api/v1/mobile/scan`.

## Prérequis

- Flutter SDK (voir `depiste_retino/pubspec.yaml`)
- Android : `minSdk 23`, appareil ou émulateur avec caméra pour le cadrage ML Kit
- Backend et service IA démarrés (`backend/docker compose up`)

## Lier l’app à l’API (recommandé)

1. Backend Docker : `docker compose --env-file backend/.env up -d` (racine du monorepo).
2. Générer la config et lancer Flutter :

```bash
# Depuis la racine Retinopathie
chmod +x scripts/mobile-run.sh scripts/sync-mobile-api-config.sh
./scripts/mobile-run.sh
```

- Émulateur Android (défaut) : `http://10.0.2.2:8000`
- Téléphone sur le même réseau : `MOBILE_TARGET=lan ./scripts/mobile-run.sh`
- Ngrok / HTTPS : voir [docs/MOBILE_CONNECT.md](../docs/MOBILE_CONNECT.md)

La clé `API_KEY` est synchronisée avec `MOBILE_API_KEY` dans `backend/.env`.

## Lancement manuel

```bash
./scripts/sync-mobile-api-config.sh emulator   # ou lan | custom
cd depiste_retino && flutter run --dart-define-from-file=dart_defines.json
```

## Documentation

| Fichier | Contenu |
|---------|---------|
| [depiste_retino/README.md](depiste_retino/README.md) | Structure du projet Flutter |
| [depiste_retino/docs/API_INTEGRATION.md](depiste_retino/docs/API_INTEGRATION.md) | Contrat multipart + réponse JSON |
| [depiste_retino/docs/TESTS_MANUELS.md](depiste_retino/docs/TESTS_MANUELS.md) | Scénarios de test manuel |
| [AUDIT.md](AUDIT.md) | Écarts connus entre l’app et le backend |

## Import depuis `appliMobile`

Le dossier a été importé depuis la branche `origin/appliMobile` (sous-arbre `depiste_retino/` uniquement, sans la maquette React à la racine de cette branche).
