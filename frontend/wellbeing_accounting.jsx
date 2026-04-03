import { useState, useMemo } from "react";

// ============================================================
// مركز الرفاه — نظام المحاسبة والتقارير المالية
// Accounting & Financial Reports | Arabic RTL
// النظام الرابع — الفجوات 15, 16, 17, 34
// ============================================================

const font = `'Noto Kufi Arabic', 'Tajawal', sans-serif`;

const t = {
  bg: "#07090d",
  card: "#0d1117",
  cardAlt: "#131a22",
  accent: "#10b981",
  accentDim: "#059669",
  accentGlow: "rgba(16,185,129,0.08)",
  green: "#22c55e",
  greenDim: "rgba(34,197,94,0.1)",
  orange: "#f59e0b",
  orangeDim: "rgba(245,158,11,0.1)",
  red: "#ef4444",
  redDim: "rgba(239,68,68,0.1)",
  blue: "#3b82f6",
  blueDim: "rgba(59,130,246,0.1)",
  purple: "#a78bfa",
  text: "#e2e8f0",
  textDim: "#64748b",
  border: "#1e293b",
  inputBg: "#0d1520",
};

const VAT = 0.15;

// --- STAFF DATA ---
const STAFF = [
  { id: 1, name: "تركي المالكي", commission: 50, days: 3, avgPrice: 400, degree: "ماجستير" },
  { id: 2, name: "نور الخضير", commission: 60, days: 4, avgPrice: 450, degree: "ماجستير" },
  { id: 3, name: "عبدالحكيم اليوسف", commission: 50, days: 3, avgPrice: 400, degree: "ماجستير" },
  { id: 4, name: "سلمى الوهيبة", commission: 50, days: 3, avgPrice: 400, degree: "ماجستير" },
  { id: 5, name: "حنان الفايز", commission: 50, days: 2, avgPrice: 500, degree: "دكتوراه" },
  { id: 6, name: "إيمان الرواف", commission: 50, days: 2, avgPrice: 500, degree: "دكتوراه" },
  { id: 7, name: "غادة الخضير", commission: 50, days: 2, avgPrice: 500, degree: "دكتوراه" },
  { id: 8, name: "فدوى الجلبان", commission: 50, days: 3, avgPrice: 625, degree: "ماجستير" },
  { id: 9, name: "رزان بن عبدان", commission: 50, days: 2, avgPrice: 350, degree: "ماجستير" },
  { id: 10, name: "معاذ الحقيلي", commission: 50, days: 3, avgPrice: 350, degree: "ماجستير" },
  { id: 11, name: "نورة المصيبيح", commission: 50, days: 2, avgPrice: 300, degree: "بكالوريوس" },
  { id: 12, name: "أرياف القريشي", commission: 50, days: 2, avgPrice: 300, degree: "بكالوريوس" },
];

const TOTAL_DAYS = STAFF.reduce((s, st) => s + st.days, 0);
const MIN_SESSIONS = 20;

// --- Generate monthly data ---
function generateMonthData(month, seed) {
  return STAFF.map(st => {
    const base = (st.id * 7 + month * 3 + seed) % 15;
    const sessions = 14 + base;
    const cancelled = 1 + (st.id + month) % 3;
    const noShow = (st.id + month) % 4 === 0 ? 1 : 0;
    const completed = sessions - cancelled - noShow;
    const revenue = completed * st.avgPrice;
    const commission = Math.round(revenue * st.commission / 100);
    return { ...st, sessions, completed, cancelled, noShow, revenue, commission };
  });
}

