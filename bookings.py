"""
Bookings Router — المواعيد والحجوزات
- Booking algorithm: staff availability + room + conflict
- Friday/Saturday auto-reject
- 0 gap same staff, 15 min gap different staff same room
- Alternative suggestions
- Waitlist
- PUBLIC endpoint for clients (no auth required)
- All data saved to PostgreSQL
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
from app.utils.auth import get_current_user, require_role
from app.database import get_connection

router = APIRouter()

ROOMS = ["being", "beyond", "holistic"]

# --- Staff data from database ---
def get_staff_list():
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, full_name, work_days, preferred_room, session_types, status FROM staff WHERE status = 'active'")
        rows = cur.fetchall()
        return [{
            "id": r["id"],
            "name": r["full_name"],
            "days": r["work_days"],
            "room": r["preferred_room"],
            "types": r["session_types"],
        } for r in rows]
    finally:
        conn.close()

def get_staff_by_id(staff_id):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, full_name, work_days, preferred_room, session_types FROM staff WHERE id = %s AND status = 'active'", (staff_id,))
        r = cur.fetchone()
        if not r:
            return None
        return {
            "id": r["id"],
            "name": r["full_name"],
            "days": r["work_days"],
            "room": r["preferred_room"],
            "types": r["session_types"],
        }
    finally:
        conn.close()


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

def get_day_bookings(date_str):
    """Fetch all non-cancelled bookings for a given date from PostgreSQL"""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT id, ref_number, staff_id, booking_date, start_time, 
                   duration_minutes, mode, room_id, status, client_name, client_phone
            FROM bookings 
            WHERE booking_date = %s AND status != 'cancelled'
        """, (date_str,))
        rows = cur.fetchall()
        return [{
            "id": r["id"],
            "ref_number": r["ref_number"],
            "staff_id": r["staff_id"],
            "date": str(r["booking_date"]),
            "start_time": str(r["start_time"])[:5],  # HH:MM
            "duration": r["duration_minutes"],
            "mode": r["mode"],
            "room": r["room_id"],
            "status": r["status"],
            "client_name": r["client_name"],
            "client_phone": r["client_phone"],
        } for r in rows]
    finally:
        conn.close()

def get_next_booking_id():
    """Generate next booking ID like B-0001"""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) as cnt FROM bookings")
        count = cur.fetchone()["cnt"]
        return f"B-{count + 1:04d}", f"REF-{1000 + count + 1}"
    finally:
        conn.close()

