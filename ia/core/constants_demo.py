"""Clés pédagogiques suggérées pour simulated_constants (démo, pas mesures réelles)."""

SIMULATED_CONSTANT_KEYS = {
    "acuite_visuelle": "Capacité à voir clairement (simulation)",
    "pression_intraoculaire": "Pression à l'intérieur de l'œil (simulation)",
    "epaisseur_retine": "Épaisseur rétinienne (simulation)",
    "epaisseur_macula": "Zone centrale de vision (simulation)",
    "diametre_vaisseaux": "Anomalies vasculaires (simulation)",
    "rapport_cup_disc": "Papille optique / glaucome (simulation)",
}


_KEY_ALIASES = {
    "pression_intra_oculaire": "pression_intraoculaire",
    "pio": "pression_intraoculaire",
    "acuite": "acuite_visuelle",
}


def normalize_simulated_constants(raw: object) -> dict[str, str]:
    if not isinstance(raw, dict):
        return {}
    normalized_raw: dict[str, object] = {}
    for key, val in raw.items():
        if not isinstance(key, str) or val is None:
            continue
        canonical = _KEY_ALIASES.get(key.strip(), key.strip())
        normalized_raw[canonical] = val
    out: dict[str, str] = {}
    for key in SIMULATED_CONSTANT_KEYS:
        if key in normalized_raw and normalized_raw[key] is not None:
            out[key] = str(normalized_raw[key]).strip()
    for key, val in normalized_raw.items():
        if key in out or val is None:
            continue
        if key.strip():
            out[key.strip()] = str(val).strip()
    return out


def simulated_constants_for_stage(stage: int, risk_score: float) -> dict[str, str]:
    """Valeurs pédagogiques simulées quand l'agent IA n'en renvoie pas."""
    s = max(0, min(4, stage))
    acuity = ["20/20", "20/25", "20/40", "20/60", "20/100"][s]
    pio = ["14 mmHg", "15 mmHg", "16 mmHg", "17 mmHg", "18 mmHg"][s]
    return {
        "acuite_visuelle": acuity,
        "pression_intraoculaire": pio,
        "epaisseur_retine": f"{240 + s * 12} µm (simulation)",
        "diametre_vaisseaux": f"Calibre {('normal' if s < 2 else 'élargi')} (simulation)",
        "rapport_cup_disc": f"{0.28 + s * 0.04:.2f} (simulation)",
        "indice_risque_ia": f"{max(risk_score, 0.05):.0%}",
    }