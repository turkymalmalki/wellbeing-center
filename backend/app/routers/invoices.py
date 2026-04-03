"""
Invoices Router — الفوترة الإلكترونية (زاتكا)
- Simplified invoices (B2C)
- Credit notes
- Quarterly tax reports
- VAT 15%
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.utils.auth import get_current_user, require_role
import base64

router = APIRouter()

INVOICES = []
CREDIT_NOTES = []
inv_counter = 0
cn_counter = 0
VAT_RATE = 0.15
TAX_NUMBER = "0000"  # To be updated

class InvoiceCreate(BaseModel):
    booking_id: Optional[str] = None
    patient_id: Optional[str] = None
    staff_id: int
    staff_name: str
    client_name: str
    base_amount: float
    session_type: str
    session_duration: int
    payment_method: str  # cash, transfer, moyasar

class CreditNoteCreate(BaseModel):
    original_invoice_id: str
    reason: str
    refund_type: str  # full_refund, credit_balance, partial_refund
    amount: Optional[float] = None  # for partial

def generate_qr(inv):
    data = f"seller:مركز الرفاه|tax:{TAX_NUMBER}|date:{inv['issue_date']}|total:{inv['total_amount']:.2f}|vat:{inv['vat_amount']:.2f}"
    return base64.b64encode(data.encode()).decode()

@router.post("/")
async def create_invoice(req: InvoiceCreate, user=Depends(get_current_user)):
    global inv_counter
    inv_counter += 1

    vat = round(req.base_amount * VAT_RATE, 2)
    total = round(req.base_amount + vat, 2)

    inv = {
        "id": f"INV-2026-{inv_counter:04d}",
        "booking_id": req.booking_id,
        "patient_id": req.patient_id,
        "staff_id": req.staff_id,
        "staff_name": req.staff_name,
        "client_name": req.client_name,
        "issue_date": datetime.utcnow().strftime("%Y-%m-%d"),
        "base_amount": req.base_amount,
        "vat_rate": VAT_RATE,
        "vat_amount": vat,
        "total_amount": total,
        "service_description": f"جلسة استشارية نفسية — {req.session_duration} دقيقة — بدون تشخيص",
        "session_type": req.session_type,
        "session_duration": req.session_duration,
        "invoice_type": "simplified",  # B2C
        "payment_method": req.payment_method,
        "status": "paid",
        "tax_number": TAX_NUMBER,
        "qr_code": "",
        "created_at": datetime.utcnow().isoformat(),
    }
    inv["qr_code"] = generate_qr(inv)
    INVOICES.append(inv)

    return {"message": "تم إصدار الفاتورة", "invoice": inv}

@router.get("/")
async def list_invoices(month: Optional[int] = None, staff_id: Optional[int] = None, user=Depends(get_current_user)):
    result = INVOICES
    if month:
        result = [i for i in result if int(i["issue_date"].split("-")[1]) == month]
    if staff_id:
        result = [i for i in result if i["staff_id"] == staff_id]
    return result

@router.get("/{invoice_id}")
async def get_invoice(invoice_id: str):
    inv = next((i for i in INVOICES if i["id"] == invoice_id), None)
    if not inv:
        raise HTTPException(status_code=404, detail="الفاتورة غير موجودة")
    return inv

# --- Credit Notes (الفجوة 18) ---
@router.post("/credit-notes")
async def create_credit_note(req: CreditNoteCreate, user=Depends(require_role("admin"))):
    global cn_counter

    original = next((i for i in INVOICES if i["id"] == req.original_invoice_id), None)
    if not original:
        raise HTTPException(status_code=404, detail="الفاتورة الأصلية غير موجودة")

    amount = req.amount if req.amount and req.refund_type == "partial_refund" else original["base_amount"]
    vat = round(amount * VAT_RATE, 2)

    cn_counter += 1
    cn = {
        "id": f"CN-2026-{cn_counter:04d}",
        "original_invoice_id": req.original_invoice_id,
        "issue_date": datetime.utcnow().strftime("%Y-%m-%d"),
        "base_amount": amount,
        "vat_amount": vat,
        "total_amount": round(amount + vat, 2),
        "reason": req.reason,
        "refund_type": req.refund_type,
        "client_name": original["client_name"],
        "status": "issued",
        "created_at": datetime.utcnow().isoformat(),
    }
    CREDIT_NOTES.append(cn)

    # Update original invoice status
    original["status"] = "refunded" if req.refund_type == "full_refund" else "cancelled"

    return {"message": "تم إصدار إشعار الدائن", "credit_note": cn}

@router.get("/credit-notes/list")
async def list_credit_notes(user=Depends(get_current_user)):
    return CREDIT_NOTES

# --- Tax Report (الفجوة 19) ---
@router.get("/tax-report/{quarter}")
async def get_tax_report(quarter: int, year: int = 2026, user=Depends(require_role("admin"))):
    quarter_months = {1: [1,2,3], 2: [4,5,6], 3: [7,8,9], 4: [10,11,12]}
    months = quarter_months.get(quarter, [])

    paid_invoices = [i for i in INVOICES if i["status"] == "paid" and int(i["issue_date"].split("-")[1]) in months]
    total_base = sum(i["base_amount"] for i in paid_invoices)
    total_vat_output = sum(i["vat_amount"] for i in paid_invoices)

    cn_in_quarter = [c for c in CREDIT_NOTES if int(c["issue_date"].split("-")[1]) in months]
    total_cn_base = sum(c["base_amount"] for c in cn_in_quarter)
    total_cn_vat = sum(c["vat_amount"] for c in cn_in_quarter)

    net_vat = total_vat_output - total_cn_vat

    deadlines = {1: "30 أبريل", 2: "31 يوليو", 3: "31 أكتوبر", 4: "31 يناير"}

    return {
        "quarter": f"Q{quarter}",
        "year": year,
        "invoices_count": len(paid_invoices),
        "total_sales": total_base,
        "vat_output": total_vat_output,
        "credit_notes_total": total_cn_base,
        "credit_notes_vat": total_cn_vat,
        "vat_input": 0,  # Residential rent is exempt
        "net_vat_due": net_vat,
        "deadline": deadlines.get(quarter, ""),
    }
