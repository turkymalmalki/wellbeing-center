"""
Authentication utilities
- JWT token management
- Password hashing (bcrypt)
- Role-based access control
- Session timeout: 2h therapist, 4h reception/admin
"""
import os
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
import bcrypt

SECRET_KEY = os.getenv("JWT_SECRET", "wellbeing-secret-change-in-production")
ALGORITHM = "HS256"

# Session timeouts (الفجوة 30)
TIMEOUTS = {
    "therapist": 2,   # 2 hours
    "reception": 4,   # 4 hours
    "admin": 4,        # 4 hours
}

security = HTTPBearer()

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, role: str) -> str:
    timeout_hours = TIMEOUTS.get(role, 4)
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.utcnow() + timedelta(hours=timeout_hours),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="انتهت صلاحية الجلسة — سجّل دخول مرة أخرى")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="رمز غير صالح")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    return decode_token(credentials.credentials)

def require_role(*roles):
    async def role_checker(user=Depends(get_current_user)):
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="ليس لديك صلاحية لهذا الإجراء")
        return user
    return role_checker
