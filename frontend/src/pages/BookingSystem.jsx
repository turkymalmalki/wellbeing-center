import { useState, useMemo, useRef, useEffect } from "react";

// ============================================================
// مركز الرفاه — نظام إدارة المواعيد والحجوزات
// Appointment & Booking System | Arabic RTL
// النظام الأول — مربوط بالـ API
// ============================================================

const API_URL = "https://attractive-grace-production.up.railway.app";

const font = `'Noto Kufi Arabic', 'Tajawal', sans-serif`;

const t = {
  bg: "#060a0e",
  card: "#0c1219",
  cardAlt: "#111a24",
  accent: "#0ea5e9",
  accentDim: "#0284c7",
  accentGlow: "rgba(14,165,233,0.08)",
  green: "#22c55e",
  greenDim: "rgba(34,197,94,0.1)",
  orange: "#f59e0b",
  orangeDim: "rgba(245,158,11,0.1)",
  red: "#ef4444",
  redDim: "rgba(239,68,68,0.1)",
  purple: "#a78bfa",
  purpleDim: "rgba(167,139,250,0.1)",
  text: "#e2e8f0",
  textDim: "#64748b",
  border: "#1e293b",
  inputBg: "#0d1520",
};

// --- ROOMS ---
const ROOMS = [
  { id: "being", name: "Being", color: "#22c55e" },
  { id: "beyond", name: "Beyond", color: "#0ea5e9" },
  { id: "holistic", name: "Holistic", color: "#a78bfa" },
];

// --- DURATIONS ---
const DURATIONS = [
  { mins: 30, label: "30 دقيقة", use: "متابعة سريعة" },
  { mins: 45, label: "45 دقيقة", use: "فردي قياسي" },
  { mins: 60, label: "60 دقيقة", use: "فردي معمق / زوجي" },
  { mins: 90, label: "90 دقيقة", use: "أسري / تقييم شامل" },
];

// --- SPECIALISTS ---
const STAFF = [
  { id: 1, name: "تركي المالكي", days: [0,2,4], room: "being", types: ["فردي","زوجي"], online: true },
  { id: 2, name: "نور الخضير", days: [0,1,3,4], room: "being", types: ["فردي"], online: true },
  { id: 3, name: "عبدالحكيم اليوسف", days: [0,2,3], room: "holistic", types: ["فردي","زوجي"], online: true },
  { id: 4, name: "سلمى الوهيبة", days: [1,3,4], room: "beyond", types: ["فردي","زوجي"], online: true },
  { id: 5, name: "حنان الفايز", days: [1,3], room: "beyond", types: ["فردي"], online: true },
  { id: 6, name: "إيمان الرواف", days: [0,2], room: "beyond", types: ["فردي"], online: true },
  { id: 7, name: "غادة الخضير", days: [1,4], room: "holistic", types: ["فردي"], online: true },
  { id: 8, name: "فدوى الجلبان", days: [1,3,4], room: "holistic", types: ["أسري","زوجي"], online: true },
  { id: 9, name: "رزان بن عبدان", days: [0,2], room: "being", types: ["فردي"], online: true },
  { id: 10, name: "معاذ الحقيلي", days: [1,3,4], room: "being", types: ["فردي"], online: true },
  { id: 11, name: "نورة المصيبيح", days: [2,4], room: "holistic", types: ["فردي"], online: true },
  { id: 12, name: "أرياف القريشي", days: [1,3], room: "beyond", types: ["فردي"], online: true },
];

// days: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu (no Fri=5, Sat=6)
const DAY_NAMES = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const WORK_HOURS_START = 9; // 9 AM
const WORK_HOURS_END = 21; // 9 PM

