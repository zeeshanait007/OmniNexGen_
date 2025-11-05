from pydantic import BaseModel
from backend.models.ehr import (  # Import all necessary models
    Demographics, 
    ClinicalNote, 
    VitalSign, 
    LabResult, 
    Medication, 
    Diagnosis, 
    Allergy, 
    Metadata, 
    EHR  # Explicitly import EHR
)


class EHRCreate(BaseModel):
    patient: dict
    clinical_notes: list
    vital_signs: list
    laboratory_results: list
    medications: list
    diagnoses: list
    allergies: list
    procedures: list
    metadata: dict

class EHRResponse(EHR):
    pass