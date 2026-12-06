# Audit plateforme — synthèse

Dernière révision : alignement architecture cible (mobile agent, web médecin, API, IA, stockage, blockchain).

## Matrice des écarts

| ID | Zone | Écart | Priorité | Statut après remédiation |
|----|------|-------|----------|--------------------------|
| A1 | Web | Pas de dashboard JWT | P0 | **Corrigé** — [`frontend/`](frontend/) |
| A2 | API médecin | Champs IA non exposés dans `ScreeningResponse` | P1 | **Corrigé** |
| A3 | Mobile vs médecin | IA error : mobile 503, médecin acceptait error | P1 | **Harmonisé** (médecin 503 si IA configurée) |
| A4 | Blockchain | `merge_blockchain_status` + `not_configured` | P2 | **Corrigé** |
| A5 | Blockchain | Decrypt bloc → 500 possible | P2 | **Corrigé** (404) |
| A6 | Mobile | IA avant validation image | P2 | **Corrigé** |
| A7 | IA | Constantes simulées non structurées | P2 | **Schéma pédagogique** dans prompt + validation |
| A8 | Patients | Pas de POST API | P2 | **POST /api/v1/patients** ajouté |
| A9 | Mobile | âge/sexe non persistés | P3 | Documenté — voir [`mobile/AUDIT.md`](mobile/AUDIT.md) |
| A10 | IA prod | Dépendance Rodium / pas de CV clinique | P3 | Hors scope — documenté dans ARCHITECTURE |
| A11 | Blockchain | Chaîne locale, pas réseau public | P3 | Accepté (démo) |

## Composants

| Dossier | Rôle | État |
|---------|------|------|
| [`backend/`](backend/) | API FastAPI | Opérationnel |
| [`ia/`](ia/) | Rodium vision + agent | Opérationnel si clé |
| [`blockchain/`](blockchain/) | Bibliothèque chaîne | Intégré backend |
| [`mobile/`](mobile/) | Flutter terrain | Opérationnel |
| [`frontend/`](frontend/) | React médecin | MVP JWT |

## Tests de régression

```bash
pip install -r backend/requirements-dev.txt
AI_SERVICE_URL= python -m pytest -q
```

Checklist manuelle : [`docs/E2E_CHECKLIST.md`](docs/E2E_CHECKLIST.md).

## Suite possible (hors scope actuel)

- CI GitHub Actions, déploiement production.
- Modèle vision médical validé.
- Réseau blockchain distribué.
- Obfuscation clé API mobile.