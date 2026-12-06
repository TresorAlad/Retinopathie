"""Clés pédagogiques suggérées pour simulated_constants (démo, pas mesures réelles)."""

SIMULATED_CONSTANT_KEYS = {
    "acuite_visuelle": "Capacité à voir clairement (simulation)",
    "pression_intraoculaire": "Pression à l'intérieur de l'œil (simulation)",
    "epaisseur_retine": "Épaisseur rétinienne (simulation)",
    "epaisseur_macula": "Zone centrale de vision (simulation)",
    "diametre_vaisseaux": "Anomalies vasculaires (simulation)",
    "rapport_cup_disc": "Papille optique / glaucome (simulation)",
}


def normalize_simulated_constants(raw: object) -> dict[str, str]:
    if not isinstance(raw, dict):
        return {}
    out: dict[str, str] = {}
    for key, label in SIMULATED_CONSTANT_KEYS.items():
        if key in raw and raw[key] is not None:
            out[key] = str(raw[key]).strip()
    for key, val in raw.items():
        if key in out or val is None:
            continue
        if isinstance(key, str) and key.strip():
            out[key.strip()] = str(val).strip()
    return out