// --- SAMPLE BOOKINGS ---
function generateInitialBookings() {
  const bookings = [];
  const base = new Date(2026, 3, 5); // April 5, 2026 (Sunday)
  let counter = 1;

  STAFF.forEach(staff => {
    staff.days.forEach(dayIdx => {
      const date = new Date(base);
      date.setDate(base.getDate() + dayIdx);
      const dateStr = formatDate(date);

      // 2-3 bookings per day per staff
      const slots = [9, 10.5, 14, 16];
      const numBookings = 2 + (staff.id % 2);
      for (let i = 0; i < numBookings && i < slots.length; i++) {
        const hour = slots[i];
        const duration = i === 0 ? 45 : 60;
        const isOnline = i % 3 === 0;
        bookings.push({
          id: `B-${String(counter++).padStart(4,"0")}`,
          staffId: staff.id,
          staffName: staff.name,
          date: dateStr,
          startHour: hour,
          duration,
          room: isOnline ? null : staff.room,
          isOnline,
          clientName: ["أحمد","سارة","محمد","نورة","فهد","ريم","خالد","هند","عمر","لمى"][counter % 10] + " " + ["العتيبي","القحطاني","الشمري","الدوسري","المطيري"][counter % 5],
          clientPhone: "05" + String(50000000 + counter * 1111),
          type: staff.types[0],
          status: i === 2 ? "ملغاة" : "مؤكد",
          refNumber: `REF-${String(1000 + counter)}`,
        });
      }
    });
  });
  return bookings;
}

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function getWeekDates(baseDate) {
  const d = new Date(baseDate);
  const dayOfWeek = d.getDay();
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - dayOfWeek);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const dd = new Date(sunday);
    dd.setDate(sunday.getDate() + i);
    dates.push(dd);
  }
  return dates;
}

