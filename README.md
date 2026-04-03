# مركز الرفاه — Wellbeing Center
## النسخة النهائية — أبريل 2026

### Frontend — 10 أنظمة React

| # | الملف | النظام | الحجم |
|---|---|---|---|
| 1 | wellbeing_website.jsx | الموقع الإلكتروني | 28KB |
| 2 | wellbeing_self_assessment.jsx | اختبر نفسك (5 مقاييس) | 26KB |
| 3 | wellbeing_corporate.jsx | برامج الجهات (B2B) | 26KB |
| 4 | wellbeing_bot.jsx | البوت الذكي (**معدّل**) | 42KB |
| 5 | wellbeing_therapist_portal.jsx | بوابة المعالجين (**معدّل**) | 68KB |
| 6 | wellbeing_clinical_files.jsx | ملفات المراجعين (إكلينيكي) | 29KB |
| 7 | wellbeing_booking.jsx | المواعيد والحجوزات | 39KB |
| 8 | wellbeing_invoicing.jsx | الفوترة (زاتكا) | 35KB |
| 9 | wellbeing_accounting.jsx | المحاسبة والتقارير | 33KB |
| 10 | wellbeing_hr_system.jsx | شؤون الموظفين | 36KB |

### Backend — FastAPI + PostgreSQL

- `sql/schema.sql` — 25 جدول
- `app/main.py` — 7 routers, 38 endpoint
- `Dockerfile` + `docker-compose.yml`

### التشغيل المحلي
```bash
cd backend
docker-compose up --build
```

### النشر
راجع محادثة IT-DEPLOY-01

### ملاحظات
- نور الخضير 60% — الباقي 50%
- الرقم الضريبي مؤقت 0000
- RTL عربي بالكامل
