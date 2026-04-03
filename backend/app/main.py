"""
مركز الرفاه — Backend API
FastAPI Application
IT-BUILD-04
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

# App
app = FastAPI(
    title="Wellbeing Center API",
    description="مركز الرفاه للاستشارات النفسية — Backend API",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import routers
from app.routers import auth, staff, patients, bookings, invoices, accounting, notifications

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(staff.router, prefix="/api/staff", tags=["Staff"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["Bookings"])
app.include_router(invoices.router, prefix="/api/invoices", tags=["Invoices"])
app.include_router(accounting.router, prefix="/api/accounting", tags=["Accounting"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])

@app.get("/")
def root():
    return {"message": "Wellbeing Center API — مركز الرفاه", "version": "1.0.0"}

@app.get("/health")
def health():
    """Health check with database connectivity test"""
    try:
        from app.database import get_connection
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) as count FROM staff")
        staff_count = cur.fetchone()["count"]
        conn.close()
        return {
            "status": "healthy",
            "database": "connected",
            "staff_count": staff_count,
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e),
        }
