"""
Auth Router — تسجيل الدخول والمصادقة
- Login with email/phone + password
- 5 failed attempts → lock 15 minutes
- Password reset via email/SMS link (30 min validity)
- 2FA optional
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from app.utils.auth import hash_password, verify_password, create_token, get_current_user

router = APIRouter()

class LoginRequest(BaseModel):
    identifier: str  # email or phone
    password: str
    remember_me: bool = False

class LoginResponse(BaseModel):
    token: str
    role: str
    name: str
    message: str = "تم تسجيل الدخول بنجاح"

class PasswordResetRequest(BaseModel):
    identifier: str  # email or phone

# In-memory store for demo (replace with DB in production)
USERS_DB = {
    "admin@wellbeingsa.com": {"id": "u-admin", "password": hash_password("Admin123!"), "role": "admin", "name": "المدير"},
    "turki@wellbeingsa.com": {"id": "u-001", "password": hash_password("Turki123!"), "role": "therapist", "name": "تركي المالكي", "staff_id": 1},
    "noor@wellbeingsa.com": {"id": "u-002", "password": hash_password("Noor123!"), "role": "therapist", "name": "نور الخضير", "staff_id": 2},
    "reception@wellbeingsa.com": {"id": "u-rec", "password": hash_password("Recep123!"), "role": "reception", "name": "موظف الاستقبال"},
}

FAILED_ATTEMPTS = {}
MAX_ATTEMPTS = 5
LOCK_MINUTES = 15

@router.post("/login", response_model=LoginResponse)
async def login(req: LoginRequest):
    from datetime import datetime, timedelta

    # Check lock
    attempts = FAILED_ATTEMPTS.get(req.identifier, {"count": 0, "locked_until": None})
    if attempts.get("locked_until") and datetime.utcnow() < attempts["locked_until"]:
        remaining = (attempts["locked_until"] - datetime.utcnow()).seconds // 60
        raise HTTPException(status_code=429, detail=f"الحساب مقفل — حاول بعد {remaining} دقيقة")

    # Find user
    user = USERS_DB.get(req.identifier)
    if not user or not verify_password(req.password, user["password"]):
        # Increment failed attempts
        count = attempts.get("count", 0) + 1
        locked = None
        if count >= MAX_ATTEMPTS:
            locked = datetime.utcnow() + timedelta(minutes=LOCK_MINUTES)
        FAILED_ATTEMPTS[req.identifier] = {"count": count, "locked_until": locked}

        remaining = MAX_ATTEMPTS - count
        if remaining <= 0:
            raise HTTPException(status_code=429, detail=f"تم قفل الحساب لمدة {LOCK_MINUTES} دقيقة")
        raise HTTPException(status_code=401, detail=f"بيانات الدخول غير صحيحة — متبقي {remaining} محاولات")

    # Success — reset attempts
    FAILED_ATTEMPTS[req.identifier] = {"count": 0, "locked_until": None}

    token = create_token(user["id"], user["role"])
    return LoginResponse(token=token, role=user["role"], name=user["name"])

@router.post("/password-reset")
async def request_password_reset(req: PasswordResetRequest):
    # In production: send SMS/email with reset link (valid 30 min)
    return {"message": "تم إرسال رابط إعادة تعيين كلمة المرور — صالح لمدة 30 دقيقة"}

@router.get("/me")
async def get_me(user=Depends(get_current_user)):
    return {"user_id": user["sub"], "role": user["role"]}
