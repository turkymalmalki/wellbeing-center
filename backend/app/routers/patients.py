"""
Patients Router — ملفات المراجعين
- CRUD with role-based access
- SOAP notes
- Sharing consents
- File transfers
- Audit logging
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.utils.auth import get_current_user, require_role

router = APIRouter()

# In-memory store
PATIENTS = []
NOTES = []
CONSENTS = []
TRANSFERS = []
AUDIT_LOG = []
patient_counter = 0

class PatientCreate(BaseModel):
    full_name: str
    phone: str
    email: Optional[str] = None
    date_of_birth: str
    gender: str
    marital_status: str
    nationality: str = "سعودي"
    preferred_language: str = "عربي"
    therapist_id: int
    emergency_name: str
    emergency_phone: str
    emergency_relation: Optional[str] = None
    previous_therapy: bool = False
    current_medications: Optional[str] = "لا"
    referral_source: Optional[str] = None
    children_count: int = 0

class SOAPNote(BaseModel):
    booking_id: Optional[str] = None
    note_type: str  # initial_assessment, follow_up, crisis, closure
    subjective: str
    objective: str
    assessment: str
    plan: str
    risk_update: Optional[str] = None

class ConsentCreate(BaseModel):
    consent_type: str
    entity: str
    data_shared: str
    purpose: str
    sign_method: str = "sms"

class TransferRequest(BaseModel):
    to_therapist_id: int
    reason: str
    notes_shared: bool = False

def log_audit(user, action, target_type, target_id, details=None):
    AUDIT_LOG.append({
        "id": len(AUDIT_LOG) + 1,
        "user_id": user.get("sub"),
        "user_role": user.get("role"),
        "action": action,
        "target_type": target_type,
        "target_id": target_id,
        "details": details,
        "created_at": datetime.utcnow().isoformat(),
    })

@router.post("/")
async def create_patient(patient: PatientCreate, user=Depends(require_role("admin", "reception"))):
    global patient_counter
    patient_counter += 1
    pid = f"P-{patient_counter:04d}"

    p = {
        "id": pid,
        **patient.dict(),
        "first_visit": datetime.utcnow().strftime("%Y-%m-%d"),
        "sessions_count": 0,
        "status": "active",
        "risk_level": "low",
        "consent_signed": False,
        "created_at": datetime.utcnow().isoformat(),
    }
    PATIENTS.append(p)
    log_audit(user, "فتح ملف جديد", "patient", pid)
    return {"message": "تم فتح الملف بنجاح", "patient_id": pid}

@router.get("/")
async def list_patients(user=Depends(get_current_user)):
    if user["role"] == "therapist":
        # Only own patients
        return [p for p in PATIENTS if True]  # Filter by therapist_id in production
    if user["role"] == "reception":
        # Basic info only
        return [{"id": p["id"], "full_name": p["full_name"], "phone": p["phone"], "status": p["status"]} for p in PATIENTS]
    return PATIENTS

@router.get("/{patient_id}")
async def get_patient(patient_id: str, user=Depends(get_current_user)):
    patient = next((p for p in PATIENTS if p["id"] == patient_id), None)
    if not patient:
        raise HTTPException(status_code=404, detail="الملف غير موجود")
    log_audit(user, "فتح ملف", "patient", patient_id)
    return patient

# --- SOAP Notes ---
@router.post("/{patient_id}/notes")
async def add_note(patient_id: str, note: SOAPNote, user=Depends(require_role("admin", "therapist"))):
    # Validate minimum 20 words
    total_words = len(f"{note.subjective} {note.objective} {note.assessment} {note.plan}".split())
    if total_words < 20:
        raise HTTPException(status_code=400, detail=f"الحد الأدنى 20 كلمة — الحالي: {total_words}")

    n = {
        "id": f"N-{len(NOTES)+1:04d}",
        "patient_id": patient_id,
        "therapist_id": user["sub"],
        **note.dict(),
        "word_count": total_words,
        "created_at": datetime.utcnow().isoformat(),
    }
    NOTES.append(n)
    log_audit(user, "كتابة ملاحظة", "patient", patient_id, {"note_type": note.note_type})

    # Update risk level if provided
    if note.risk_update:
        patient = next((p for p in PATIENTS if p["id"] == patient_id), None)
        if patient:
            patient["risk_level"] = note.risk_update

    return {"message": "تم حفظ الملاحظة", "note_id": n["id"]}

@router.get("/{patient_id}/notes")
async def get_notes(patient_id: str, user=Depends(require_role("admin", "therapist"))):
    return [n for n in NOTES if n["patient_id"] == patient_id]

# --- Sharing Consents ---
@router.post("/{patient_id}/consents")
async def add_consent(patient_id: str, consent: ConsentCreate, user=Depends(get_current_user)):
    c = {
        "id": f"C-{len(CONSENTS)+1:04d}",
        "patient_id": patient_id,
        **consent.dict(),
        "status": "signed",
        "signed_at": datetime.utcnow().isoformat(),
    }
    CONSENTS.append(c)
    log_audit(user, "توقيع موافقة مشاركة", "patient", patient_id, {"entity": consent.entity})
    return {"message": "تم توقيع الموافقة", "consent_id": c["id"]}

@router.get("/{patient_id}/consents")
async def get_consents(patient_id: str, user=Depends(get_current_user)):
    return [c for c in CONSENTS if c["patient_id"] == patient_id]

# --- File Transfers ---
@router.post("/{patient_id}/transfer", dependencies=[Depends(require_role("admin"))])
async def transfer_file(patient_id: str, req: TransferRequest, user=Depends(get_current_user)):
    patient = next((p for p in PATIENTS if p["id"] == patient_id), None)
    if not patient:
        raise HTTPException(status_code=404, detail="الملف غير موجود")

    transfer = {
        "id": len(TRANSFERS) + 1,
        "patient_id": patient_id,
        "from_therapist_id": patient.get("therapist_id"),
        "to_therapist_id": req.to_therapist_id,
        "reason": req.reason,
        "notes_shared": req.notes_shared,
        "approved_by": user["sub"],
        "transferred_at": datetime.utcnow().isoformat(),
    }
    TRANSFERS.append(transfer)
    patient["therapist_id"] = req.to_therapist_id
    log_audit(user, "نقل ملف", "patient", patient_id, {"to": req.to_therapist_id})
    return {"message": "تم نقل الملف بنجاح"}

# --- Audit Log ---
@router.get("/audit/log", dependencies=[Depends(require_role("admin"))])
async def get_audit_log():
    return AUDIT_LOG
