from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import require_doctor
from app.database.connection import get_db
from app.models.patient import Patient
from app.models.user import User
from app.schemas.patient import PatientCreate, PatientResponse
from app.services.blockchain_service import (
    BlockchainRegistrationError,
    register_patient_record,
)

router = APIRouter(prefix="/api/v1/patients", tags=["Patients"])


@router.post("", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
def create_patient(
    payload: PatientCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_doctor),
):
    code = payload.patient_code.strip()
    if db.query(Patient).filter(Patient.patient_code == code).first():
        raise HTTPException(status_code=409, detail="Ce code patient existe déjà.")
    birth = payload.birth_date.isoformat() if payload.birth_date else None
    patient = Patient(
        patient_code=code,
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        birth_date=payload.birth_date,
    )
    db.add(patient)
    db.flush()
    try:
        register_patient_record(
            patient.id,
            patient.patient_code,
            patient.first_name,
            patient.last_name,
            birth,
        )
    except BlockchainRegistrationError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    db.commit()
    db.refresh(patient)
    return patient

@router.get("", response_model=list[PatientResponse])
def list_patients(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    _: User = Depends(require_doctor),
):
    return db.query(Patient).order_by(Patient.id.desc()).offset(skip).limit(limit).all()

@router.get("/{patient_id}", response_model=PatientResponse)
def get_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_doctor),
):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient introuvable.")
    return patient
