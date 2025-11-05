# backend/routers/healthcare.py
from fastapi import APIRouter, HTTPException
import uuid
from backend.database.ehr_db import EHRDatabase
from backend.database.json_db import JSONDatabase

router = APIRouter(prefix="/healthcare", tags=["healthcare"])

ehr_db = EHRDatabase()
appointment_db = JSONDatabase("appointments.json")
consultation_db = JSONDatabase("consultations.json")

department_config = {
    "Orthopedic": [
        {"name": "Range of Motion", "type": "text"},
        {"name": "X-Ray Results", "type": "text"},
        {"name": "Joint Pain Scale", "type": "number"}
    ],
    "Neurology": [
        {"name": "Reflexes", "type": "text"},
        {"name": "Cognitive Assessment", "type": "text"},
        {"name": "MRI Findings", "type": "text"}
    ],
    "Skin": [
        {"name": "Lesion Description", "type": "text"},
        {"name": "Allergy Test Results", "type": "text"},
        {"name": "Itch Scale", "type": "number"}
    ],
    "Paediatrician": [
        {"name": "Vaccination History", "type": "text"},
        {"name": "Developmental Milestones", "type": "text"},
        {"name": "Growth Chart Percentile", "type": "number"}
    ],
    "default": [
         {"name": "Weight (kg)", "type": "number"}
    ]
}

@router.get("/department-config/{department}")
async def get_department_configuration(department: str):
    if department in department_config:
        return department_config[department]
    else:
        return department_config["default"]

@router.get("/appointments/{date}")
async def get_appointments(date: str):
    appointments = appointment_db.get_all()
    if not appointments:
        print("No appointments found in database")
        return []
    filtered = [appt for appt in appointments.values() if appt.get("date") == date]
    return filtered

# New endpoint to get all appointments (used to filter on the frontend)
@router.get("/all_appointments")
async def get_all_appointments():
    appointments = appointment_db.get_all()
    if not appointments:
        print("No appointments found in database")
        return []
    return list(appointments.values())

@router.get("/patients/{patient_id}")
async def get_patient_details(patient_id: str):
    patient_data = ehr_db.get(patient_id)
    if not patient_data:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient_data

@router.post("/consultations")
async def save_consultation(consultation: dict):
    consultation_id = consultation.get("consultationId", str(uuid.uuid4()))
    consultation["consultationId"] = consultation_id
    consultation["status"] = consultation.get("status", "pending" if consultation.get("tests") else "completed")
    consultation["doctorName"] = consultation.get("doctorName", "Unknown")
    consultation_db.create(consultation_id, consultation)
    appointments = appointment_db.get_all()
    for appt_id, appt in appointments.items():
        if appt.get("patientId") == consultation["patientId"] and appt.get("date") == consultation["date"]:
            appt["consultationId"] = consultation_id
            appointment_db.update(appt_id, appt)
            break
    return {"success": True, "consultation_id": consultation_id}

@router.put("/consultations/{consultation_id}")
async def update_consultation(consultation_id: str, consultation: dict):
    existing_consultation = consultation_db.get(consultation_id)
    if not existing_consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")
    updated_consultation = {**existing_consultation, **consultation, "consultationId": consultation_id}
    consultation_db.update(consultation_id, updated_consultation)

    # Update appointment status if consultation status changes to 'completed'
    if consultation.get("status") == "completed":
      appointments = appointment_db.get_all()
      for appt_id, appt in appointments.items():
          if appt.get("consultationId") == consultation_id:
              appt["status"] = "completed"
              appointment_db.update(appt_id, appt)
              break

    return {"success": True, "consultation_id": consultation_id}

@router.get("/consultations/{consultation_id}")
async def get_consultation(consultation_id: str):
    consultation = consultation_db.get(consultation_id)
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return consultation

@router.get("/consultations")
async def get_all_consultations():
    consultations = consultation_db.get_all()
    if not consultations:
        return []
    return list(consultations.values())

@router.post("/consultations/{consultation_id}/test-results")
async def save_test_result(consultation_id: str, test_data: dict):
    consultation = consultation_db.get(consultation_id)
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    test_name = test_data.get("test_name")
    results_text = test_data.get("results_text", "No results provided")

    prescribed_tests = [test["test"] for test in consultation.get("tests", [])]
    if test_name not in prescribed_tests:
        raise HTTPException(status_code=400, detail=f"Test '{test_name}' was not prescribed.")

    ai_result, ai_details, ai_insight = simulate_ai_analysis(test_name)

    tests = consultation.get("tests", [])
    for test in tests:
        if test["test"] == test_name:
            test.update({
                "result": ai_result,
                "results_text": results_text,
                "ai_insight": ai_insight
            })
            break
    consultation["tests"] = tests
    consultation_db.update(consultation_id, consultation)
    return {"success": True, "test_name": test_name}

def simulate_ai_analysis(test_name: str) -> tuple:
    test_name = test_name.lower()
    if "x-ray" in test_name:
        return "normal", "No fractures detected", "Monitor symptoms, no immediate action required"
    elif "blood test" in test_name:
        return "normal", "Normal ranges detected", "No further action needed"
    elif "mri" in test_name:
        return "normal", "No abnormalities in soft tissue", "Continue current treatment plan"
    else:
        return "pending", "Awaiting analysis", "Review manually"

@router.get("/ehr/{patient_id}")
async def get_ehr(patient_id: str):
    ehr = ehr_db.get(patient_id)
    if not ehr:
        raise HTTPException(status_code=404, detail="EHR not found")
    return ehr

@router.post("/ai/symptom-analysis")
async def analyze_symptoms(data: dict):
    symptoms = data.get("symptoms", "").lower()
    suggestions = []
    if "pain" in symptoms or "joint" in symptoms or "knee" in symptoms:
        suggestions.append("Possible musculoskeletal issue")
    if "fever" in symptoms or "fatigue" in symptoms:
        suggestions.append("Possible viral infection")
    if "headache" in symptoms:
        suggestions.append("Possible migraine or tension headache")
    return {"suggestions": suggestions if suggestions else ["No specific diagnosis suggested"]}

@router.get("/patient/{patient_id}/treatment-history")
async def get_treatment_history(patient_id: str):
    ehr = ehr_db.get(patient_id)
    if not ehr:
        raise HTTPException(status_code=404, detail="Patient not found")
    consultations = consultation_db.get_all()
    history = []
    for consult in consultations.values():
        if consult.get("patientId") == patient_id and consult.get("status") == "completed":
            history.append({
                "date": consult.get("date"),
                "diagnosis": consult.get("doctorComments") or "Not specified",
                "treatment": ", ".join([f"{med['medication']} ({med['dosage']})" for med in consult.get("prescription", [])]) or "None"
            })
    return history

@router.get("/patient/{patient_id}/treatment-history")
async def get_treatment_history(patient_id: str):
    ehr = ehr_db.get(patient_id)
    if not ehr:
        raise HTTPException(status_code=404, detail="Patient not found")
    consultations = consultation_db.get_all()
    history = []
    for consult in consultations.values():
        if consult.get("patientId") == patient_id and consult.get("status") == "completed":
            history.append({
                "date": consult.get("date"),
                "diagnosis": consult.get("doctorComments") or "Not specified",
                "treatment": ", ".join([f"{med['medication']} ({med['dosage']})" for med in consult.get("prescription", [])]) or "None",
                "tests": consult.get("tests", [])  # Include test results
            })
    return history