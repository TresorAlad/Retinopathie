from __future__ import annotations

import json
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.models.screening import Screening

Stage = Literal["no_dr", "mild", "moderate", "severe", "proliferative"]

_STAGE_CONFIDENCE_FALLBACK: dict[str, float] = {
    "no_dr": 0.12,
    "mild": 0.30,
    "moderate": 0.55,
    "severe": 0.78,
    "proliferative": 0.92,
}


def effective_ai_confidence(ai_stage: str | None, stored: float | None) -> float | None:
    if stored is not None and stored > 0:
        return stored
    if ai_stage and ai_stage in _STAGE_CONFIDENCE_FALLBACK:
        return _STAGE_CONFIDENCE_FALLBACK[ai_stage]
    return stored


def parse_ai_recommendations_blob(raw: str | None) -> dict[str, Any]:
    if not raw or not raw.strip():
        return {}
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return {}
    return data if isinstance(data, dict) else {}


class ScreeningResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    patient_id: int
    ai_status: str
    ai_stage: str | None
    ai_confidence: float | None
    image_quality: str | None
    retinal_image_valid: bool | None
    diagnosis: str | None
    diagnosis_status: str
    diagnosis_note: str | None
    blockchain_status: str
    image_sha256: str
    created_at: datetime
    ai_patient_message: str | None = None
    recommendations: list[str] = Field(default_factory=list)
    simulated_constants: dict[str, Any] | None = None
    refer_to_doctor: bool | None = None
    ai_stage_label: str | None = None

    @classmethod
    def from_screening(cls, screening: Screening) -> ScreeningResponse:
        blob = parse_ai_recommendations_blob(screening.ai_recommendations)
        recs = blob.get("recommendations")
        recommendations = (
            [str(r).strip() for r in recs if str(r).strip()]
            if isinstance(recs, list)
            else []
        )
        constants = blob.get("simulated_constants")
        if not isinstance(constants, dict) or not constants:
            constants = None
        else:
            constants = {str(k): str(v) for k, v in constants.items() if v is not None}
        refer = blob.get("refer_to_doctor")
        if refer is not None and not isinstance(refer, bool):
            refer = bool(refer)

        base = cls.model_validate(screening)
        stage_label = blob.get("stage_label")
        if stage_label is not None:
            stage_label = str(stage_label).strip() or None
        return base.model_copy(
            update={
                "ai_confidence": effective_ai_confidence(
                    screening.ai_stage, screening.ai_confidence
                ),
                "ai_patient_message": screening.ai_patient_message,
                "recommendations": recommendations,
                "simulated_constants": constants,
                "refer_to_doctor": refer,
                "ai_stage_label": stage_label,
            }
        )


class DiagnosisUpdate(BaseModel):
    diagnosis: Stage
    note: str | None = Field(default=None, max_length=2000)