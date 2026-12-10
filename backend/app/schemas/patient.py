from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class PatientCreate(BaseModel):
    patient_code: str = Field(..., min_length=1, max_length=50)
    first_name: str = Field(..., min_length=1, max_length=60)
    last_name: str = Field(..., min_length=1, max_length=60)
    birth_date: date | None = None


class PatientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_code: str
    first_name: str
    last_name: str
    birth_date: date | None
    created_at: datetime
