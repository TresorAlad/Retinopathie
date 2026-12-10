"""Prompts pour l'agent de recommandation (démo, pas un dispositif médical)."""

from .constants_demo import SIMULATED_CONSTANT_KEYS

_KEYS_HINT = ", ".join(SIMULATED_CONSTANT_KEYS.keys())

SYSTEM_PROMPT = """Tu es un assistant pédagogique pour le dépistage de la rétinopathie diabétique.
Tu ne poses pas de diagnostic clinique définitif. Tu fournis une simulation de constantes
d'observation (valeurs fictives pour démonstration technique, pas des mesures clinicennes réelles)
et des recommandations générales.
Réponds UNIQUEMENT en JSON valide, sans markdown."""


def build_user_prompt(stage: int, stage_label: str, risk_score: float) -> str:
    return (
        f"Stade estimé par le classifieur: {stage} ({stage_label}), "
        f"score de risque: {risk_score:.4f}. "
        "Génère un JSON avec les clés: "
        f"simulated_constants (objet optionnel ; privilégier ces clés snake_case en français : {_KEYS_HINT} ; "
        "chaque valeur est une courte chaîne décrivant une simulation pédagogique), "
        "recommendations (liste de 2 à 4 chaînes courtes en français), "
        "refer_to_doctor (booléen, true si stade >= 2), "
        "patient_message (une phrase simple en français pour le patient)."
    )