// --- DEFAULT EXPENSES (الفجوة 16) ---
const defaultExpenses = [
  { id: 1, name: "إيجار المركز", amount: 8000, category: "ثابت" },
  { id: 2, name: "كهرباء", amount: 1500, category: "ثابت" },
  { id: 3, name: "نظافة", amount: 1200, category: "ثابت" },
  { id: 4, name: "سيرفر واستضافة", amount: 800, category: "ثابت" },
  { id: 5, name: "تسويق", amount: 2500, category: "متغير" },
  { id: 6, name: "أخرى", amount: 500, category: "متغير" },
];

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function AccountingSystem() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedMonth, setSelectedMonth] = useState(4);
  const [compareMonth, setCompareMonth] = useState(3);
  const [expenses, setExpenses] = useState(defaultExpenses);
  const [editingExpense, setEditingExpense] = useState(null);

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: "📊" },
    { id: "value", label: "تقرير القيمة", icon: "💎" },
    { id: "pnl", label: "الأرباح والخسائر", icon: "📈" },
    { id: "expenses", label: "المصروفات", icon: "💸" },
    { id: "growth", label: "النمو والمقارنات", icon: "📉" },
    { id: "costShare", label: "توزيع التكاليف", icon: "⚖️" },
  ];

  const monthData = useMemo(() => generateMonthData(selectedMonth, 1), [selectedMonth]);
  const prevData = useMemo(() => generateMonthData(compareMonth, 1), [compareMonth]);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalRevenue = monthData.reduce((s, d) => s + d.revenue, 0);
  const totalCommissions = monthData.reduce((s, d) => s + d.commission, 0);
  const totalVAT = Math.round(totalRevenue * VAT);
  const netProfit = totalRevenue - totalCommissions - totalExpenses - totalVAT;

  // ---- OVERVIEW ----
  function OverviewTab() {
    const stats = [
      { label: "إجمالي الإيرادات", value: totalRevenue.toLocaleString() + " ر.س", color: t.accent, icon: "💰" },
      { label: "إجمالي العمولات", value: totalCommissions.toLocaleString() + " ر.س", color: t.orange, icon: "📤" },
      { label: "المصروفات التشغيلية", value: totalExpenses.toLocaleString() + " ر.س", color: t.red, icon: "💸" },
      { label: "ضريبة القيمة المضافة", value: totalVAT.toLocaleString() + " ر.س", color: t.blue, icon: "🏛️" },
      { label: "صافي ربح المركز", value: netProfit.toLocaleString() + " ر.س", color: netProfit >= 0 ? t.green : t.red, icon: "🏦" },
      { label: "هامش الربح", value: ((netProfit / totalRevenue) * 100).toFixed(1) + "%", color: netProfit >= 0 ? t.green : t.red, icon: "📐" },
    ];

    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 10, marginBottom: 20 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: t.textDim, marginBottom: 6 }}>{s.icon} {s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Formula */}
        <div style={{
          background: t.cardAlt, border: `1px solid ${t.border}`, borderRadius: 14,
          padding: 18, fontSize: 13, lineHeight: 2.4, color: t.textDim,
        }}>
          <div style={{ fontWeight: 700, color: t.text, marginBottom: 8, fontSize: 14 }}>📐 معادلة صافي الربح</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
            <span style={{ color: t.accent, fontWeight: 700 }}>{totalRevenue.toLocaleString()}</span>
            <span>الإيرادات</span>
            <span style={{ color: t.red }}>—</span>
            <span style={{ color: t.orange, fontWeight: 700 }}>{totalCommissions.toLocaleString()}</span>
            <span>العمولات</span>
            <span style={{ color: t.red }}>—</span>
            <span style={{ color: t.red, fontWeight: 700 }}>{totalExpenses.toLocaleString()}</span>
            <span>المصروفات</span>
            <span style={{ color: t.red }}>—</span>
            <span style={{ color: t.blue, fontWeight: 700 }}>{totalVAT.toLocaleString()}</span>
            <span>الضريبة</span>
            <span style={{ color: t.text }}>=</span>
            <span style={{ color: netProfit >= 0 ? t.green : t.red, fontWeight: 800, fontSize: 16 }}>{netProfit.toLocaleString()} ر.س</span>
          </div>
        </div>
      </div>
    );
  }

  // ---- VALUE REPORT (الأهم — تقرير القيمة) ----
  function ValueTab() {
    return (
      <div>
        <div style={{
          background: t.accentGlow, border: `1px solid ${t.accent}33`, borderRadius: 12,
          padding: 14, marginBottom: 18, fontSize: 12, color: t.accent, lineHeight: 2,
        }}>
          <strong>💎 تقرير القيمة للمركز</strong> — يحسب صافي القيمة المالية التي حققها كل مختص بعد خصم عمولته وحصته من التكاليف التشغيلية والضريبة. المعيار الأدنى: {MIN_SESSIONS} جلسة/شهر.
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["المختص","العمولة","الجلسات","الإيرادات","العمولة المستحقة","حصة التكاليف","حصة الضريبة","صافي القيمة للمركز","النسبة","التقييم","التوصيات"].map(h => (
                    <th key={h} style={{ padding: "12px 6px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 10, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthData.map(d => {
                  const costShare = Math.round((d.days / TOTAL_DAYS) * totalExpenses);
                  const vatShare = Math.round(d.revenue * VAT);
                  const netValue = d.revenue - d.commission - costShare - vatShare;
                  const pct = totalRevenue > 0 ? ((d.revenue / totalRevenue) * 100).toFixed(1) : 0;
                  const meetsMin = d.completed >= MIN_SESSIONS;
                  const gap = MIN_SESSIONS - d.completed;

                  let recommendations = [];
                  if (!meetsMin) recommendations.push(`ينقصه ${gap} جلسة للمعيار`);
                  if (d.cancelled > 2) recommendations.push("نسبة إلغاء مرتفعة");
                  if (d.avgPrice < 350) recommendations.push("سعر منخفض — مراجعة التسعير");
                  if (recommendations.length === 0) recommendations.push("أداء ممتاز ✓");

                  return (
                    <tr key={d.id} style={{ borderBottom: `1px solid ${t.border}11` }}>
                      <td style={{ padding: "10px 6px", fontWeight: 700 }}>
                        <div>{d.name}</div>
                        <div style={{ fontSize: 10, color: t.textDim }}>{d.degree}</div>
                      </td>
                      <td style={{ padding: "10px 6px", color: d.commission === 60 ? t.orange : t.accent, fontWeight: 700 }}>{d.commission}%</td>
                      <td style={{ padding: "10px 6px" }}>
                        <span style={{ color: t.green }}>{d.completed}</span>
                        <span style={{ color: t.textDim }}> / {d.sessions}</span>
                      </td>
                      <td style={{ padding: "10px 6px", color: t.accent, fontWeight: 600 }}>{d.revenue.toLocaleString()}</td>
                      <td style={{ padding: "10px 6px", color: t.orange }}>{d.commission.toLocaleString()}</td>
                      <td style={{ padding: "10px 6px", color: t.red }}>{costShare.toLocaleString()}</td>
                      <td style={{ padding: "10px 6px", color: t.blue }}>{vatShare.toLocaleString()}</td>
                      <td style={{ padding: "10px 6px", fontWeight: 800, color: netValue >= 0 ? t.green : t.red }}>{netValue.toLocaleString()}</td>
                      <td style={{ padding: "10px 6px", fontWeight: 600, color: t.purple }}>{pct}%</td>
                      <td style={{ padding: "10px 6px" }}>
                        <span style={{
                          padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                          background: meetsMin ? t.greenDim : t.redDim,
                          color: meetsMin ? t.green : t.red,
                        }}>{meetsMin ? "فوق المعيار" : "تحت المعيار"}</span>
                      </td>
                      <td style={{ padding: "10px 6px", fontSize: 10, color: t.textDim, maxWidth: 140 }}>
                        {recommendations.map((r, i) => <div key={i}>• {r}</div>)}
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

  // ---- P&L (الفجوة 15) ----
  function PnLTab() {
    const lines = [
      { section: "الإيرادات", items: [
        { label: "إيرادات الجلسات", amount: totalRevenue, color: t.accent },
      ]},
      { section: "التكاليف المباشرة", items: [
        { label: "عمولات المختصين", amount: -totalCommissions, color: t.orange },
      ]},
      { section: "المصروفات التشغيلية", items: expenses.map(e => ({ label: e.name, amount: -e.amount, color: t.red })) },
      { section: "الضرائب", items: [
        { label: "ضريبة القيمة المضافة (15%)", amount: -totalVAT, color: t.blue },
      ]},
    ];

    const grossProfit = totalRevenue - totalCommissions;
    const opProfit = grossProfit - totalExpenses;

    return (
      <div>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 20 }}>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 20 }}>📈 تقرير الأرباح والخسائر — شهر {selectedMonth}/2026</div>

          {lines.map((section, si) => (
            <div key={si} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: t.textDim, marginBottom: 8, padding: "6px 0", borderBottom: `1px solid ${t.border}` }}>
                {section.section}
              </div>
              {section.items.map((item, ii) => (
                <div key={ii} style={{
                  display: "flex", justifyContent: "space-between", padding: "8px 12px",
                  background: ii % 2 === 0 ? t.cardAlt : "transparent", borderRadius: 6,
                }}>
                  <span style={{ fontSize: 13, color: t.text }}>{item.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: item.color }}>
                    {item.amount >= 0 ? "+" : ""}{item.amount.toLocaleString()} ر.س
                  </span>
                </div>
              ))}
            </div>
          ))}

          {/* Subtotals */}
          <div style={{ borderTop: `2px solid ${t.border}`, paddingTop: 14 }}>
            {[
              { label: "إجمالي الربح (الإيرادات — العمولات)", value: grossProfit, color: t.accent },
              { label: "الربح التشغيلي (بعد المصروفات)", value: opProfit, color: opProfit >= 0 ? t.green : t.red },
              { label: "صافي الربح (بعد الضريبة)", value: netProfit, color: netProfit >= 0 ? t.green : t.red, bold: true },
            ].map((row, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", padding: "12px 14px",
                borderRadius: 10, marginBottom: 4,
                background: row.bold ? `${t.accent}11` : "transparent",
                border: row.bold ? `1px solid ${t.accent}22` : "none",
              }}>
                <span style={{ fontSize: 13, fontWeight: row.bold ? 700 : 500, color: t.text }}>{row.label}</span>
                <span style={{ fontSize: row.bold ? 20 : 15, fontWeight: 800, color: row.color }}>
                  {row.value.toLocaleString()} ر.س
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---- EXPENSES (الفجوة 16) ----
  function ExpensesTab() {
    const [newName, setNewName] = useState("");
    const [newAmount, setNewAmount] = useState("");

    function addExpense() {
      if (!newName || !newAmount) return;
      setExpenses(prev => [...prev, { id: Date.now(), name: newName, amount: +newAmount, category: "متغير" }]);
      setNewName(""); setNewAmount("");
    }

    function deleteExpense(id) {
      setExpenses(prev => prev.filter(e => e.id !== id));
    }

    function updateAmount(id, amount) {
      setExpenses(prev => prev.map(e => e.id === id ? { ...e, amount: +amount } : e));
    }

    return (
      <div>
        <div style={{
          background: t.cardAlt, border: `1px solid ${t.border}`, borderRadius: 12,
          padding: 14, marginBottom: 18, fontSize: 12, color: t.textDim, lineHeight: 2,
        }}>
          <strong style={{ color: t.text }}>💸 إدارة المصروفات الشهرية</strong> — المدير يدخل المصروفات مرة واحدة شهرياً. النظام يوزّعها على المختصين بنسبة عدد أيام الدوام الفعلي.
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18 }}>
          {expenses.map(e => (
            <div key={e.id} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 0",
              borderBottom: `1px solid ${t.border}11`,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{e.name}</div>
                <div style={{ fontSize: 10, color: t.textDim }}>{e.category}</div>
              </div>
              <input type="number" value={e.amount} onChange={ev => updateAmount(e.id, ev.target.value)}
                style={{
                  width: 100, padding: "6px 10px", borderRadius: 8,
                  border: `1px solid ${t.border}`, background: t.inputBg,
                  color: t.text, fontSize: 14, fontFamily: font, textAlign: "center",
                }} />
              <span style={{ fontSize: 12, color: t.textDim }}>ر.س</span>
              <button onClick={() => deleteExpense(e.id)} style={{
                background: "transparent", border: "none", color: t.red,
                cursor: "pointer", fontSize: 14, padding: 4,
              }}>✕</button>
            </div>
          ))}

          {/* Add new */}
          <div style={{ display: "flex", gap: 8, marginTop: 14, alignItems: "center" }}>
            <input type="text" value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="اسم البند" style={{
                flex: 1, padding: "8px 12px", borderRadius: 8,
                border: `1px solid ${t.border}`, background: t.inputBg,
                color: t.text, fontSize: 13, fontFamily: font,
              }} />
            <input type="number" value={newAmount} onChange={e => setNewAmount(e.target.value)}
              placeholder="المبلغ" style={{
                width: 100, padding: "8px 10px", borderRadius: 8,
                border: `1px solid ${t.border}`, background: t.inputBg,
                color: t.text, fontSize: 13, fontFamily: font, textAlign: "center",
              }} />
            <button onClick={addExpense} style={{
              padding: "8px 16px", borderRadius: 8, border: "none",
              background: t.accent, color: "#fff", fontSize: 13,
              fontWeight: 700, cursor: "pointer", fontFamily: font,
            }}>+ إضافة</button>
          </div>

          {/* Total */}
          <div style={{
            display: "flex", justifyContent: "space-between", marginTop: 16,
            padding: "12px 14px", borderRadius: 10, background: t.redDim,
            border: `1px solid ${t.red}22`,
          }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: t.text }}>إجمالي المصروفات الشهرية</span>
            <span style={{ fontSize: 18, fontWeight: 800, color: t.red }}>{totalExpenses.toLocaleString()} ر.س</span>
          </div>
        </div>
      </div>
    );
  }

  // ---- GROWTH (الفجوة 15 — مقارنات) ----
  function GrowthTab() {
    const prevRevenue = prevData.reduce((s, d) => s + d.revenue, 0);
    const prevCommissions = prevData.reduce((s, d) => s + d.commission, 0);
    const prevSessions = prevData.reduce((s, d) => s + d.completed, 0);
    const currSessions = monthData.reduce((s, d) => s + d.completed, 0);

    function pctChange(curr, prev) {
      if (prev === 0) return "+∞";
      const change = ((curr - prev) / prev * 100).toFixed(1);
      return (change >= 0 ? "+" : "") + change + "%";
    }

    const comparisons = [
      { label: "الإيرادات", curr: totalRevenue, prev: prevRevenue },
      { label: "العمولات", curr: totalCommissions, prev: prevCommissions },
      { label: "الجلسات المكتملة", curr: currSessions, prev: prevSessions },
      { label: "صافي الربح", curr: netProfit, prev: prevRevenue - prevCommissions - totalExpenses - Math.round(prevRevenue * VAT) },
    ];

    return (
      <div>
        <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, color: t.textDim }}>مقارنة شهر</span>
          <select value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)} style={selectStyle}>{months()}</select>
          <span style={{ fontSize: 13, color: t.textDim }}>مع شهر</span>
          <select value={compareMonth} onChange={e => setCompareMonth(+e.target.value)} style={selectStyle}>{months()}</select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
          {comparisons.map((c, i) => {
            const change = c.prev !== 0 ? ((c.curr - c.prev) / Math.abs(c.prev) * 100) : 0;
            const isUp = change >= 0;
            return (
              <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 12, color: t.textDim, marginBottom: 12 }}>{c.label}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 10, color: t.textDim }}>شهر {selectedMonth}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: t.text }}>{typeof c.curr === "number" ? c.curr.toLocaleString() : c.curr}</div>
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 10, color: t.textDim }}>شهر {compareMonth}</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: t.textDim }}>{typeof c.prev === "number" ? c.prev.toLocaleString() : c.prev}</div>
                  </div>
                </div>
                {/* Bar */}
                <div style={{ height: 6, background: t.cardAlt, borderRadius: 3, marginBottom: 8, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 3,
                    width: Math.min(100, Math.abs(change)) + "%",
                    background: isUp ? t.green : t.red,
                    transition: "width 0.5s",
                  }} />
                </div>
                <div style={{
                  fontSize: 14, fontWeight: 700,
                  color: i === 1 ? (isUp ? t.orange : t.green) : (isUp ? t.green : t.red), // commissions: up is bad
                }}>
                  {pctChange(c.curr, c.prev)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Per-specialist comparison */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18, marginTop: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📊 مقارنة أداء المختصين</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["المختص", `جلسات ش${selectedMonth}`, `جلسات ش${compareMonth}`, "التغيّر", `إيرادات ش${selectedMonth}`, `إيرادات ش${compareMonth}`, "التغيّر"].map(h => (
                    <th key={h} style={{ padding: "10px 6px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 10, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthData.map((d, i) => {
                  const prev = prevData[i];
                  const sessChange = d.completed - prev.completed;
                  const revChange = d.revenue - prev.revenue;
                  return (
                    <tr key={d.id} style={{ borderBottom: `1px solid ${t.border}11` }}>
                      <td style={{ padding: "8px 6px", fontWeight: 600 }}>{d.name}</td>
                      <td style={{ padding: "8px 6px" }}>{d.completed}</td>
                      <td style={{ padding: "8px 6px", color: t.textDim }}>{prev.completed}</td>
                      <td style={{ padding: "8px 6px", color: sessChange >= 0 ? t.green : t.red, fontWeight: 700 }}>
                        {sessChange >= 0 ? "+" : ""}{sessChange}
                      </td>
                      <td style={{ padding: "8px 6px", color: t.accent }}>{d.revenue.toLocaleString()}</td>
                      <td style={{ padding: "8px 6px", color: t.textDim }}>{prev.revenue.toLocaleString()}</td>
                      <td style={{ padding: "8px 6px", color: revChange >= 0 ? t.green : t.red, fontWeight: 700 }}>
                        {revChange >= 0 ? "+" : ""}{revChange.toLocaleString()}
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

  // ---- COST SHARE (الفجوة 34) ----
  function CostShareTab() {
    return (
      <div>
        <div style={{
          background: t.accentGlow, border: `1px solid ${t.accent}33`, borderRadius: 12,
          padding: 14, marginBottom: 18, fontSize: 12, color: t.accent, lineHeight: 2,
        }}>
          <strong>⚖️ توزيع التكاليف المشتركة</strong> — التكاليف توزّع بنسبة عدد أيام الدوام الفعلي لكل مختص. مثلاً: مختص يداوم 3 أيام يتحمل 3/{TOTAL_DAYS} من التكاليف. هذا التقرير يراه المدير فقط.
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["المختص","أيام الدوام","النسبة","حصة التكاليف","الإيرادات","العمولة","صافي القيمة للمركز"].map(h => (
                    <th key={h} style={{ padding: "12px 8px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthData.map(d => {
                  const pct = ((d.days / TOTAL_DAYS) * 100).toFixed(1);
                  const share = Math.round((d.days / TOTAL_DAYS) * totalExpenses);
                  const vatShare = Math.round(d.revenue * VAT);
                  const net = d.revenue - d.commission - share - vatShare;
                  return (
                    <tr key={d.id} style={{ borderBottom: `1px solid ${t.border}11` }}>
                      <td style={{ padding: "10px 8px", fontWeight: 600 }}>{d.name}</td>
                      <td style={{ padding: "10px 8px", textAlign: "center" }}>{d.days}</td>
                      <td style={{ padding: "10px 8px", color: t.purple, fontWeight: 600 }}>{pct}%</td>
                      <td style={{ padding: "10px 8px", color: t.red }}>{share.toLocaleString()} ر.س</td>
                      <td style={{ padding: "10px 8px", color: t.accent }}>{d.revenue.toLocaleString()}</td>
                      <td style={{ padding: "10px 8px", color: t.orange }}>{d.commission.toLocaleString()}</td>
                      <td style={{ padding: "10px 8px", fontWeight: 800, color: net >= 0 ? t.green : t.red }}>{net.toLocaleString()} ر.س</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ background: t.cardAlt, borderTop: `2px solid ${t.border}` }}>
                  <td style={{ padding: "12px 8px", fontWeight: 800 }}>الإجمالي</td>
                  <td style={{ padding: "12px 8px", textAlign: "center", fontWeight: 700 }}>{TOTAL_DAYS}</td>
                  <td style={{ padding: "12px 8px", fontWeight: 700 }}>100%</td>
                  <td style={{ padding: "12px 8px", color: t.red, fontWeight: 700 }}>{totalExpenses.toLocaleString()}</td>
                  <td style={{ padding: "12px 8px", color: t.accent, fontWeight: 700 }}>{totalRevenue.toLocaleString()}</td>
                  <td style={{ padding: "12px 8px", color: t.orange, fontWeight: 700 }}>{totalCommissions.toLocaleString()}</td>
                  <td style={{ padding: "12px 8px", color: t.green, fontWeight: 800 }}>{netProfit.toLocaleString()} ر.س</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  }

  function months() {
    return [1,2,3,4,5,6,7,8,9,10,11,12].map(m => <option key={m} value={m}>شهر {m}</option>);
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
            <div style={{ fontWeight: 800, fontSize: 17 }}>المحاسبة والتقارير المالية</div>
            <div style={{ fontSize: 11, color: t.textDim }}>مركز الرفاه — لوحة المدير</div>
          </div>
        </div>
        <select value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)}
          style={{ ...selectStyle, fontSize: 13, padding: "8px 16px" }}>
          {months()}
        </select>
      </div>

      <div style={{
        maxWidth: 1200, margin: "0 auto 20px",
        display: "flex", gap: 4, background: t.card,
        borderRadius: 14, padding: 4, border: `1px solid ${t.border}`, overflowX: "auto",
      }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: "10px 14px", borderRadius: 10, border: "none",
            background: activeTab === tab.id ? t.accentGlow : "transparent",
            color: activeTab === tab.id ? t.accent : t.textDim,
            fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font,
            whiteSpace: "nowrap", borderBottom: activeTab === tab.id ? `2px solid ${t.accent}` : "2px solid transparent",
          }}>{tab.icon} {tab.label}</button>
        ))}
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "value" && <ValueTab />}
        {activeTab === "pnl" && <PnLTab />}
        {activeTab === "expenses" && <ExpensesTab />}
        {activeTab === "growth" && <GrowthTab />}
        {activeTab === "costShare" && <CostShareTab />}
      </div>

      <style>{`
        * { scrollbar-width: thin; scrollbar-color: ${t.accentDim} transparent; }
        *::-webkit-scrollbar { width: 4px; height: 4px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: ${t.accentDim}; border-radius: 4px; }
      `}</style>
    </div>
  );
}

const selectStyle = {
  padding: "7px 12px", borderRadius: 8, border: "1px solid #1e293b",
  background: "#0d1520", color: "#e2e8f0", fontSize: 12,
  fontFamily: `'Noto Kufi Arabic', 'Tajawal', sans-serif`,
};