function timeToStr(hour) {
  const h = Math.floor(hour);
  const m = (hour - h) * 60;
  const period = h >= 12 ? "م" : "ص";
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${String(Math.round(m)).padStart(2,"0")} ${period}`;
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function BookingSystem() {
  const [bookings, setBookings] = useState(generateInitialBookings);
  const [activeTab, setActiveTab] = useState("calendar");
  const [currentWeek, setCurrentWeek] = useState(new Date(2026, 3, 5));
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [waitlist, setWaitlist] = useState([
    { id: "W-001", clientName: "منال الحارثي", phone: "0551234567", staffId: 2, staffName: "نور الخضير", priority: "عالي", addedDate: "2026-04-03", status: "بانتظار" },
    { id: "W-002", clientName: "سعود العمري", phone: "0559876543", staffId: 1, staffName: "تركي المالكي", priority: "منخفض", addedDate: "2026-04-04", status: "بانتظار" },
  ]);

  const weekDates = getWeekDates(currentWeek);

  const tabs = [
    { id: "calendar", label: "التقويم", icon: "📅" },
    { id: "bookings", label: "الحجوزات", icon: "📋" },
    { id: "newBooking", label: "حجز جديد", icon: "➕" },
    { id: "waitlist", label: "قائمة الانتظار", icon: "⏳" },
  ];

  // ---- CALENDAR VIEW ----
  function CalendarTab() {
    const hours = [];
    for (let h = WORK_HOURS_START; h < WORK_HOURS_END; h++) hours.push(h);
    const workDays = weekDates.filter(d => d.getDay() !== 5 && d.getDay() !== 6);

    const filteredBookings = bookings.filter(b => {
      if (selectedStaff && b.staffId !== selectedStaff) return false;
      if (selectedRoom && b.room !== selectedRoom && !b.isOnline) return false;
      return b.status !== "ملغاة";
    });

    return (
      <div>
        {/* Filters */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <button onClick={() => { const d = new Date(currentWeek); d.setDate(d.getDate()-7); setCurrentWeek(d); }}
              style={navBtnStyle}>→</button>
            <span style={{ fontSize: 13, fontWeight: 700, padding: "0 8px", minWidth: 140, textAlign: "center" }}>
              {weekDates[0].getDate()}/{weekDates[0].getMonth()+1} — {weekDates[6].getDate()}/{weekDates[6].getMonth()+1}
            </span>
            <button onClick={() => { const d = new Date(currentWeek); d.setDate(d.getDate()+7); setCurrentWeek(d); }}
              style={navBtnStyle}>←</button>
          </div>

          <select value={selectedStaff || ""} onChange={e => setSelectedStaff(e.target.value ? +e.target.value : null)}
            style={selectStyle}>
            <option value="">كل المختصين</option>
            {STAFF.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <select value={selectedRoom || ""} onChange={e => setSelectedRoom(e.target.value || null)}
            style={selectStyle}>
            <option value="">كل الغرف</option>
            {ROOMS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>

        {/* Room legend */}
        <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
          {ROOMS.map(r => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: t.textDim }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: r.color }} />
              {r.name}
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: t.textDim }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: t.orange, opacity: 0.6 }} />
            أونلاين
          </div>
        </div>

        {/* Calendar Grid */}
        <div style={{
          background: t.card, border: `1px solid ${t.border}`, borderRadius: 14,
          overflow: "hidden",
        }}>
          <div style={{ overflowX: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: `60px repeat(${workDays.length}, 1fr)`, minWidth: 700 }}>
              {/* Header row */}
              <div style={{ padding: 8, background: t.cardAlt, borderBottom: `1px solid ${t.border}` }} />
              {workDays.map((d, i) => {
                const isToday = formatDate(d) === formatDate(new Date(2026,3,6));
                return (
                  <div key={i} style={{
                    padding: "10px 6px", background: t.cardAlt,
                    borderBottom: `1px solid ${t.border}`,
                    borderRight: i > 0 ? `1px solid ${t.border}22` : "none",
                    textAlign: "center",
                  }}>
                    <div style={{ fontSize: 11, color: isToday ? t.accent : t.textDim, fontWeight: 600 }}>
                      {DAY_NAMES[d.getDay()]}
                    </div>
                    <div style={{
                      fontSize: 16, fontWeight: 800,
                      color: isToday ? t.accent : t.text,
                      background: isToday ? t.accentGlow : "transparent",
                      borderRadius: 8, padding: "2px 6px", display: "inline-block",
                    }}>
                      {d.getDate()}
                    </div>
                  </div>
                );
              })}

              {/* Time rows */}
              {hours.map(hour => (
                <>
                  <div key={`h-${hour}`} style={{
                    padding: "6px 4px", fontSize: 10, color: t.textDim,
                    textAlign: "center", borderBottom: `1px solid ${t.border}11`,
                    height: 56, display: "flex", alignItems: "flex-start", justifyContent: "center",
                  }}>
                    {timeToStr(hour)}
                  </div>
                  {workDays.map((d, di) => {
                    const dateStr = formatDate(d);
                    const cellBookings = filteredBookings.filter(b =>
                      b.date === dateStr && Math.floor(b.startHour) === hour
                    );
                    return (
                      <div key={`c-${hour}-${di}`} style={{
                        borderBottom: `1px solid ${t.border}11`,
                        borderRight: di > 0 ? `1px solid ${t.border}11` : "none",
                        padding: 2, height: 56, position: "relative",
                      }}>
                        {cellBookings.map(bk => {
                          const roomObj = ROOMS.find(r => r.id === bk.room);
                          const color = bk.isOnline ? t.orange : (roomObj?.color || t.accent);
                          return (
                            <div key={bk.id} onClick={() => setSelectedBooking(bk)}
                              style={{
                                background: color + "18", border: `1px solid ${color}44`,
                                borderRadius: 6, padding: "3px 6px", marginBottom: 2,
                                cursor: "pointer", fontSize: 10, lineHeight: 1.5,
                                borderRight: `3px solid ${color}`,
                                overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis",
                              }}>
                              <div style={{ fontWeight: 700, color }}>{bk.staffName.split(" ")[0]}</div>
                              <div style={{ color: t.textDim }}>{bk.clientName.split(" ")[0]} • {bk.duration}د</div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        </div>

        {/* Friday/Saturday indicator */}
        <div style={{
          marginTop: 12, padding: "8px 14px", borderRadius: 8,
          background: t.redDim, border: `1px solid ${t.red}22`,
          fontSize: 11, color: t.red, textAlign: "center",
        }}>
          🚫 الجمعة والسبت معطّلان — لا يظهران في الحجز ولا يُقبل أي موعد فيهما
        </div>
      </div>
    );
  }

  // ---- BOOKINGS LIST ----
  function BookingsTab() {
    const [statusFilter, setStatusFilter] = useState("الكل");
    const filtered = statusFilter === "الكل" ? bookings : bookings.filter(b => b.status === statusFilter);

    return (
      <div>
        <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
          {["الكل", "مؤكد", "ملغاة", "مكتملة", "لم يحضر"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)} style={{
              padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              border: `1px solid ${statusFilter === f ? t.accent : t.border}`,
              background: statusFilter === f ? t.accentGlow : "transparent",
              color: statusFilter === f ? t.accent : t.textDim,
              cursor: "pointer", fontFamily: font,
            }}>{f}</button>
          ))}
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["الرقم المرجعي","التاريخ","الوقت","المراجع","المختص","النوع","المدة","الغرفة","القناة","الحالة"].map(h => (
                    <th key={h} style={{ padding: "12px 8px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 30).map(bk => {
                  const roomObj = ROOMS.find(r => r.id === bk.room);
                  return (
                    <tr key={bk.id} style={{ borderBottom: `1px solid ${t.border}11`, cursor: "pointer" }}
                      onClick={() => setSelectedBooking(bk)}
                      onMouseEnter={e => e.currentTarget.style.background = t.cardAlt}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "10px 8px", fontWeight: 600, color: t.accent, fontSize: 12 }}>{bk.refNumber}</td>
                      <td style={{ padding: "10px 8px", fontSize: 12 }}>{bk.date}</td>
                      <td style={{ padding: "10px 8px", fontSize: 12 }}>{timeToStr(bk.startHour)}</td>
                      <td style={{ padding: "10px 8px" }}>{bk.clientName}</td>
                      <td style={{ padding: "10px 8px", fontSize: 12 }}>{bk.staffName}</td>
                      <td style={{ padding: "10px 8px", fontSize: 12 }}>{bk.type}</td>
                      <td style={{ padding: "10px 8px", fontSize: 12 }}>{bk.duration}د</td>
                      <td style={{ padding: "10px 8px" }}>
                        {roomObj ? <span style={{ color: roomObj.color, fontWeight: 600, fontSize: 12 }}>{roomObj.name}</span> : "—"}
                      </td>
                      <td style={{ padding: "10px 8px" }}>
                        <span style={{
                          padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                          background: bk.isOnline ? t.orangeDim : t.greenDim,
                          color: bk.isOnline ? t.orange : t.green,
                        }}>{bk.isOnline ? "أونلاين" : "حضوري"}</span>
                      </td>
                      <td style={{ padding: "10px 8px" }}>
                        <span style={{
                          padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                          background: bk.status === "مؤكد" ? t.greenDim : bk.status === "ملغاة" ? t.redDim : t.orangeDim,
                          color: bk.status === "مؤكد" ? t.green : bk.status === "ملغاة" ? t.red : t.orange,
                        }}>{bk.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ---- NEW BOOKING ----
  function NewBookingTab() {
    const [form, setForm] = useState({ staffId: "", date: "2026-04-06", time: "10", duration: 45, isOnline: false, clientName: "", clientPhone: "", clientEmail: "", type: "فردي" });
    const [result, setResult] = useState(null);
    const [alternatives, setAlternatives] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const staff = form.staffId ? STAFF.find(s => s.id === +form.staffId) : null;

    async function tryBook(e) {
      if (e) e.preventDefault();
      if (isLoading) return;
      
      if (!form.staffId || !form.clientName || !form.clientPhone) {
        setResult({ ok: false, msg: "يرجى تعبئة جميع الحقول المطلوبة" });
        return;
      }

      setIsLoading(true);
      setResult({ ok: false, msg: "⏳ جاري الحجز..." });
      setAlternatives([]);

      // Convert time from decimal (10.5) to HH:MM format ("10:30")
      const timeNum = parseFloat(form.time);
      const hours = Math.floor(timeNum);
      const minutes = Math.round((timeNum - hours) * 60);
      const timeStr = `${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}`;

      const body = {
        staff_id: +form.staffId,
        date: form.date,
        start_time: timeStr,
        duration: form.duration,
        mode: form.isOnline ? "online" : "onsite",
        session_type: form.type === "فردي" ? "individual" : form.type === "زوجي" ? "couples" : form.type === "أسري" ? "family" : "individual",
        client_name: form.clientName,
        client_phone: form.clientPhone,
        client_email: form.clientEmail || null,
      };

      try {
        const res = await fetch(`${API_URL}/api/bookings/public`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (res.ok) {
          const data = await res.json();
          // Add to local state for immediate UI update
          const staff = STAFF.find(s => s.id === +form.staffId);
          const newBooking = {
            id: data.booking.id,
            staffId: +form.staffId,
            staffName: staff?.name || "",
            date: form.date,
            startHour: timeNum,
            duration: form.duration,
            room: data.booking.room || null,
            isOnline: form.isOnline,
            clientName: form.clientName,
            clientPhone: form.clientPhone,
            type: form.type,
            status: "مؤكد",
            refNumber: data.ref_number,
          };
          setBookings(prev => [...prev, newBooking]);
          setResult({ ok: true, msg: `✅ تم الحجز بنجاح! الرقم المرجعي: ${data.ref_number}` });
          setAlternatives([]);
        } else {
          const err = await res.json();
          const detail = err.detail;
          if (typeof detail === "object" && detail.alternatives) {
            setResult({ ok: false, msg: detail.message });
            // Convert API alternatives to local format
            const alts = detail.alternatives.map(a => ({
              date: a.date,
              time: a.time,
              label: a.label,
            }));
            setAlternatives(alts);
          } else {
            setResult({ ok: false, msg: typeof detail === "string" ? detail : detail?.message || "حدث خطأ" });
          }
        }
      } catch (e) {
        console.error("Booking error:", e);
        setResult({ ok: false, msg: "❌ خطأ في الاتصال بالخادم. حاول مرة أخرى." });
      } finally {
        setIsLoading(false);
      }
    }

    return (
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 20 }}>➕ حجز جديد</div>

          {/* Staff */}
          <Field label="المختص *">
            <select value={form.staffId} onChange={e => setForm({...form, staffId: e.target.value})} style={inputStyle}>
              <option value="">اختر المختص</option>
              {STAFF.map(s => <option key={s.id} value={s.id}>{s.name} — {s.types.join("/")}</option>)}
            </select>
          </Field>

          {/* Date */}
          <Field label="التاريخ *">
            <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} style={inputStyle} />
          </Field>

          {/* Time */}
          <Field label="الوقت *">
            <select value={form.time} onChange={e => setForm({...form, time: e.target.value})} style={inputStyle}>
              {Array.from({length: (WORK_HOURS_END - WORK_HOURS_START) * 2}, (_, i) => {
                const h = WORK_HOURS_START + i * 0.5;
                return <option key={h} value={h}>{timeToStr(h)}</option>;
              })}
            </select>
          </Field>

          {/* Duration */}
          <Field label="المدة">
            <div style={{ display: "flex", gap: 6 }}>
              {DURATIONS.map(d => (
                <button key={d.mins} onClick={() => setForm({...form, duration: d.mins})} style={{
                  flex: 1, padding: "8px 4px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                  border: `1px solid ${form.duration === d.mins ? t.accent : t.border}`,
                  background: form.duration === d.mins ? t.accentGlow : "transparent",
                  color: form.duration === d.mins ? t.accent : t.textDim,
                  cursor: "pointer", fontFamily: font,
                }}>{d.mins}د</button>
              ))}
            </div>
          </Field>

          {/* Online/Onsite */}
          <Field label="القناة">
            <div style={{ display: "flex", gap: 8 }}>
              {[{ label: "حضوري", val: false }, { label: "أونلاين", val: true }].map(opt => (
                <button key={String(opt.val)} onClick={() => setForm({...form, isOnline: opt.val})} style={{
                  flex: 1, padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                  border: `1px solid ${form.isOnline === opt.val ? t.accent : t.border}`,
                  background: form.isOnline === opt.val ? t.accentGlow : "transparent",
                  color: form.isOnline === opt.val ? t.accent : t.textDim,
                  cursor: "pointer", fontFamily: font,
                }}>{opt.label}</button>
              ))}
            </div>
            {form.isOnline && <div style={{ fontSize: 11, color: t.orange, marginTop: 6 }}>💻 لا تُحجز غرفة — رابط Zoom يُرسل تلقائياً</div>}
          </Field>

          {/* Client info */}
          <Field label="اسم المراجع *">
            <input type="text" value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} placeholder="الاسم الثلاثي" style={inputStyle} />
          </Field>
          <Field label="رقم الجوال *">
            <input type="tel" value={form.clientPhone} onChange={e => setForm({...form, clientPhone: e.target.value})} placeholder="05XXXXXXXX" style={inputStyle} />
          </Field>
          <Field label="البريد الإلكتروني (اختياري)">
            <input type="email" value={form.clientEmail} onChange={e => setForm({...form, clientEmail: e.target.value})} placeholder="email@example.com" style={inputStyle} />
          </Field>

          {/* Book button */}
          <button type="button" onClick={tryBook} disabled={isLoading} style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: isLoading ? t.textDim : `linear-gradient(135deg, ${t.accent}, ${t.accentDim})`,
            color: "#fff", fontSize: 15, fontWeight: 700,
            cursor: isLoading ? "not-allowed" : "pointer", fontFamily: font, marginTop: 10,
            opacity: isLoading ? 0.6 : 1,
          }}>
            {isLoading ? "⏳ جاري الحجز..." : "تأكيد الحجز"}
          </button>

          {/* Result */}
          {result && (
            <div style={{
              marginTop: 14, padding: 14, borderRadius: 12,
              background: result.ok ? t.greenDim : t.redDim,
              border: `1px solid ${result.ok ? t.green : t.red}33`,
              fontSize: 13, color: result.ok ? t.green : t.red, lineHeight: 2,
            }}>
              {result.msg}
            </div>
          )}

          {/* Alternatives */}
          {alternatives.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: t.accent, marginBottom: 8 }}>📌 بدائل متاحة:</div>
              {alternatives.map((alt, i) => (
                <button key={i} onClick={() => setForm({...form, date: alt.date, time: String(alt.time)})}
                  style={{
                    display: "block", width: "100%", padding: "10px 14px", borderRadius: 10,
                    border: `1px solid ${t.accent}33`, background: t.accentGlow,
                    color: t.accent, fontSize: 13, fontWeight: 600, marginBottom: 6,
                    cursor: "pointer", fontFamily: font, textAlign: "right",
                  }}>
                  {alt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- WAITLIST (الفجوة 8) ----
  function WaitlistTab() {
    return (
      <div>
        <div style={{
          background: t.accentGlow, border: `1px solid ${t.accent}22`, borderRadius: 12,
          padding: 14, marginBottom: 20, fontSize: 12, color: t.accent, lineHeight: 2,
        }}>
          <strong>⏳ قائمة الانتظار</strong> — عند إلغاء موعد يُبلّغ أول شخص تلقائياً عبر SMS.
          مهلة التأكيد: 4 ساعات قبل الانتقال للتالي.
          الأولوية: مستوى الخطورة أولاً، ثم الترتيب الزمني.
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["#","المراجع","الجوال","المختص المطلوب","الأولوية","تاريخ الإضافة","الحالة",""].map(h => (
                    <th key={h} style={{ padding: "12px 8px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {waitlist.map(w => (
                  <tr key={w.id} style={{ borderBottom: `1px solid ${t.border}22` }}>
                    <td style={{ padding: "10px 8px", fontWeight: 600, color: t.accent, fontSize: 12 }}>{w.id}</td>
                    <td style={{ padding: "10px 8px" }}>{w.clientName}</td>
                    <td style={{ padding: "10px 8px", fontSize: 12 }}>{w.phone}</td>
                    <td style={{ padding: "10px 8px", fontSize: 12 }}>{w.staffName}</td>
                    <td style={{ padding: "10px 8px" }}>
                      <span style={{
                        padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                        background: w.priority === "عالي" ? t.redDim : w.priority === "متوسط" ? t.orangeDim : t.greenDim,
                        color: w.priority === "عالي" ? t.red : w.priority === "متوسط" ? t.orange : t.green,
                      }}>{w.priority}</span>
                    </td>
                    <td style={{ padding: "10px 8px", fontSize: 12 }}>{w.addedDate}</td>
                    <td style={{ padding: "10px 8px" }}>
                      <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600, background: t.orangeDim, color: t.orange }}>{w.status}</span>
                    </td>
                    <td style={{ padding: "10px 8px" }}>
                      <button onClick={() => setWaitlist(prev => prev.filter(x => x.id !== w.id))}
                        style={{ background: "transparent", border: "none", color: t.red, cursor: "pointer", fontSize: 12 }}>حذف</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ---- BOOKING DETAIL MODAL ----
  function BookingModal() {
    if (!selectedBooking) return null;
    const bk = selectedBooking;
    const roomObj = ROOMS.find(r => r.id === bk.room);

    function updateStatus(newStatus) {
      setBookings(prev => prev.map(b => b.id === bk.id ? {...b, status: newStatus} : b));
      setSelectedBooking({...bk, status: newStatus});
    }

    return (
      <div style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        display: "flex", justifyContent: "center", alignItems: "center", zIndex: 100, padding: 16,
      }} onClick={() => setSelectedBooking(null)}>
        <div style={{
          background: t.card, border: `1px solid ${t.border}`, borderRadius: 18,
          padding: 24, width: "100%", maxWidth: 420,
        }} onClick={e => e.stopPropagation()}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>تفاصيل الحجز</div>
            <span style={{
              padding: "4px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              background: bk.status === "مؤكد" ? t.greenDim : bk.status === "ملغاة" ? t.redDim : t.orangeDim,
              color: bk.status === "مؤكد" ? t.green : bk.status === "ملغاة" ? t.red : t.orange,
            }}>{bk.status}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            {[
              { l: "الرقم المرجعي", v: bk.refNumber },
              { l: "التاريخ", v: bk.date },
              { l: "الوقت", v: timeToStr(bk.startHour) },
              { l: "المدة", v: bk.duration + " دقيقة" },
              { l: "المراجع", v: bk.clientName },
              { l: "المختص", v: bk.staffName },
              { l: "النوع", v: bk.type },
              { l: "القناة", v: bk.isOnline ? "أونلاين" : "حضوري" },
              { l: "الغرفة", v: roomObj ? roomObj.name : "—" },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ fontSize: 10, color: t.textDim, marginBottom: 2 }}>{item.l}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.v}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {bk.status === "مؤكد" && (
              <>
                <button onClick={() => updateStatus("مكتملة")} style={actionBtn(t.green, t.greenDim)}>✅ مكتملة</button>
                <button onClick={() => updateStatus("لم يحضر")} style={actionBtn(t.orange, t.orangeDim)}>⚠️ لم يحضر</button>
                <button onClick={() => updateStatus("ملغاة")} style={actionBtn(t.red, t.redDim)}>❌ إلغاء</button>
              </>
            )}
            <button onClick={() => setSelectedBooking(null)} style={{
              padding: "8px 16px", borderRadius: 8, border: `1px solid ${t.border}`,
              background: "transparent", color: t.textDim, fontSize: 12,
              cursor: "pointer", fontFamily: font,
            }}>إغلاق</button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div style={{ direction: "rtl", fontFamily: font, background: t.bg, color: t.text, minHeight: "100vh", padding: 20 }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;700;800&display=swap" rel="stylesheet" />

      <div style={{ maxWidth: 1200, margin: "0 auto 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: `linear-gradient(135deg, ${t.accent}, ${t.accentDim})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, fontWeight: 800, color: "#fff",
          }}>W</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17 }}>إدارة المواعيد والحجوزات</div>
            <div style={{ fontSize: 11, color: t.textDim }}>مركز الرفاه — 3 غرف • 12 مختصاً</div>
          </div>
        </div>
      </div>

      <div style={{
        maxWidth: 1200, margin: "0 auto 20px",
        display: "flex", gap: 4, background: t.card,
        borderRadius: 14, padding: 4, border: `1px solid ${t.border}`, overflowX: "auto",
      }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: "10px 16px", borderRadius: 10, border: "none",
            background: activeTab === tab.id ? t.accentGlow : "transparent",
            color: activeTab === tab.id ? t.accent : t.textDim,
            fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: font,
            whiteSpace: "nowrap", borderBottom: activeTab === tab.id ? `2px solid ${t.accent}` : "2px solid transparent",
          }}>{tab.icon} {tab.label}</button>
        ))}
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {activeTab === "calendar" && <CalendarTab />}
        {activeTab === "bookings" && <BookingsTab />}
        {activeTab === "newBooking" && <NewBookingTab />}
        {activeTab === "waitlist" && <WaitlistTab />}
      </div>

      <BookingModal />

      <style>{`
        * { scrollbar-width: thin; scrollbar-color: ${t.accentDim} transparent; }
        *::-webkit-scrollbar { width: 4px; height: 4px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: ${t.accentDim}; border-radius: 4px; }
      `}</style>
    </div>
  );
}

// ---- SHARED STYLES ----
function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 10,
  border: "1px solid #1e293b", background: "#0d1520",
  color: "#e2e8f0", fontSize: 14, fontFamily: `'Noto Kufi Arabic', 'Tajawal', sans-serif`,
  outline: "none", direction: "rtl", boxSizing: "border-box",
};

const selectStyle = {
  padding: "7px 12px", borderRadius: 8, border: "1px solid #1e293b",
  background: "#0d1520", color: "#e2e8f0", fontSize: 12,
  fontFamily: `'Noto Kufi Arabic', 'Tajawal', sans-serif`,
};

const navBtnStyle = {
  padding: "6px 12px", borderRadius: 8, border: "1px solid #1e293b",
  background: "transparent", color: "#e2e8f0", fontSize: 14,
  cursor: "pointer", fontFamily: `'Noto Kufi Arabic', 'Tajawal', sans-serif`,
};

function actionBtn(color, bg) {
  return {
    padding: "8px 14px", borderRadius: 8, border: `1px solid ${color}33`,
    background: bg, color, fontSize: 12, fontWeight: 600,
    cursor: "pointer", fontFamily: `'Noto Kufi Arabic', 'Tajawal', sans-serif`,
  };
}
