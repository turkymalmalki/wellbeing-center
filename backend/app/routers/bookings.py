"""
Bookings Router — المواعيد والحجوزات
- Booking algorithm: staff availability + room + conflict
- Friday/Saturday auto-reject
- 0 gap same staff, 15 min gap different staff same room
- Alternative suggestions
- Waitlist
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
from app.utils.auth import get_current_user, require_role
from app.routers.staff import STAFF_DATA

router = APIRouter()

BOOKINGS = []
WAITLIST = []
booking_counter = 0

ROOMS = ["being", "beyond", "holistic"]

class BookingCreate(BaseModel):
    staff_id: int
    date: str  # YYYY-MM-DD
    start_time: str  # HH:MM
    duration: int  # 30, 45, 60, 90
    mode: str  # onsite, online
    session_type: str = "individual"
    client_name: str
    client_phone: str
    client_email: Optional[str] = None
    patient_id: Optional[str] = None

class WaitlistAdd(BaseModel):
    client_name: str
    client_phone: str
    staff_id: int
    priority: str = "low"
    patient_id: Optional[str] = None

def parse_time(t_str):
    parts = t_str.split(":")
    return int(parts[0]) + int(parts[1]) / 60

def time_overlap(s1, e1, s2, e2, gap=0):
    return (s1 - gap) < e2 and s2 < (e1 + gap)

@router.post("/")
async def create_booking(req: BookingCreate, user=Depends(get_current_user)):
    global booking_counter

    # Parse date
    try:
        date_obj = datetime.strptime(req.date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="تنسيق التاريخ غير صحيح")

    # ===== RULE: No Friday (5) / Saturday (6) =====
    py_dow = date_obj.weekday()  # Mon=0
    our_dow = (py_dow + 1) % 7   # Sun=0
    if our_dow in [5, 6]:
        raise HTTPException(status_code=400, detail="🚫 لا يمكن الحجز يوم الجمعة أو السبت")

    # Find staff
    staff = next((s for s in STAFF_DATA if s["id"] == req.staff_id), None)
    if not staff:
        raise HTTPException(status_code=404, detail="المختص غير موجود")

    # ===== CONDITION 1: Staff available on this day =====
    if our_dow not in staff["days"]:
        alternatives = suggest_alternatives(staff, req.date, req.start_time, req.duration, req.mode)
        raise HTTPException(status_code=409, detail={
            "message": f"❌ {staff['name']} غير متاح في هذا اليوم",
            "alternatives": alternatives
        })

    start_h = parse_time(req.start_time)
    end_h = start_h + req.duration / 60

    # ===== CONDITION 3: Staff time conflict (0 gap for same staff) =====
    day_bookings = [b for b in BOOKINGS if b["date"] == req.date and b["status"] != "cancelled"]

    staff_conflict = any(
        b for b in day_bookings
        if b["staff_id"] == req.staff_id and time_overlap(
            parse_time(b["start_time"]),
            parse_time(b["start_time"]) + b["duration"] / 60,
            start_h, end_h
        )
    )
    if staff_conflict:
        alternatives = suggest_alternatives(staff, req.date, req.start_time, req.duration, req.mode)
        raise HTTPException(status_code=409, detail={
            "message": f"❌ {staff['name']} لديه جلسة في هذا الوقت",
            "alternatives": alternatives
        })

    # ===== CONDITION 2: Room availability (onsite only, 15 min gap for different staff) =====
    assigned_room = None
    if req.mode == "onsite":
        preferred_room = staff.get("room", "being")

        # Check preferred room
        room_conflict = any(
            b for b in day_bookings
            if b.get("room") == preferred_room and b["staff_id"] != req.staff_id
            and time_overlap(
                parse_time(b["start_time"]),
                parse_time(b["start_time"]) + b["duration"] / 60,
                start_h, end_h,
                gap=0.25  # 15 minutes
            )
        )

        if not room_conflict:
            assigned_room = preferred_room
        else:
            # Try alternative rooms
            for room in ROOMS:
                if room == preferred_room:
                    continue
                alt_conflict = any(
                    b for b in day_bookings
                    if b.get("room") == room and b["staff_id"] != req.staff_id
                    and time_overlap(
                        parse_time(b["start_time"]),
                        parse_time(b["start_time"]) + b["duration"] / 60,
                        start_h, end_h,
                        gap=0.25
                    )
                )
                if not alt_conflict:
                    assigned_room = room
                    break

            if not assigned_room:
                alternatives = suggest_alternatives(staff, req.date, req.start_time, req.duration, req.mode)
                raise HTTPException(status_code=409, detail={
                    "message": "❌ جميع الغرف مشغولة في هذا الوقت",
                    "alternatives": alternatives
                })

    # ✅ All conditions met — create booking
    booking_counter += 1
    booking = {
        "id": f"B-{booking_counter:04d}",
        "ref_number": f"REF-{1000 + booking_counter}",
        "staff_id": req.staff_id,
        "staff_name": staff["name"],
        "patient_id": req.patient_id,
        "date": req.date,
        "start_time": req.start_time,
        "duration": req.duration,
        "session_type": req.session_type,
        "mode": req.mode,
        "room": assigned_room,
        "client_name": req.client_name,
        "client_phone": req.client_phone,
        "status": "confirmed",
        "created_at": datetime.utcnow().isoformat(),
    }
    BOOKINGS.append(booking)

    return {
        "message": f"✅ تم الحجز بنجاح",
        "booking": booking,
        "ref_number": booking["ref_number"],
    }

def suggest_alternatives(staff, date, start_time, duration, mode):
    """Suggest alternative slots"""
    alternatives = []
    start_h = parse_time(start_time)
    date_obj = datetime.strptime(date, "%Y-%m-%d")

    # Alt 1: Same day, different time
    for h in range(9, 21):
        for m in [0, 30]:
            test_h = h + m / 60
            if test_h == start_h:
                continue
            conflict = any(
                b for b in BOOKINGS
                if b["date"] == date and b["staff_id"] == staff["id"] and b["status"] != "cancelled"
                and time_overlap(parse_time(b["start_time"]), parse_time(b["start_time"]) + b["duration"]/60, test_h, test_h + duration/60)
            )
            if not conflict:
                alternatives.append({
                    "type": "same_day",
                    "date": date,
                    "time": f"{h:02d}:{m:02d}",
                    "label": f"نفس اليوم — {h:02d}:{m:02d}",
                })
                break
        if alternatives:
            break

    # Alt 2: Next available day
    for d in range(1, 15):
        next_date = date_obj + timedelta(days=d)
        py_dow = next_date.weekday()
        our_dow = (py_dow + 1) % 7
        if our_dow in [5, 6]:
            continue
        if our_dow not in staff["days"]:
            continue
        next_str = next_date.strftime("%Y-%m-%d")
        day_names = ["الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت","الأحد"]
        alternatives.append({
            "type": "next_day",
            "date": next_str,
            "time": start_time,
            "label": f"{day_names[py_dow]} {next_date.day}/{next_date.month} — {start_time}",
        })
        break

    return alternatives

@router.get("/")
async def list_bookings(date: Optional[str] = None, staff_id: Optional[int] = None, user=Depends(get_current_user)):
    result = BOOKINGS
    if date:
        result = [b for b in result if b["date"] == date]
    if staff_id:
        result = [b for b in result if b["staff_id"] == staff_id]
    if user["role"] == "therapist":
        # Only own bookings — in production filter by staff_id linked to user
        pass
    return result

@router.put("/{booking_id}/status")
async def update_booking_status(booking_id: str, new_status: str, user=Depends(get_current_user)):
    booking = next((b for b in BOOKINGS if b["id"] == booking_id), None)
    if not booking:
        raise HTTPException(status_code=404, detail="الحجز غير موجود")
    if new_status not in ["confirmed", "completed", "cancelled", "no_show"]:
        raise HTTPException(status_code=400, detail="حالة غير صالحة")
    booking["status"] = new_status
    return {"message": f"تم تحديث الحالة إلى {new_status}"}

# --- Waitlist ---
@router.post("/waitlist")
async def add_to_waitlist(req: WaitlistAdd, user=Depends(get_current_user)):
    entry = {
        "id": len(WAITLIST) + 1,
        **req.dict(),
        "status": "waiting",
        "added_at": datetime.utcnow().isoformat(),
    }
    WAITLIST.append(entry)
    return {"message": "تمت الإضافة لقائمة الانتظار", "entry": entry}

@router.get("/waitlist")
async def get_waitlist(user=Depends(get_current_user)):
    # Sort: high priority first, then by added_at
    priority_order = {"high": 0, "medium": 1, "low": 2}
    sorted_list = sorted(WAITLIST, key=lambda w: (priority_order.get(w["priority"], 2), w["added_at"]))
    return sorted_list
