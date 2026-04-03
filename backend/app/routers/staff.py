"""
Staff Router — شؤون الموظفين
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.utils.auth import get_current_user, require_role

router = APIRouter()

# In-memory staff data (replace with DB)
STAFF_DATA = [
    {"id": 1, "name": "تركي المالكي", "degree": "masters", "speciality": "الهوية، الصدمات، الوجودي", "commission": 50, "days": [0,2,4], "room": "being", "status": "active", "types": ["individual","couples"]},
    {"id": 2, "name": "نور الخضير", "degree": "masters", "speciality": "القلق، الهلع، الشخصية الحدية", "commission": 60, "days": [0,1,3,4], "room": "being", "status": "active", "types": ["individual"]},
    {"id": 3, "name": "عبدالحكيم اليوسف", "degree": "masters", "speciality": "إكلينيكي عام + زوجي", "commission": 50, "days": [0,2,3], "room": "holistic", "status": "active", "types": ["individual","couples"]},
    {"id": 4, "name": "سلمى الوهيبة", "degree": "masters", "speciality": "إكلينيكي عام + زوجي", "commission": 50, "days": [1,3,4], "room": "beyond", "status": "active", "types": ["individual","couples"]},
    {"id": 5, "name": "حنان الفايز", "degree": "doctorate", "speciality": "إكلينيكي متقدم", "commission": 50, "days": [1,3], "room": "beyond", "status": "active", "types": ["individual"]},
    {"id": 6, "name": "إيمان الرواف", "degree": "doctorate", "speciality": "إكلينيكي متقدم", "commission": 50, "days": [0,2], "room": "beyond", "status": "active", "types": ["individual"]},
    {"id": 7, "name": "غادة الخضير", "degree": "doctorate", "speciality": "إكلينيكي متقدم", "commission": 50, "days": [1,4], "room": "holistic", "status": "active", "types": ["individual"]},
    {"id": 8, "name": "فدوى الجلبان", "degree": "masters", "speciality": "أسري وزوجي", "commission": 50, "days": [1,3,4], "room": "holistic", "status": "active", "types": ["family","couples"]},
    {"id": 9, "name": "رزان بن عبدان", "degree": "masters", "speciality": "إكلينيكي عام", "commission": 50, "days": [0,2], "room": "being", "status": "active", "types": ["individual"]},
    {"id": 10, "name": "معاذ الحقيلي", "degree": "masters", "speciality": "إكلينيكي عام", "commission": 50, "days": [1,3,4], "room": "being", "status": "active", "types": ["individual"]},
    {"id": 11, "name": "نورة المصيبيح", "degree": "bachelors", "speciality": "إكلينيكي عام", "commission": 50, "days": [2,4], "room": "holistic", "status": "active", "types": ["individual"]},
    {"id": 12, "name": "أرياف القريشي", "degree": "bachelors", "speciality": "إكلينيكي عام", "commission": 50, "days": [1,3], "room": "beyond", "status": "active", "types": ["individual"]},
]

@router.get("/")
async def list_staff(user=Depends(get_current_user)):
    if user["role"] == "therapist":
        # Therapist sees only themselves
        staff_id = next((u.get("staff_id") for u in [{"id": user["sub"]}]), None)
        return [s for s in STAFF_DATA if s["id"] == staff_id]
    return STAFF_DATA

@router.get("/{staff_id}")
async def get_staff(staff_id: int, user=Depends(get_current_user)):
    staff = next((s for s in STAFF_DATA if s["id"] == staff_id), None)
    if not staff:
        raise HTTPException(status_code=404, detail="المختص غير موجود")
    return staff

@router.get("/{staff_id}/availability")
async def get_availability(staff_id: int, date: str):
    """Get available time slots for a staff member on a given date"""
    staff = next((s for s in STAFF_DATA if s["id"] == staff_id), None)
    if not staff:
        raise HTTPException(status_code=404, detail="المختص غير موجود")

    from datetime import datetime
    d = datetime.strptime(date, "%Y-%m-%d")
    day_of_week = d.weekday()
    # Convert to our system: 0=Sun in our system, Python: 0=Mon
    # Python: Mon=0, Tue=1, Wed=2, Thu=3, Fri=4, Sat=5, Sun=6
    # Our: Sun=0, Mon=1, Tue=2, Wed=3, Thu=4
    our_day = (day_of_week + 1) % 7

    if our_day not in staff["days"]:
        return {"available": False, "message": f"{staff['name']} غير متاح في هذا اليوم", "slots": []}

    if our_day in [5, 6]:  # Friday, Saturday
        return {"available": False, "message": "المركز مغلق يوم الجمعة والسبت", "slots": []}

    # Generate available slots (9 AM - 9 PM, every 30 min)
    slots = []
    for h in range(9, 21):
        for m in [0, 30]:
            slots.append(f"{h:02d}:{m:02d}")

    return {"available": True, "staff": staff["name"], "date": date, "slots": slots}

# Leaves
class LeaveRequest(BaseModel):
    from_date: str
    to_date: str
    reason: str

LEAVES = []

@router.post("/{staff_id}/leaves")
async def request_leave(staff_id: int, req: LeaveRequest, user=Depends(get_current_user)):
    leave = {"id": len(LEAVES) + 1, "staff_id": staff_id, "status": "pending", **req.dict()}
    LEAVES.append(leave)
    return {"message": "تم تقديم طلب الإجازة", "leave": leave}

@router.get("/leaves/pending", dependencies=[Depends(require_role("admin"))])
async def list_pending_leaves():
    return [l for l in LEAVES if l["status"] == "pending"]

@router.put("/leaves/{leave_id}/approve", dependencies=[Depends(require_role("admin"))])
async def approve_leave(leave_id: int):
    leave = next((l for l in LEAVES if l["id"] == leave_id), None)
    if leave:
        leave["status"] = "approved"
    return {"message": "تمت الموافقة على الإجازة"}
