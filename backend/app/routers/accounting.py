"""
Accounting Router — المحاسبة والتقارير المالية
- P&L report
- Value report per specialist
- Expense management
- Cost distribution
- Commission calculation (Noor 60%, others 50%)
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from app.utils.auth import get_current_user, require_role
from app.routers.staff import STAFF_DATA

router = APIRouter()

EXPENSES = [
    {"id": 1, "name": "إيجار المركز", "amount": 8000, "category": "fixed"},
    {"id": 2, "name": "كهرباء", "amount": 1500, "category": "fixed"},
    {"id": 3, "name": "نظافة", "amount": 1200, "category": "fixed"},
    {"id": 4, "name": "سيرفر واستضافة", "amount": 800, "category": "fixed"},
    {"id": 5, "name": "تسويق", "amount": 2500, "category": "variable"},
    {"id": 6, "name": "أخرى", "amount": 500, "category": "variable"},
]

VAT_RATE = 0.15
MIN_SESSIONS = 20

class ExpenseUpdate(BaseModel):
    name: str
    amount: float
    category: str = "fixed"

@router.get("/expenses", dependencies=[Depends(require_role("admin"))])
async def get_expenses():
    return {"expenses": EXPENSES, "total": sum(e["amount"] for e in EXPENSES)}

@router.post("/expenses", dependencies=[Depends(require_role("admin"))])
async def add_expense(expense: ExpenseUpdate):
    new_exp = {"id": len(EXPENSES) + 1, **expense.dict()}
    EXPENSES.append(new_exp)
    return {"message": "تم إضافة البند", "expense": new_exp}

@router.put("/expenses/{expense_id}", dependencies=[Depends(require_role("admin"))])
async def update_expense(expense_id: int, expense: ExpenseUpdate):
    exp = next((e for e in EXPENSES if e["id"] == expense_id), None)
    if not exp:
        raise HTTPException(status_code=404, detail="البند غير موجود")
    exp.update(expense.dict())
    return {"message": "تم تحديث البند"}

@router.delete("/expenses/{expense_id}", dependencies=[Depends(require_role("admin"))])
async def delete_expense(expense_id: int):
    global EXPENSES
    EXPENSES = [e for e in EXPENSES if e["id"] != expense_id]
    return {"message": "تم حذف البند"}

@router.get("/value-report", dependencies=[Depends(require_role("admin"))])
async def get_value_report(month: int = 4, year: int = 2026):
    """
    تقرير القيمة للمركز — الأهم
    صافي القيمة = الإيرادات - العمولة - حصة التكاليف - حصة الضريبة
    """
    total_expenses = sum(e["amount"] for e in EXPENSES)
    total_days = sum(len(s["days"]) for s in STAFF_DATA)

    report = []
    for staff in STAFF_DATA:
        # Simulated data — in production, pull from bookings/invoices
        seed = (staff["id"] * 7 + month * 3) % 15
        completed = 14 + seed
        avg_price = {"doctorate": 500, "masters": 400, "bachelors": 300}.get(staff["degree"], 350)
        if staff["id"] == 8:  # Fadwa — family
            avg_price = 625

        revenue = completed * avg_price
        commission_amount = round(revenue * staff["commission"] / 100)
        cost_share_pct = round(len(staff["days"]) / total_days * 100, 1)
        cost_share = round(len(staff["days"]) / total_days * total_expenses)
        vat_share = round(revenue * VAT_RATE)
        net_value = revenue - commission_amount - cost_share - vat_share

        meets_min = completed >= MIN_SESSIONS
        recommendations = []
        if not meets_min:
            recommendations.append(f"ينقصه {MIN_SESSIONS - completed} جلسة للمعيار")
        if avg_price < 350:
            recommendations.append("سعر منخفض — مراجعة التسعير")
        if not recommendations:
            recommendations.append("أداء ممتاز ✓")

        report.append({
            "staff_id": staff["id"],
            "name": staff["name"],
            "degree": staff["degree"],
            "commission_rate": staff["commission"],
            "work_days": len(staff["days"]),
            "completed_sessions": completed,
            "revenue": revenue,
            "commission_amount": commission_amount,
            "cost_share_percentage": cost_share_pct,
            "cost_share_amount": cost_share,
            "vat_share": vat_share,
            "net_center_value": net_value,
            "meets_minimum": meets_min,
            "recommendations": recommendations,
        })

    total_revenue = sum(r["revenue"] for r in report)
    total_commissions = sum(r["commission_amount"] for r in report)
    total_vat = round(total_revenue * VAT_RATE)
    net_profit = total_revenue - total_commissions - total_expenses - total_vat

    return {
        "month": month,
        "year": year,
        "staff_reports": report,
        "summary": {
            "total_revenue": total_revenue,
            "total_commissions": total_commissions,
            "total_expenses": total_expenses,
            "total_vat": total_vat,
            "net_profit": net_profit,
            "profit_margin": round(net_profit / total_revenue * 100, 1) if total_revenue else 0,
        }
    }

@router.get("/pnl", dependencies=[Depends(require_role("admin"))])
async def get_pnl(month: int = 4, year: int = 2026):
    """تقرير الأرباح والخسائر"""
    value_report = await get_value_report(month, year)
    s = value_report["summary"]

    return {
        "month": month,
        "year": year,
        "revenue": [{"label": "إيرادات الجلسات", "amount": s["total_revenue"]}],
        "direct_costs": [{"label": "عمولات المختصين", "amount": -s["total_commissions"]}],
        "operating_expenses": [{"label": e["name"], "amount": -e["amount"]} for e in EXPENSES],
        "taxes": [{"label": "ضريبة القيمة المضافة 15%", "amount": -s["total_vat"]}],
        "gross_profit": s["total_revenue"] - s["total_commissions"],
        "operating_profit": s["total_revenue"] - s["total_commissions"] - s["total_expenses"],
        "net_profit": s["net_profit"],
        "profit_margin": s["profit_margin"],
    }

@router.get("/cost-distribution", dependencies=[Depends(require_role("admin"))])
async def get_cost_distribution():
    """توزيع التكاليف المشتركة بنسبة أيام الدوام"""
    total_expenses = sum(e["amount"] for e in EXPENSES)
    total_days = sum(len(s["days"]) for s in STAFF_DATA)

    distribution = []
    for staff in STAFF_DATA:
        days = len(staff["days"])
        pct = round(days / total_days * 100, 1)
        share = round(days / total_days * total_expenses)
        distribution.append({
            "staff_id": staff["id"],
            "name": staff["name"],
            "work_days": days,
            "percentage": pct,
            "cost_share": share,
        })

    return {
        "total_expenses": total_expenses,
        "total_work_days": total_days,
        "distribution": distribution,
    }
