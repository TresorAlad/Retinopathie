"""
Ingère jusqu'à 8 dépistages de démo (manifest fixtures/demo) via le service IA.
Idempotent : ne recrée pas un dépistage si le patient_code DEMO-* a déjà un screening.
"""

from __future__ import annotations

import hashlib
import json
import os
import sys
import time
import uuid
from datetime import date
from pathlib import Path

import httpx
from sqlalchemy.orm import Session

FIXTURES_ROOT = Path(__file__).resolve().parents[1] / "fixtures" / "demo"
MANIFEST_PATH = FIXTURES_ROOT / "manifest.json"


def _env_truthy(name: str, default: bool = True) -> bool:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    return raw.strip().lower() in ("1", "true", "yes", "on")


def _wait_for_ia(base: str, timeout_sec: float = 120.0) -> bool:
    deadline = time.monotonic() + timeout_sec
    url = f"{base.rstrip('/')}/health"
    while time.monotonic() < deadline:
        try:
            with httpx.Client(timeout=5.0) as client:
                resp = client.get(url)
                if resp.status_code == 200:
                    data = resp.json()
                    if data.get("rodium_configured"):
                        return True
        except httpx.HTTPError:
            pass
        time.sleep(2.0)
    return False


def _demo_already_seeded(db: Session, patient_code: str) -> bool:
    from app.models.patient import Patient
    from app.models.screening import Screening

    patient = (
        db.query(Patient).filter(Patient.patient_code == patient_code).first()
    )
    if patient is None:
        return False
    exists = (
        db.query(Screening.id)
        .filter(Screening.patient_id == patient.id)
        .limit(1)
        .first()
    )
    return exists is not None


def _ingest_one(db: Session, case: dict, image_bytes: bytes) -> int | None:
    from app.routes.mobile import _upsert_patient, _validate_image
    from app.models.screening import Screening
    from app.services.ai_service import ai_recommendations_json, analyze_retinal_image
    from app.services.blockchain_service import (
        BlockchainRegistrationError,
        register_mobile_scan,
    )
    from app.services.encryption_service import delete_encrypted_image, store_encrypted_image
    from app.services.system_user import ensure_mobile_system_user

    patient_code = case["patient_code"]
    first_name = case["first_name"]
    last_name = case["last_name"]
    birth = date.fromisoformat(case["birth_date"])

    image_format = _validate_image(image_bytes)
    ai: dict | None = None
    for attempt in range(1, 4):
        ai = analyze_retinal_image(image_bytes)
        if ai.get("status") not in ("error", "pending"):
            break
        if attempt < 3:
            wait = 5 * attempt
            print(f"  Nouvelle tentative IA dans {wait}s…")
            time.sleep(wait)

    assert ai is not None

    if ai.get("status") == "rejected" or ai.get("retinal_image_valid") is False:
        print(
            f"  IA a rejeté l'image pour {patient_code} "
            f"({ai.get('patient_message', 'non œil')})",
            file=sys.stderr,
        )
        return None

    if ai.get("status") in ("error", "pending"):
        print(
            f"  IA indisponible pour {patient_code} (status={ai.get('status')})",
            file=sys.stderr,
        )
        return None

    request_id = uuid.uuid4().hex
    system_user = ensure_mobile_system_user(db)
    digest = hashlib.sha256(image_bytes).hexdigest()
    filename = uuid.uuid4().hex
    store_encrypted_image(filename, image_bytes)

    patient = _upsert_patient(db, patient_code, first_name, last_name, birth)
    screening = Screening(
        patient_id=patient.id,
        created_by_id=system_user.id,
        image_filename=filename,
        image_format=image_format,
        image_sha256=digest,
        ai_status=ai["status"],
        ai_stage=ai.get("stage"),
        ai_confidence=ai.get("confidence"),
        image_quality=ai.get("image_quality"),
        retinal_image_valid=ai.get("retinal_image_valid"),
        ai_recommendations=ai_recommendations_json(ai),
        ai_patient_message=ai.get("patient_message"),
        diagnosis_status="pending_review",
        blockchain_status="not_configured",
    )
    db.add(screening)
    db.flush()

    birth_iso = patient.birth_date.isoformat() if patient.birth_date else None
    ai_payload = {
        "is_eye": True,
        "stage": ai.get("ia_raw_stage"),
        "stage_api": ai.get("stage"),
        "stage_label": ai.get("stage_label"),
        "risk_score": ai.get("confidence"),
        "refer_to_doctor": ai.get("refer_to_doctor"),
        "simulated_constants": ai.get("simulated_constants"),
        "recommendations": ai.get("recommendations"),
        "patient_message": ai.get("patient_message"),
        "agent_model": ai.get("agent_model"),
    }

    try:
        status_chain = register_mobile_scan(
            request_id=request_id,
            screening_id=screening.id,
            image_sha256=digest,
            patient_id=patient.id,
            patient_code=patient.patient_code,
            first_name=patient.first_name,
            last_name=patient.last_name,
            birth_date=birth_iso,
            ai_payload=ai_payload,
        )
        screening.blockchain_status = status_chain
    except BlockchainRegistrationError as exc:
        db.rollback()
        delete_encrypted_image(filename)
        print(f"  Blockchain: {exc}", file=sys.stderr)
        return None

    db.commit()
    return screening.id


def run_seed(*, force_wait_ia: bool = True) -> int:
    current = float(os.getenv("AI_SERVICE_TIMEOUT_SEC", "60"))
    os.environ["AI_SERVICE_TIMEOUT_SEC"] = str(max(current, 180.0))
    if not _env_truthy("SEED_DEMO_SCREENINGS", default=True):
        print("SEED_DEMO_SCREENINGS désactivé, rien à faire.")
        return 0

    if not MANIFEST_PATH.is_file():
        print(f"Manifest introuvable : {MANIFEST_PATH}", file=sys.stderr)
        return 1

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    cases: list[dict] = manifest.get("cases") or []
    if not cases:
        print("Manifest sans cas.", file=sys.stderr)
        return 1
    if len(cases) > 8:
        cases = cases[:8]

    ia_url = os.getenv("AI_SERVICE_URL", "").strip()
    if ia_url and force_wait_ia:
        print(f"Attente du service IA ({ia_url})…")
        if not _wait_for_ia(ia_url):
            print(
                "Service IA non prêt (RODIUMAI_API_KEY ?). "
                "Réessayez plus tard ou lancez sans SEED.",
                file=sys.stderr,
            )
            return 1

    from app.database.connection import Base, SessionLocal, engine

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    created = 0
    skipped = 0
    failed = 0
    try:
        for case in cases:
            code = case["patient_code"]
            if _demo_already_seeded(db, code):
                print(f"• {code} : déjà en base, ignoré.")
                skipped += 1
                continue

            image_name = case["image"]
            image_path = FIXTURES_ROOT / "images" / image_name
            if not image_path.is_file():
                print(f"  Image manquante : {image_path}", file=sys.stderr)
                failed += 1
                continue

            content = image_path.read_bytes()
            print(f"• {code} : ingestion IA ({image_name})…", flush=True)
            screening_id = _ingest_one(db, case, content)
            if screening_id is None:
                failed += 1
            else:
                print(f"  OK screening_id={screening_id}", flush=True)
                created += 1
                time.sleep(3)
    finally:
        db.close()

    print(
        f"Seed démo terminé : {created} créé(s), {skipped} ignoré(s), {failed} échec(s)."
    )
    return 0 if failed == 0 else 1


def main() -> int:
    return run_seed()


if __name__ == "__main__":
    raise SystemExit(main())