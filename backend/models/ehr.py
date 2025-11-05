from typing import Dict, List, Optional
from pydantic import BaseModel

class Demographics(BaseModel):
    age: int
    gender: str
    ethnicity: str
    admission_date: str
    discharge_date: Optional[str]
    encounter_type: str

class Patient(BaseModel):
    id: str
    demographics: Demographics

class ClinicalNoteContent(BaseModel):
    chief_complaint: str
    history_of_present_illness: str
    past_medical_history: str
    social_history: str
    physical_exam: str
    assessment_plan: str

class ClinicalNote(BaseModel):
    timestamp: str
    provider: str
    type: str
    content: ClinicalNoteContent

class VitalSign(BaseModel):
    timestamp: str
    blood_pressure: str
    heart_rate: int
    respiratory_rate: int
    temperature: float
    oxygen_saturation: str

class LabResult(BaseModel):
    test_name: str
    timestamp: str
    results: Dict[str, str]

class Medication(BaseModel):
    name: str
    dose: str
    route: str
    frequency: str
    status: str
    start_date: str

class Diagnosis(BaseModel):
    code: str
    system: str
    description: str
    status: str

class Allergy(BaseModel):
    allergen: str
    reaction: str

class Metadata(BaseModel):
    last_updated: str
    facility: str

class EHR(BaseModel):
    patient: Patient
    clinical_notes: List[ClinicalNote]
    vital_signs: List[VitalSign]
    laboratory_results: List[LabResult]
    medications: List[Medication]
    diagnoses: List[Diagnosis]
    allergies: List[Allergy]
    procedures: List[dict]
    metadata: Metadata