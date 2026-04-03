import { useState, useMemo } from "react";

// ============================================================
// مركز الرفاه — نظام شؤون الموظفين والعمولات
// HR & Commission System | Arabic RTL
// رمز المحادثة: IT-BUILD-03
// ============================================================

const font = `'Noto Kufi Arabic', 'Tajawal', sans-serif`;

const theme = {
  bg: "#06090b",
  card: "#0d1117",
  cardAlt: "#111820",
  accent: "#58a6ff",
  accentDim: "#1f6feb",
  accentGlow: "rgba(88,166,255,0.08)",
  green: "#3fb950",
  greenDim: "rgba(63,185,80,0.12)",
  orange: "#d29922",
  orangeDim: "rgba(210,153,34,0.12)",
  red: "#f85149",
  redDim: "rgba(248,81,73,0.1)",
  text: "#e6edf3",
  textDim: "#7d8590",
  border: "#21262d",
  inputBg: "#0d1117",
  hover: "#161b22",
};

// --- DATA: Specialists (from approved docs) ---
const initialStaff = [
  { id: 1, name: "تركي المالكي", degree: "ماجستير إكلينيكي", speciality: "الهوية، الصدمات، الوجودي", commission: 50, types: ["فردي", "زوجي"], days: ["الأحد", "الثلاثاء", "الخميس"], room: "Being", status: "نشط", prices: { "فردي 45": 350, "فردي 60": 450, "زوجي 60": 550 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 2, name: "نور الخضير", degree: "ماجستير إكلينيكي", speciality: "القلق، الهلع، الشخصية الحدية", commission: 60, types: ["فردي"], days: ["الأحد", "الاثنين", "الأربعاء", "الخميس"], room: "Being", status: "نشط", prices: { "فردي 45": 400, "فردي 60": 500 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 3, name: "عبدالحكيم اليوسف", degree: "ماجستير إكلينيكي", speciality: "إكلينيكي عام + زوجي", commission: 50, types: ["فردي", "زوجي"], days: ["الأحد", "الثلاثاء", "الأربعاء"], room: "Holistic", status: "نشط", prices: { "فردي 45": 350, "فردي 60": 450, "زوجي 60": 550 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 4, name: "سلمى الوهيبة", degree: "ماجستير إكلينيكي", speciality: "إكلينيكي عام + زوجي", commission: 50, types: ["فردي", "زوجي"], days: ["الاثنين", "الأربعاء", "الخميس"], room: "Beyond", status: "نشط", prices: { "فردي 45": 350, "فردي 60": 450, "زوجي 60": 550 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 5, name: "حنان الفايز", degree: "دكتوراه إكلينيكي", speciality: "إكلينيكي متقدم", commission: 50, types: ["فردي"], days: ["الاثنين", "الأربعاء"], room: "Beyond", status: "نشط", prices: { "فردي 45": 450, "فردي 60": 550 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 6, name: "إيمان الرواف", degree: "دكتوراه إكلينيكي", speciality: "إكلينيكي متقدم", commission: 50, types: ["فردي"], days: ["الأحد", "الثلاثاء"], room: "Beyond", status: "نشط", prices: { "فردي 45": 450, "فردي 60": 550 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 7, name: "غادة الخضير", degree: "دكتوراه إكلينيكي", speciality: "إكلينيكي متقدم", commission: 50, types: ["فردي"], days: ["الاثنين", "الخميس"], room: "Holistic", status: "نشط", prices: { "فردي 45": 450, "فردي 60": 550 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 8, name: "فدوى الجلبان", degree: "ماجستير علاج أسري", speciality: "أسري وزوجي", commission: 50, types: ["أسري", "زوجي"], days: ["الاثنين", "الأربعاء", "الخميس"], room: "Holistic", status: "نشط", prices: { "زوجي 60": 550, "أسري 90": 700 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 9, name: "رزان بن عبدان", degree: "ماجستير إكلينيكي", speciality: "إكلينيكي عام", commission: 50, types: ["فردي"], days: ["الأحد", "الثلاثاء"], room: "Being", status: "نشط", prices: { "فردي 45": 300, "فردي 60": 400 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 10, name: "معاذ الحقيلي", degree: "ماجستير إكلينيكي", speciality: "إكلينيكي عام", commission: 50, types: ["فردي"], days: ["الاثنين", "الأربعاء", "الخميس"], room: "Being", status: "نشط", prices: { "فردي 45": 300, "فردي 60": 400 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 11, name: "نورة المصيبيح", degree: "بكالوريوس إكلينيكي", speciality: "إكلينيكي عام", commission: 50, types: ["فردي"], days: ["الثلاثاء", "الخميس"], room: "Holistic", status: "نشط", prices: { "فردي 45": 250, "فردي 60": 350 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
  { id: 12, name: "أرياف القريشي", degree: "بكالوريوس إكلينيكي", speciality: "إكلينيكي عام", commission: 50, types: ["فردي"], days: ["الاثنين", "الأربعاء"], room: "Beyond", status: "نشط", prices: { "فردي 45": 250, "فردي 60": 350 }, iban: "", phone: "", email: "", contractStart: "2026-01-01", contractEnd: "2027-01-01", contractType: "مقاولة مستقلة" },
];

// --- Sample session data for demo ---
function generateSampleSessions(staffId, month) {
  const rng = (staffId * 7 + month * 13) % 30;
  const count = 12 + (rng % 18);
  const sessions = [];
  for (let i = 0; i < count; i++) {
    const day = 1 + (i * 2) % 28;
    const types = ["فردي 45", "فردي 60", "زوجي 60", "أسري 90"];
    const type = types[(staffId + i) % types.length];
    sessions.push({
      id: `S-${staffId}-${month}-${i}`,
      date: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      type,
      status: i % 8 === 0 ? "ملغاة" : i % 12 === 0 ? "لم يحضر" : "مكتملة",
      paid: i % 8 !== 0,
    });
  }
  return sessions;
}

// --- Leave requests sample ---
const initialLeaves = [
  { id: 1, staffId: 1, staffName: "تركي المالكي", from: "2026-04-10", to: "2026-04-12", reason: "إجازة شخصية", status: "معلّقة" },
  { id: 2, staffId: 2, staffName: "نور الخضير", from: "2026-04-20", to: "2026-04-20", reason: "موعد طبي", status: "موافق عليها" },
];

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function HRSystem() {
  const [staff, setStaff] = useState(initialStaff);
  const [leaves, setLeaves] = useState(initialLeaves);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(4); // April
  const [editingStaff, setEditingStaff] = useState(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: "📊" },
    { id: "staff", label: "المختصون", icon: "👥" },
    { id: "payroll", label: "المستحقات", icon: "💰" },
    { id: "leaves", label: "الإجازات", icon: "📅" },
    { id: "contracts", label: "العقود", icon: "📄" },
  ];

  const activeStaff = staff.filter(s => s.status === "نشط");
  const totalDays = activeStaff.reduce((sum, s) => sum + s.days.length, 0);

  // ---- OVERVIEW ----
  function OverviewTab() {
    const allSessions = activeStaff.flatMap(s => {
      const sessions = generateSampleSessions(s.id, selectedMonth);
      return sessions.map(ss => ({ ...ss, staffName: s.name, staffId: s.id, commission: s.commission, price: s.prices[ss.type] || 350 }));
    });
    const completed = allSessions.filter(s => s.status === "مكتملة");
    const cancelled = allSessions.filter(s => s.status === "ملغاة");
    const noShow = allSessions.filter(s => s.status === "لم يحضر");
    const totalRevenue = completed.filter(s => s.paid).reduce((sum, s) => sum + s.price, 0);
    const totalCommissions = completed.filter(s => s.paid).reduce((sum, s) => {
      const st = staff.find(x => x.id === s.staffId);
      return sum + (s.price * (st?.commission || 50) / 100);
    }, 0);

    const stats = [
      { label: "المختصون النشطون", value: activeStaff.length, icon: "👥", color: theme.accent },
      { label: "الجلسات المكتملة", value: completed.length, icon: "✅", color: theme.green },
      { label: "الإيرادات (قبل الضريبة)", value: totalRevenue.toLocaleString() + " ر.س", icon: "💰", color: theme.accent },
      { label: "إجمالي العمولات", value: totalCommissions.toLocaleString() + " ر.س", icon: "📤", color: theme.orange },
      { label: "صافي المركز", value: (totalRevenue - totalCommissions).toLocaleString() + " ر.س", icon: "🏦", color: theme.green },
      { label: "نسبة الإلغاء", value: ((cancelled.length / allSessions.length) * 100).toFixed(1) + "%", icon: "❌", color: theme.red },
    ];

    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12, marginBottom: 20 }}>
          {stats.map((st, i) => (
            <div key={i} style={{
              background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 14,
              padding: "16px", display: "flex", flexDirection: "column", gap: 8,
            }}>
              <div style={{ fontSize: 12, color: theme.textDim }}>{st.icon} {st.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: st.color }}>{st.value}</div>
            </div>
          ))}
        </div>

        {/* Top performers */}
        <div style={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: theme.text }}>📈 أداء المختصين — شهر {selectedMonth}/2026</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${theme.border}` }}>
                  {["المختص", "الجلسات", "الإيرادات", "العمولة", "صافي المركز", "الحالة"].map(h => (
                    <th key={h} style={{ padding: "10px 8px", textAlign: "right", color: theme.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeStaff.map(s => {
                  const sessions = generateSampleSessions(s.id, selectedMonth);
                  const done = sessions.filter(x => x.status === "مكتملة" && x.paid);
                  const rev = done.reduce((sum, x) => sum + (s.prices[x.type] || 350), 0);
                  const comm = rev * s.commission / 100;
                  const net = rev - comm;
                  const meetsMin = done.length >= 20;
                  return (
                    <tr key={s.id} style={{ borderBottom: `1px solid ${theme.border}11`, cursor: "pointer" }}
                      onClick={() => { setSelectedStaff(s.id); setActiveTab("payroll"); }}>
                      <td style={{ padding: "10px 8px", fontWeight: 600 }}>{s.name}</td>
                      <td style={{ padding: "10px 8px" }}>{done.length}</td>
                      <td style={{ padding: "10px 8px", color: theme.accent }}>{rev.toLocaleString()}</td>
                      <td style={{ padding: "10px 8px", color: theme.orange }}>{comm.toLocaleString()} ({s.commission}%)</td>
                      <td style={{ padding: "10px 8px", color: theme.green }}>{net.toLocaleString()}</td>
                      <td style={{ padding: "10px 8px" }}>
                        <span style={{
                          padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600,
                          background: meetsMin ? theme.greenDim : theme.redDim,
                          color: meetsMin ? theme.green : theme.red,
                        }}>
                          {meetsMin ? "فوق المعيار" : "تحت المعيار"}
                        </span>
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

  // ---- STAFF LIST ----
  function StaffTab() {
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {staff.map(s => (
            <div key={s.id} style={{
              background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 14,
              padding: 16, cursor: "pointer", transition: "border-color 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = theme.accent}
              onMouseLeave={e => e.currentTarget.style.borderColor = theme.border}
              onClick={() => setEditingStaff(s.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: theme.textDim }}>{s.degree}</div>
                </div>
                <span style={{
                  padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600,
                  background: s.status === "نشط" ? theme.greenDim : s.status === "متوقف" ? theme.orangeDim : theme.redDim,
                  color: s.status === "نشط" ? theme.green : s.status === "متوقف" ? theme.orange : theme.red,
                }}>
                  {s.status}
                </span>
              </div>
              <div style={{ fontSize: 12, color: theme.textDim, lineHeight: 2 }}>
                <div>التخصص: {s.speciality}</div>
                <div>الأيام: {s.days.join(" — ")}</div>
                <div>الغرفة: {s.room}</div>
                <div>العمولة: <span style={{ color: s.commission === 60 ? theme.orange : theme.accent, fontWeight: 700 }}>{s.commission}%</span></div>
                <div>الجلسات: {s.types.join(" / ")}</div>
              </div>
              <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
                {Object.entries(s.prices).map(([k, v]) => (
                  <span key={k} style={{
                    padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                    background: theme.accentGlow, color: theme.accent, border: `1px solid ${theme.accent}22`,
                  }}>
                    {k}: {v} ر.س
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Edit Modal */}
        {editingStaff && <StaffEditModal staffId={editingStaff} onClose={() => setEditingStaff(null)} />}
      </div>
    );
  }

  // ---- STAFF EDIT MODAL ----
  function StaffEditModal({ staffId, onClose }) {
    const s = staff.find(x => x.id === staffId);
    if (!s) return null;
    const [form, setForm] = useState({ ...s });

    function handleSave() {
      setStaff(prev => prev.map(x => x.id === staffId ? { ...x, ...form } : x));
      onClose();
    }

    function handleDeactivate() {
      setStaff(prev => prev.map(x => x.id === staffId ? { ...x, status: x.status === "نشط" ? "متوقف" : "نشط" } : x));
      onClose();
    }

    const fields = [
      { key: "phone", label: "رقم الجوال", type: "text" },
      { key: "email", label: "البريد الإلكتروني", type: "email" },
      { key: "iban", label: "IBAN", type: "text" },
      { key: "commission", label: "نسبة العمولة %", type: "number" },
    ];

    return (
      <div style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
        display: "flex", justifyContent: "center", alignItems: "center", zIndex: 100, padding: 20,
      }} onClick={onClose}>
        <div style={{
          background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 18,
          padding: 24, width: "100%", maxWidth: 440, maxHeight: "80vh", overflowY: "auto",
        }} onClick={e => e.stopPropagation()}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>تعديل بيانات: {s.name}</div>

          {fields.map(f => (
            <div key={f.key} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: theme.textDim, display: "block", marginBottom: 6 }}>{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: f.type === "number" ? +e.target.value : e.target.value })}
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 10,
                  border: `1px solid ${theme.border}`, background: theme.inputBg,
                  color: theme.text, fontSize: 14, fontFamily: font, outline: "none",
                  direction: "rtl", boxSizing: "border-box",
                }}
              />
            </div>
          ))}

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: theme.textDim, display: "block", marginBottom: 6 }}>أيام الدوام</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"].map(day => {
                const active = form.days.includes(day);
                return (
                  <button key={day} onClick={() => {
                    setForm({ ...form, days: active ? form.days.filter(d => d !== day) : [...form.days, day] });
                  }} style={{
                    padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                    border: `1px solid ${active ? theme.accent : theme.border}`,
                    background: active ? theme.accentGlow : "transparent",
                    color: active ? theme.accent : theme.textDim,
                    cursor: "pointer", fontFamily: font,
                  }}>
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button onClick={handleSave} style={{
              flex: 1, padding: "11px", borderRadius: 10, border: "none",
              background: theme.accent, color: theme.bg, fontSize: 14,
              fontWeight: 700, cursor: "pointer", fontFamily: font,
            }}>حفظ</button>
            <button onClick={handleDeactivate} style={{
              padding: "11px 16px", borderRadius: 10,
              border: `1px solid ${s.status === "نشط" ? theme.red : theme.green}44`,
              background: s.status === "نشط" ? theme.redDim : theme.greenDim,
              color: s.status === "نشط" ? theme.red : theme.green,
              fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: font,
            }}>
              {s.status === "نشط" ? "تعطيل" : "تفعيل"}
            </button>
            <button onClick={onClose} style={{
              padding: "11px 16px", borderRadius: 10,
              border: `1px solid ${theme.border}`, background: "transparent",
              color: theme.textDim, fontSize: 13, cursor: "pointer", fontFamily: font,
            }}>إلغاء</button>
          </div>
        </div>
      </div>
    );
  }

  // ---- PAYROLL ----
  function PayrollTab() {
    const targetStaff = selectedStaff ? staff.filter(s => s.id === selectedStaff) : activeStaff;

    return (
      <div>
        {/* Month & filter */}
        <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
          <select value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)}
            style={{
              padding: "8px 14px", borderRadius: 10, border: `1px solid ${theme.border}`,
              background: theme.inputBg, color: theme.text, fontSize: 13, fontFamily: font,
            }}>
            {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
              <option key={m} value={m}>شهر {m} / 2026</option>
            ))}
          </select>
          <select value={selectedStaff || ""} onChange={e => setSelectedStaff(e.target.value ? +e.target.value : null)}
            style={{
              padding: "8px 14px", borderRadius: 10, border: `1px solid ${theme.border}`,
              background: theme.inputBg, color: theme.text, fontSize: 13, fontFamily: font,
            }}>
            <option value="">جميع المختصين</option>
            {activeStaff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {/* Payroll cards */}
        {targetStaff.map(s => {
          const sessions = generateSampleSessions(s.id, selectedMonth);
          const completed = sessions.filter(x => x.status === "مكتملة" && x.paid);
          const cancelled = sessions.filter(x => x.status === "ملغاة");
          const noShow = sessions.filter(x => x.status === "لم يحضر");
          const revenue = completed.reduce((sum, x) => sum + (s.prices[x.type] || 350), 0);
          const commission = revenue * s.commission / 100;
          const costShare = Math.round((s.days.length / totalDays) * 15000); // estimated shared costs
          const netCenter = revenue - commission - costShare;

          return (
            <div key={s.id} style={{
              background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 14,
              padding: 18, marginBottom: 14,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: theme.textDim }}>{s.degree} — عمولة {s.commission}%</div>
                </div>
                <span style={{
                  padding: "4px 12px", borderRadius: 8, fontSize: 11, fontWeight: 700,
                  background: theme.orangeDim, color: theme.orange,
                }}>معلّقة</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10, marginBottom: 14 }}>
                {[
                  { l: "جلسات مكتملة", v: completed.length, c: theme.green },
                  { l: "ملغاة", v: cancelled.length, c: theme.red },
                  { l: "لم يحضر", v: noShow.length, c: theme.orange },
                  { l: "الإيرادات", v: revenue.toLocaleString() + " ر.س", c: theme.accent },
                  { l: "العمولة المستحقة", v: commission.toLocaleString() + " ر.س", c: theme.orange },
                  { l: "صافي المركز", v: netCenter.toLocaleString() + " ر.س", c: theme.green },
                ].map((item, i) => (
                  <div key={i} style={{ background: theme.cardAlt, borderRadius: 10, padding: "10px 12px" }}>
                    <div style={{ fontSize: 11, color: theme.textDim, marginBottom: 4 }}>{item.l}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: item.c }}>{item.v}</div>
                  </div>
                ))}
              </div>

              {/* Sessions detail */}
              <details style={{ cursor: "pointer" }}>
                <summary style={{ fontSize: 12, color: theme.accent, fontWeight: 600, marginBottom: 8 }}>📋 تفاصيل الجلسات ({sessions.length})</summary>
                <div style={{ maxHeight: 200, overflowY: "auto", marginTop: 8 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${theme.border}` }}>
                        {["التاريخ", "النوع", "السعر", "الحالة"].map(h => (
                          <th key={h} style={{ padding: "6px 6px", textAlign: "right", color: theme.textDim, fontSize: 11 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map(ss => (
                        <tr key={ss.id} style={{ borderBottom: `1px solid ${theme.border}11` }}>
                          <td style={{ padding: "6px" }}>{ss.date}</td>
                          <td style={{ padding: "6px" }}>{ss.type}</td>
                          <td style={{ padding: "6px" }}>{s.prices[ss.type] || "—"}</td>
                          <td style={{ padding: "6px" }}>
                            <span style={{
                              padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                              background: ss.status === "مكتملة" ? theme.greenDim : ss.status === "ملغاة" ? theme.redDim : theme.orangeDim,
                              color: ss.status === "مكتملة" ? theme.green : ss.status === "ملغاة" ? theme.red : theme.orange,
                            }}>{ss.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </div>
          );
        })}
      </div>
    );
  }

  // ---- LEAVES ----
  function LeavesTab() {
    function handleApprove(id) {
      setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: "موافق عليها" } : l));
    }
    function handleReject(id) {
      setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: "مرفوضة" } : l));
    }

    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>طلبات الإجازات</div>
          <div style={{ fontSize: 12, color: theme.textDim, marginBottom: 14 }}>الحد الأدنى للإشعار المسبق: 7 أيام — الطوارئ: يُعطّل الجدول يدوياً</div>
        </div>

        {leaves.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: theme.textDim }}>لا توجد طلبات إجازة</div>
        ) : (
          leaves.map(l => (
            <div key={l.id} style={{
              background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 14,
              padding: 16, marginBottom: 10,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{l.staffName}</div>
                <span style={{
                  padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600,
                  background: l.status === "موافق عليها" ? theme.greenDim : l.status === "مرفوضة" ? theme.redDim : theme.orangeDim,
                  color: l.status === "موافق عليها" ? theme.green : l.status === "مرفوضة" ? theme.red : theme.orange,
                }}>{l.status}</span>
              </div>
              <div style={{ fontSize: 13, color: theme.textDim, lineHeight: 2 }}>
                <div>من: {l.from} — إلى: {l.to}</div>
                <div>السبب: {l.reason}</div>
              </div>
              {l.status === "معلّقة" && (
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button onClick={() => handleApprove(l.id)} style={{
                    flex: 1, padding: "8px", borderRadius: 8, border: "none",
                    background: theme.green, color: theme.bg, fontSize: 13,
                    fontWeight: 700, cursor: "pointer", fontFamily: font,
                  }}>موافقة</button>
                  <button onClick={() => handleReject(l.id)} style={{
                    flex: 1, padding: "8px", borderRadius: 8,
                    border: `1px solid ${theme.red}44`, background: theme.redDim,
                    color: theme.red, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: font,
                  }}>رفض</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  }

  // ---- CONTRACTS ----
  function ContractsTab() {
    return (
      <div>
        <div style={{ fontSize: 12, color: theme.textDim, marginBottom: 14, lineHeight: 2, background: theme.cardAlt, padding: 14, borderRadius: 12 }}>
          <div style={{ fontWeight: 700, color: theme.orange, marginBottom: 6 }}>⚠️ تنبيه</div>
          جميع العقود من نوع <strong>مقاولة مستقلة (Independent Contractor)</strong> — يجب مراجعتها من محامي قبل التوقيع.
          تتضمن: نسبة العمولة، أيام الدوام، السرية، بند عدم المنافسة، شروط الإنهاء.
          <br />مدة العقد: سنة قابلة للتجديد التلقائي — مهلة إنهاء: 30 يوماً.
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${theme.border}` }}>
                {["المختص", "نوع العقد", "بداية العقد", "نهاية العقد", "العمولة", "الحالة"].map(h => (
                  <th key={h} style={{ padding: "10px 8px", textAlign: "right", color: theme.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staff.map(s => {
                const endDate = new Date(s.contractEnd);
                const now = new Date();
                const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
                const expiring = daysLeft <= 30 && daysLeft > 0;
                const expired = daysLeft <= 0;
                return (
                  <tr key={s.id} style={{ borderBottom: `1px solid ${theme.border}11` }}>
                    <td style={{ padding: "10px 8px", fontWeight: 600 }}>{s.name}</td>
                    <td style={{ padding: "10px 8px", fontSize: 12 }}>{s.contractType}</td>
                    <td style={{ padding: "10px 8px", fontSize: 12 }}>{s.contractStart}</td>
                    <td style={{ padding: "10px 8px", fontSize: 12 }}>{s.contractEnd}</td>
                    <td style={{ padding: "10px 8px" }}>
                      <span style={{ color: s.commission === 60 ? theme.orange : theme.accent, fontWeight: 700 }}>{s.commission}%</span>
                    </td>
                    <td style={{ padding: "10px 8px" }}>
                      <span style={{
                        padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600,
                        background: expired ? theme.redDim : expiring ? theme.orangeDim : theme.greenDim,
                        color: expired ? theme.red : expiring ? theme.orange : theme.green,
                      }}>
                        {expired ? "منتهي" : expiring ? `يتبقى ${daysLeft} يوم` : s.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================
  return (
    <div style={{
      direction: "rtl", fontFamily: font, background: theme.bg,
      color: theme.text, minHeight: "100vh", padding: "20px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;700;800&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        maxWidth: 1100, margin: "0 auto 20px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDim})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, fontWeight: 800, color: "#fff",
          }}>W</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17 }}>شؤون الموظفين والعمولات</div>
            <div style={{ fontSize: 11, color: theme.textDim }}>مركز الرفاه — لوحة المدير</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        maxWidth: 1100, margin: "0 auto 20px",
        display: "flex", gap: 4, background: theme.card,
        borderRadius: 14, padding: 4, border: `1px solid ${theme.border}`,
        overflowX: "auto",
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => { setActiveTab(t.id); if (t.id !== "payroll") setSelectedStaff(null); }}
            style={{
              padding: "10px 16px", borderRadius: 10, border: "none",
              background: activeTab === t.id ? theme.accentGlow : "transparent",
              color: activeTab === t.id ? theme.accent : theme.textDim,
              fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: font,
              whiteSpace: "nowrap", transition: "all 0.15s",
              borderBottom: activeTab === t.id ? `2px solid ${theme.accent}` : "2px solid transparent",
            }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "staff" && <StaffTab />}
        {activeTab === "payroll" && <PayrollTab />}
        {activeTab === "leaves" && <LeavesTab />}
        {activeTab === "contracts" && <ContractsTab />}
      </div>

      <style>{`
        * { scrollbar-width: thin; scrollbar-color: ${theme.accentDim} transparent; }
        *::-webkit-scrollbar { width: 4px; height: 4px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: ${theme.accentDim}; border-radius: 4px; }
        details > summary { list-style: none; }
        details > summary::-webkit-details-marker { display: none; }
      `}</style>
    </div>
  );
}
