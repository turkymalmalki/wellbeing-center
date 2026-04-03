"""
Notifications Router — الإشعارات (الفجوة 33)
"""
from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user

router = APIRouter()

NOTIFICATIONS = []

@router.get("/")
async def get_notifications(user=Depends(get_current_user)):
    return [n for n in NOTIFICATIONS if n.get("user_id") == user["sub"]]

@router.put("/{notif_id}/read")
async def mark_read(notif_id: int, user=Depends(get_current_user)):
    notif = next((n for n in NOTIFICATIONS if n["id"] == notif_id), None)
    if notif:
        notif["is_read"] = True
    return {"message": "تم"}

def create_notification(user_id, title, body, notif_type="info", urgent=False):
    NOTIFICATIONS.append({
        "id": len(NOTIFICATIONS) + 1,
        "user_id": user_id,
        "title": title,
        "body": body,
        "type": notif_type,
        "is_read": False,
        "is_urgent": urgent,
    })