def save_booking_to_db(booking):
    """Insert booking into PostgreSQL"""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO bookings (id, ref_number, staff_id, patient_id, booking_date, 
                start_time, duration_minutes, session_type, mode, room_id, 
                client_name, client_phone, client_email, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id, ref_number
        """, (
            booking["id"], booking["ref_number"], booking["staff_id"], 
            booking.get("patient_id"), booking["date"], booking["start_time"],
            booking["duration"], booking["session_type"], booking["mode"], 
            booking.get("room"), booking["client_name"], booking["client_phone"],
            booking.get("client_email"), booking["status"]
        ))
        conn.commit()
        return cur.fetchone()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()


def run_booking_logic(req: BookingCreate):
    """
    Core booking algorithm — used by both public and authenticated endpoints.
    Returns dict with success/error info.
    """
    # Parse date
    try:
        date_obj = datetime.strptime(req.date, "%Y-%m-%d")
    except ValueError:
        return {"ok": False, "status": 400, "detail": "تنسيق التاريخ غير صحيح"}

    # ===== RULE: No Friday (5) / Saturday (6) =====
    py_dow = date_obj.weekday()  # Mon=0
    our_dow = (py_dow + 1) % 7   # Sun=0
    if our_dow in [5, 6]:
        return {"ok": False, "status": 400, "detail": "🚫 لا يمكن الحجز يوم الجمعة أو السبت"}

    # Find staff
    staff = get_staff_by_id(req.staff_id)
    if not staff:
        return {"ok": False, "status": 404, "detail": "المختص غير موجود"}

    # ===== CONDITION 1: Staff available on this day =====
    if our_dow not in staff["days"]:
        alternatives = suggest_alternatives(staff, req.date, req.start_time, req.duration, req.mode)
        return {"ok": False, "status": 409, "detail": {
            "message": f"❌ {staff['name']} غير متاح في هذا اليوم",
            "alternatives": alternatives
        }}

    start_h = parse_time(req.start_time)
    end_h = start_h + req.duration / 60

    # Get existing bookings for this date from DB
    day_bookings = get_day_bookings(req.date)

    # ===== CONDITION 3: Staff time conflict (0 gap for same staff) =====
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
        return {"ok": False, "status": 409, "detail": {
            "message": f"❌ {staff['name']} لديه جلسة في هذا الوقت",
            "alternatives": alternatives
        }}

    # ===== CONDITION 2: Room availability (onsite only, 15 min gap for different staff) =====
    assigned_room = None
    if req.mode == "onsite":
        preferred_room = staff.get("room", "being")

        room_conflict = any(
            b for b in day_bookings
            if b.get("room") == preferred_room and b["staff_id"] != req.staff_id
            and time_overlap(
                parse_time(b["start_time"]),
                parse_time(b["start_time"]) + b["duration"] / 60,
                start_h, end_h,
                gap=0.25
            )
        )

        if not room_conflict:
            assigned_room = preferred_room
        else:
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
                return {"ok": False, "status": 409, "detail": {
                    "message": "❌ جميع الغرف مشغولة في هذا الوقت",
                    "alternatives": alternatives
                }}

    # ✅ All conditions met — create booking
    booking_id, ref_number = get_next_booking_id()
    booking = {
        "id": booking_id,
        "ref_number": ref_number,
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
        "client_email": req.client_email,
        "status": "confirmed",
        "created_at": datetime.utcnow().isoformat(),
    }

    # Save to PostgreSQL
    save_booking_to_db(booking)

    return {
        "ok": True,
        "message": "✅ تم الحجز بنجاح",
        "booking": booking,
        "ref_number": ref_number,
    }


def suggest_alternatives(staff, date, start_time, duration, mode):
    """Suggest alternative slots"""
    alternatives = []
    start_h = parse_time(start_time) if isinstance(start_time, str) else start_time
    date_obj = datetime.strptime(date, "%Y-%m-%d")
    
    day_bookings = get_day_bookings(date)

    # Alt 1: Same day, different time
    for h in range(9, 21):
        for m in [0, 30]:
            test_h = h + m / 60
            if test_h == start_h:
                continue
            conflict = any(
                b for b in day_bookings
                if b["staff_id"] == staff["id"]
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
        time_str = start_time if isinstance(start_time, str) else f"{int(start_h):02d}:{int((start_h % 1)*60):02d}"
        alternatives.append({
            "type": "next_day",
            "date": next_str,
            "time": time_str,
            "label": f"{day_names[py_dow]} {next_date.day}/{next_date.month} — {time_str}",
        })
        break

    return alternatives


# ============================================================
# PUBLIC ENDPOINT — للعملاء من الموقع بدون تسجيل دخول
# ============================================================
@router.post("/public")
async def create_booking_public(req: BookingCreate):
    """Public booking endpoint — no authentication required"""
    result = run_booking_logic(req)
    if not result["ok"]:
        raise HTTPException(status_code=result["status"], detail=result["detail"])
    return {
        "message": result["message"],
        "booking": result["booking"],
        "ref_number": result["ref_number"],
    }


# ============================================================
# AUTHENTICATED ENDPOINTS — للمختصين والاستقبال
# ============================================================
@router.post("/")
async def create_booking(req: BookingCreate, user=Depends(get_current_user)):
    """Authenticated booking endpoint — for staff/reception"""
    result = run_booking_logic(req)
    if not result["ok"]:
        raise HTTPException(status_code=result["status"], detail=result["detail"])
    return {
        "message": result["message"],
        "booking": result["booking"],
        "ref_number": result["ref_number"],
    }


@router.get("/")
async def list_bookings(date: Optional[str] = None, staff_id: Optional[int] = None, user=Depends(get_current_user)):
    """List bookings — authenticated"""
    conn = get_connection()
    try:
        cur = conn.cursor()
        query = "SELECT * FROM bookings WHERE 1=1"
        params = []
        if date:
            query += " AND booking_date = %s"
            params.append(date)
        if staff_id:
            query += " AND staff_id = %s"
            params.append(staff_id)
        query += " ORDER BY booking_date DESC, start_time ASC"
        cur.execute(query, params)
        return cur.fetchall()
    finally:
        conn.close()


@router.get("/public/available-slots")
async def get_available_slots(staff_id: int, date: str):
    """Public endpoint — get available time slots for a staff on a date"""
    staff = get_staff_by_id(staff_id)
    if not staff:
        raise HTTPException(status_code=404, detail="المختص غير موجود")
    
    try:
        date_obj = datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="تنسيق التاريخ غير صحيح")
    
    py_dow = date_obj.weekday()
    our_dow = (py_dow + 1) % 7
    if our_dow in [5, 6]:
        return {"available": False, "reason": "يوم عطلة", "slots": []}
    if our_dow not in staff["days"]:
        return {"available": False, "reason": f"{staff['name']} غير متاح في هذا اليوم", "slots": []}
    
    day_bookings = get_day_bookings(date)
    
    available_slots = []
    for h in range(9, 21):
        for m in [0, 30]:
            test_h = h + m / 60
            conflict = any(
                b for b in day_bookings
                if b["staff_id"] == staff_id
                and time_overlap(parse_time(b["start_time"]), parse_time(b["start_time"]) + b["duration"]/60, test_h, test_h + 1)
            )
            if not conflict:
                available_slots.append(f"{h:02d}:{m:02d}")
    
    return {"available": True, "slots": available_slots}


@router.get("/public/staff")
async def get_public_staff():
    """Public endpoint — list all active staff for booking page"""
    staff_list = get_staff_list()
    return staff_list


@router.put("/{booking_id}/status")
async def update_booking_status(booking_id: str, new_status: str, user=Depends(get_current_user)):
    if new_status not in ["confirmed", "completed", "cancelled", "no_show"]:
        raise HTTPException(status_code=400, detail="حالة غير صالحة")
    
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("UPDATE bookings SET status = %s, updated_at = NOW() WHERE id = %s RETURNING id", (new_status, booking_id))
        result = cur.fetchone()
        conn.commit()
        if not result:
            raise HTTPException(status_code=404, detail="الحجز غير موجود")
        return {"message": f"تم تحديث الحالة إلى {new_status}"}
    finally:
        conn.close()


# --- Waitlist ---
@router.post("/waitlist")
async def add_to_waitlist(req: WaitlistAdd, user=Depends(get_current_user)):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO waitlist (client_name, client_phone, staff_id, priority, patient_id, status)
            VALUES (%s, %s, %s, %s, %s, 'waiting')
            RETURNING id
        """, (req.client_name, req.client_phone, req.staff_id, req.priority, req.patient_id))
        conn.commit()
        entry_id = cur.fetchone()["id"]
        return {"message": "تمت الإضافة لقائمة الانتظار", "id": entry_id}
    finally:
        conn.close()

@router.post("/public/waitlist")
async def add_to_waitlist_public(req: WaitlistAdd):
    """Public waitlist — no auth required"""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO waitlist (client_name, client_phone, staff_id, priority, patient_id, status)
            VALUES (%s, %s, %s, %s, %s, 'waiting')
            RETURNING id
        """, (req.client_name, req.client_phone, req.staff_id, req.priority, req.patient_id))
        conn.commit()
        entry_id = cur.fetchone()["id"]
        return {"message": "تمت الإضافة لقائمة الانتظار", "id": entry_id}
    finally:
        conn.close()

@router.get("/waitlist")
async def get_waitlist(user=Depends(get_current_user)):
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT w.*, s.full_name as staff_name 
            FROM waitlist w 
            LEFT JOIN staff s ON w.staff_id = s.id 
            ORDER BY 
                CASE w.priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
                w.created_at ASC
        """)
        return cur.fetchall()
    finally:
        conn.close()
