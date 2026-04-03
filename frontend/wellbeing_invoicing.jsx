import { useState, useMemo } from "react";

// ============================================================
// مركز الرفاه — نظام الفوترة الإلكترونية (زاتكا)
// ZATCA E-Invoicing System | Arabic RTL
// النظام الخامس — الفجوات 18-21
// ============================================================

const font = `'Noto Kufi Arabic', 'Tajawal', sans-serif`;

const t = {
  bg: "#07090c",
  card: "#0e1218",
  cardAlt: "#131920",
  accent: "#818cf8",
  accentDim: "#6366f1",
  accentGlow: "rgba(129,140,248,0.08)",
  green: "#34d399",
  greenDim: "rgba(52,211,153,0.1)",
  orange: "#fbbf24",
  orangeDim: "rgba(251,191,36,0.1)",
  red: "#f87171",
  redDim: "rgba(248,113,113,0.1)",
  text: "#e2e8f0",
  textDim: "#64748b",
  border: "#1e293b",
  inputBg: "#0f1520",
  white: "#ffffff",
};

const VAT_RATE = 0.15;

// --- SAMPLE INVOICES ---
const sampleInvoices = [
  { id: "INV-2026-0001", date: "2026-04-01", clientName: "محمد العتيبي", clientFile: "P-0042", staffName: "نور الخضير", staffId: 2, sessionType: "فردي 60 دقيقة", sessionId: "S-2026-04-001", baseAmount: 500, status: "مدفوعة", payMethod: "نقدي", invoiceType: "مبسطة" },
  { id: "INV-2026-0002", date: "2026-04-01", clientName: "سارة القحطاني", clientFile: "P-0015", staffName: "تركي المالكي", staffId: 1, sessionType: "زوجي 60 دقيقة", sessionId: "S-2026-04-002", baseAmount: 550, status: "مدفوعة", payMethod: "تحويل", invoiceType: "مبسطة" },
  { id: "INV-2026-0003", date: "2026-04-02", clientName: "فهد الشمري", clientFile: "P-0067", staffName: "حنان الفايز", staffId: 5, sessionType: "فردي 45 دقيقة", sessionId: "S-2026-04-003", baseAmount: 450, status: "مدفوعة", payMethod: "نقدي", invoiceType: "مبسطة" },
  { id: "INV-2026-0004", date: "2026-04-03", clientName: "نورة الدوسري", clientFile: "P-0023", staffName: "فدوى الجلبان", staffId: 8, sessionType: "أسري 90 دقيقة", sessionId: "S-2026-04-004", baseAmount: 700, status: "مدفوعة", payMethod: "تحويل", invoiceType: "مبسطة" },
  { id: "INV-2026-0005", date: "2026-04-04", clientName: "عبدالله المطيري", clientFile: "P-0089", staffName: "معاذ الحقيلي", staffId: 10, sessionType: "فردي 45 دقيقة", sessionId: "S-2026-04-005", baseAmount: 300, status: "ملغاة", payMethod: "نقدي", invoiceType: "مبسطة" },
  { id: "INV-2026-0006", date: "2026-04-05", clientName: "ريم السبيعي", clientFile: "P-0034", staffName: "إيمان الرواف", staffId: 6, sessionType: "فردي 60 دقيقة", sessionId: "S-2026-04-006", baseAmount: 550, status: "مدفوعة", payMethod: "نقدي", invoiceType: "مبسطة" },
  { id: "INV-2026-0007", date: "2026-04-06", clientName: "خالد الحربي", clientFile: "P-0056", staffName: "غادة الخضير", staffId: 7, sessionType: "فردي 45 دقيقة", sessionId: "S-2026-04-007", baseAmount: 450, status: "مدفوعة", payMethod: "تحويل", invoiceType: "مبسطة" },
  { id: "INV-2026-0008", date: "2026-04-07", clientName: "هند العنزي", clientFile: "P-0078", staffName: "سلمى الوهيبة", staffId: 4, sessionType: "زوجي 60 دقيقة", sessionId: "S-2026-04-008", baseAmount: 550, status: "مسترجعة", payMethod: "تحويل", invoiceType: "مبسطة" },
  { id: "INV-2026-0009", date: "2026-04-08", clientName: "أحمد الزهراني", clientFile: "P-0091", staffName: "رزان بن عبدان", staffId: 9, sessionType: "فردي 60 دقيقة", sessionId: "S-2026-04-009", baseAmount: 400, status: "مدفوعة", payMethod: "نقدي", invoiceType: "مبسطة" },
  { id: "INV-2026-0010", date: "2026-04-09", clientName: "لمى الغامدي", clientFile: "P-0012", staffName: "نورة المصيبيح", staffId: 11, sessionType: "فردي 45 دقيقة", sessionId: "S-2026-04-010", baseAmount: 250, status: "مدفوعة", payMethod: "نقدي", invoiceType: "مبسطة" },
];

// --- SAMPLE CREDIT NOTES (الفجوة 18) ---
const sampleCreditNotes = [
  { id: "CN-2026-0001", date: "2026-04-05", originalInvoice: "INV-2026-0005", clientName: "عبدالله المطيري", reason: "إلغاء قبل 24 ساعة", refundType: "استرجاع كامل", baseAmount: 300, status: "صادر" },
  { id: "CN-2026-0002", date: "2026-04-08", originalInvoice: "INV-2026-0008", clientName: "هند العنزي", reason: "إلغاء بعد 24 ساعة", refundType: "تحويل لرصيد", baseAmount: 550, status: "صادر" },
];

// --- HELPERS ---
function calcVAT(base) { return Math.round(base * VAT_RATE * 100) / 100; }
function calcTotal(base) { return base + calcVAT(base); }
function generateQRData(inv) {
  return btoa(`seller:مركز الرفاه|tax:0000|date:${inv.date}|total:${calcTotal(inv.baseAmount)}|vat:${calcVAT(inv.baseAmount)}`);
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function InvoiceSystem() {
  const [activeTab, setActiveTab] = useState("invoices");
  const [filterStatus, setFilterStatus] = useState("الكل");
  const [filterQuarter, setFilterQuarter] = useState("Q2");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showNewInvoice, setShowNewInvoice] = useState(false);

  const tabs = [
    { id: "invoices", label: "الفواتير", icon: "📄" },
    { id: "creditNotes", label: "إشعارات الدائن", icon: "↩️" },
    { id: "taxReport", label: "الإقرار الضريبي", icon: "🏛️" },
    { id: "settings", label: "الإعدادات", icon: "⚙️" },
  ];

  const filteredInvoices = filterStatus === "الكل" ? sampleInvoices : sampleInvoices.filter(i => i.status === filterStatus);

  const totalBase = sampleInvoices.filter(i => i.status === "مدفوعة").reduce((s, i) => s + i.baseAmount, 0);
  const totalVAT = calcVAT(totalBase);
  const totalWithVAT = totalBase + totalVAT;
  const refundedBase = sampleCreditNotes.reduce((s, c) => s + c.baseAmount, 0);
  const netVAT = totalVAT - calcVAT(refundedBase);

  // ---- INVOICES TAB ----
  function InvoicesTab() {
    return (
      <div>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10, marginBottom: 20 }}>
          {[
            { label: "إجمالي الفواتير", value: sampleInvoices.length, color: t.accent },
            { label: "المدفوعة", value: sampleInvoices.filter(i => i.status === "مدفوعة").length, color: t.green },
            { label: "الإيرادات (قبل الضريبة)", value: totalBase.toLocaleString() + " ر.س", color: t.accent },
            { label: "ضريبة القيمة المضافة", value: totalVAT.toLocaleString() + " ر.س", color: t.orange },
            { label: "الإجمالي شامل الضريبة", value: totalWithVAT.toLocaleString() + " ر.س", color: t.green },
          ].map((s, i) => (
            <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: 11, color: t.textDim, marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
          {["الكل", "مدفوعة", "ملغاة", "مسترجعة"].map(f => (
            <button key={f} onClick={() => setFilterStatus(f)} style={{
              padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              border: `1px solid ${filterStatus === f ? t.accent : t.border}`,
              background: filterStatus === f ? t.accentGlow : "transparent",
              color: filterStatus === f ? t.accent : t.textDim,
              cursor: "pointer", fontFamily: font,
            }}>{f}</button>
          ))}
        </div>

        {/* Table */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["رقم الفاتورة", "التاريخ", "العميل", "المختص", "الخدمة", "المبلغ", "الضريبة", "الإجمالي", "الحالة", ""].map(h => (
                    <th key={h} style={{ padding: "12px 10px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map(inv => {
                  const vat = calcVAT(inv.baseAmount);
                  const total = calcTotal(inv.baseAmount);
                  return (
                    <tr key={inv.id} style={{ borderBottom: `1px solid ${t.border}22`, cursor: "pointer" }}
                      onClick={() => setSelectedInvoice(inv)}
                      onMouseEnter={e => e.currentTarget.style.background = t.cardAlt}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "10px", fontWeight: 600, color: t.accent, fontSize: 12 }}>{inv.id}</td>
                      <td style={{ padding: "10px", fontSize: 12 }}>{inv.date}</td>
                      <td style={{ padding: "10px" }}>{inv.clientName}</td>
                      <td style={{ padding: "10px", fontSize: 12 }}>{inv.staffName}</td>
                      <td style={{ padding: "10px", fontSize: 11, color: t.textDim }}>{inv.sessionType}</td>
                      <td style={{ padding: "10px" }}>{inv.baseAmount}</td>
                      <td style={{ padding: "10px", color: t.orange }}>{vat}</td>
                      <td style={{ padding: "10px", fontWeight: 700 }}>{total}</td>
                      <td style={{ padding: "10px" }}>
                        <StatusBadge status={inv.status} />
                      </td>
                      <td style={{ padding: "10px" }}>
                        <button style={{ background: "transparent", border: "none", color: t.textDim, cursor: "pointer", fontSize: 14 }}>👁️</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invoice Detail Modal */}
        {selectedInvoice && <InvoiceModal inv={selectedInvoice} onClose={() => setSelectedInvoice(null)} />}
      </div>
    );
  }

  // ---- INVOICE MODAL ----
  function InvoiceModal({ inv, onClose }) {
    const vat = calcVAT(inv.baseAmount);
    const total = calcTotal(inv.baseAmount);
    const qr = generateQRData(inv);

    return (
      <div style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        display: "flex", justifyContent: "center", alignItems: "center", zIndex: 100, padding: 16,
      }} onClick={onClose}>
        <div style={{
          background: t.card, border: `1px solid ${t.border}`, borderRadius: 18,
          padding: 0, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto",
        }} onClick={e => e.stopPropagation()}>
          
          {/* Invoice Header */}
          <div style={{ padding: "24px 24px 16px", borderBottom: `1px solid ${t.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 17, color: t.text, marginBottom: 4 }}>فاتورة ضريبية مبسطة</div>
                <div style={{ fontSize: 12, color: t.textDim }}>Simplified Tax Invoice</div>
              </div>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `linear-gradient(135deg, ${t.accent}, ${t.accentDim})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, fontWeight: 900, color: "#fff",
              }}>W</div>
            </div>

            <div style={{ fontSize: 12, color: t.textDim, lineHeight: 2.2 }}>
              <div><strong style={{ color: t.text }}>مركز الرفاه للاستشارات النفسية</strong></div>
              <div>الرياض، المملكة العربية السعودية</div>
              <div>الرقم الضريبي: <span style={{ color: t.orange }}>0000 (سيُحدَّث)</span></div>
            </div>
          </div>

          {/* Invoice Details */}
          <div style={{ padding: "16px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              {[
                { l: "رقم الفاتورة", v: inv.id },
                { l: "التاريخ", v: inv.date },
                { l: "رقم الجلسة", v: inv.sessionId },
                { l: "رقم ملف المراجع", v: inv.clientFile },
                { l: "اسم العميل", v: inv.clientName },
                { l: "طريقة الدفع", v: inv.payMethod },
              ].map((item, i) => (
                <div key={i}>
                  <div style={{ fontSize: 10, color: t.textDim, marginBottom: 2 }}>{item.l}</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{item.v}</div>
                </div>
              ))}
            </div>

            {/* Service line */}
            <div style={{ background: t.cardAlt, borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: t.textDim, marginBottom: 6 }}>وصف الخدمة</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                جلسة استشارية نفسية — {inv.sessionType} — بدون تشخيص
              </div>
              <div style={{ fontSize: 12, color: t.textDim }}>المختص: {inv.staffName}</div>
            </div>

            {/* Amounts */}
            <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 14 }}>
              {[
                { l: "المبلغ قبل الضريبة", v: inv.baseAmount.toLocaleString() + " ر.س", c: t.text },
                { l: "ضريبة القيمة المضافة (15%)", v: vat.toLocaleString() + " ر.س", c: t.orange },
                { l: "الإجمالي شامل الضريبة", v: total.toLocaleString() + " ر.س", c: t.green, bold: true },
              ].map((row, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", padding: "8px 0",
                  borderBottom: i < 2 ? `1px solid ${t.border}22` : "none",
                }}>
                  <span style={{ fontSize: 13, color: t.textDim }}>{row.l}</span>
                  <span style={{ fontSize: row.bold ? 16 : 14, fontWeight: row.bold ? 800 : 600, color: row.c }}>{row.v}</span>
                </div>
              ))}
            </div>

            {/* QR Code placeholder */}
            <div style={{ textAlign: "center", marginTop: 20, marginBottom: 10 }}>
              <div style={{
                display: "inline-block", padding: 16, background: "#fff", borderRadius: 12,
                border: `2px solid ${t.border}`,
              }}>
                <div style={{
                  width: 100, height: 100, background: "#f0f0f0", borderRadius: 8,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, color: "#999", textAlign: "center", fontFamily: "monospace",
                }}>
                  QR Code<br />ZATCA
                </div>
              </div>
              <div style={{ fontSize: 10, color: t.textDim, marginTop: 8 }}>رمز الاستجابة السريع — زاتكا</div>
            </div>

            {/* Status */}
            <div style={{ textAlign: "center", marginTop: 10 }}>
              <StatusBadge status={inv.status} large />
            </div>
          </div>

          {/* Actions */}
          <div style={{ padding: "12px 24px 20px", display: "flex", gap: 8 }}>
            <button style={{
              flex: 1, padding: "10px", borderRadius: 10, border: "none",
              background: t.accent, color: "#fff", fontSize: 13,
              fontWeight: 700, cursor: "pointer", fontFamily: font,
            }}>🖨️ طباعة</button>
            <button style={{
              flex: 1, padding: "10px", borderRadius: 10, border: "none",
              background: t.accentGlow, color: t.accent, fontSize: 13,
              fontWeight: 700, cursor: "pointer", fontFamily: font,
              border: `1px solid ${t.accent}33`,
            }}>📥 تحميل PDF</button>
            <button onClick={onClose} style={{
              padding: "10px 16px", borderRadius: 10,
              border: `1px solid ${t.border}`, background: "transparent",
              color: t.textDim, fontSize: 13, cursor: "pointer", fontFamily: font,
            }}>إغلاق</button>
          </div>
        </div>
      </div>
    );
  }

  // ---- CREDIT NOTES TAB (الفجوة 18) ----
  function CreditNotesTab() {
    return (
      <div>
        <div style={{
          background: t.orangeDim, border: `1px solid ${t.orange}33`, borderRadius: 12,
          padding: 14, marginBottom: 20, fontSize: 12, color: t.orange, lineHeight: 2,
        }}>
          <strong>⚠️ إشعار الدائن (Credit Note)</strong> — يُصدر تلقائياً عند إلغاء أو استرجاع جلسة مدفوعة. مربوط بالفاتورة الأصلية حسب متطلبات زاتكا. يدعم الاسترجاع الكامل والجزئي.
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: t.cardAlt }}>
                  {["رقم الإشعار", "التاريخ", "الفاتورة الأصلية", "العميل", "السبب", "نوع الاسترجاع", "المبلغ", "الضريبة", "الحالة"].map(h => (
                    <th key={h} style={{ padding: "12px 10px", textAlign: "right", color: t.textDim, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sampleCreditNotes.map(cn => (
                  <tr key={cn.id} style={{ borderBottom: `1px solid ${t.border}22` }}>
                    <td style={{ padding: "10px", fontWeight: 600, color: t.red, fontSize: 12 }}>{cn.id}</td>
                    <td style={{ padding: "10px", fontSize: 12 }}>{cn.date}</td>
                    <td style={{ padding: "10px", color: t.accent, fontSize: 12 }}>{cn.originalInvoice}</td>
                    <td style={{ padding: "10px" }}>{cn.clientName}</td>
                    <td style={{ padding: "10px", fontSize: 12, color: t.textDim }}>{cn.reason}</td>
                    <td style={{ padding: "10px" }}>
                      <span style={{
                        padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                        background: cn.refundType === "استرجاع كامل" ? t.greenDim : t.orangeDim,
                        color: cn.refundType === "استرجاع كامل" ? t.green : t.orange,
                      }}>{cn.refundType}</span>
                    </td>
                    <td style={{ padding: "10px", fontWeight: 600 }}>{cn.baseAmount}</td>
                    <td style={{ padding: "10px", color: t.orange }}>{calcVAT(cn.baseAmount)}</td>
                    <td style={{ padding: "10px" }}><StatusBadge status="صادر" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ---- TAX REPORT TAB (الفجوة 19) ----
  function TaxReportTab() {
    const quarters = [
      { id: "Q1", label: "الربع الأول (يناير — مارس)", months: [1,2,3] },
      { id: "Q2", label: "الربع الثاني (أبريل — يونيو)", months: [4,5,6] },
      { id: "Q3", label: "الربع الثالث (يوليو — سبتمبر)", months: [7,8,9] },
      { id: "Q4", label: "الربع الرابع (أكتوبر — ديسمبر)", months: [10,11,12] },
    ];

    const activeQ = quarters.find(q => q.id === filterQuarter);

    // Using sample data for Q2 demo
    const qInvoices = sampleInvoices.filter(i => i.status === "مدفوعة");
    const qBase = qInvoices.reduce((s, i) => s + i.baseAmount, 0);
    const qVATOutput = calcVAT(qBase);
    const qCreditBase = sampleCreditNotes.reduce((s, c) => s + c.baseAmount, 0);
    const qVATCredit = calcVAT(qCreditBase);
    const qNetVAT = qVATOutput - qVATCredit;

    // Deadline calc
    const deadlines = { Q1: "30 أبريل", Q2: "31 يوليو", Q3: "31 أكتوبر", Q4: "31 يناير" };

    return (
      <div>
        {/* Quarter selector */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
          {quarters.map(q => (
            <button key={q.id} onClick={() => setFilterQuarter(q.id)} style={{
              padding: "8px 16px", borderRadius: 10, fontSize: 12, fontWeight: 600,
              border: `1px solid ${filterQuarter === q.id ? t.accent : t.border}`,
              background: filterQuarter === q.id ? t.accentGlow : "transparent",
              color: filterQuarter === q.id ? t.accent : t.textDim,
              cursor: "pointer", fontFamily: font,
            }}>{q.id}</button>
          ))}
        </div>

        {/* Deadline alert (الفجوة 19) */}
        <div style={{
          background: t.orangeDim, border: `1px solid ${t.orange}33`, borderRadius: 12,
          padding: 14, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div style={{ fontSize: 13, color: t.orange }}>
            <strong>⏰ موعد تقديم الإقرار:</strong> {deadlines[filterQuarter]} 2026
          </div>
          <div style={{ fontSize: 11, color: t.textDim }}>تنبيه قبل 15 يوم</div>
        </div>

        {/* Report */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 20 }}>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 20, color: t.text }}>
            تقرير الإقرار الضريبي — {activeQ?.label}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {[
              { l: "إجمالي الفواتير الصادرة", v: qInvoices.length + " فاتورة", c: t.text, bg: false },
              { l: "إجمالي المبيعات (قبل الضريبة)", v: qBase.toLocaleString() + " ر.س", c: t.accent, bg: true },
              { l: "ضريبة المخرجات (VAT Output)", v: qVATOutput.toLocaleString() + " ر.س", c: t.orange, bg: false },
              { l: "إشعارات دائنة (Credit Notes)", v: "- " + qCreditBase.toLocaleString() + " ر.س", c: t.red, bg: true },
              { l: "ضريبة المرتجعات", v: "- " + qVATCredit.toLocaleString() + " ر.س", c: t.red, bg: false },
              { l: "ضريبة المدخلات (VAT Input)", v: "0 ر.س", c: t.textDim, bg: true, note: "الإيجار السكني معفى — يراجع المحاسب" },
            ].map((row, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 14px", borderRadius: 8,
                background: row.bg ? t.cardAlt : "transparent",
              }}>
                <div>
                  <span style={{ fontSize: 13, color: t.textDim }}>{row.l}</span>
                  {row.note && <div style={{ fontSize: 10, color: t.textDim, marginTop: 2 }}>{row.note}</div>}
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: row.c }}>{row.v}</span>
              </div>
            ))}

            {/* Net VAT */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "16px 14px", borderRadius: 10, marginTop: 8,
              background: `linear-gradient(135deg, ${t.accentGlow}, ${t.accent}11)`,
              border: `1px solid ${t.accent}33`,
            }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: t.text }}>صافي الضريبة المستحقة لزاتكا</span>
              <span style={{ fontSize: 20, fontWeight: 900, color: t.green }}>{qNetVAT.toLocaleString()} ر.س</span>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button style={{
              flex: 1, padding: "10px", borderRadius: 10, border: "none",
              background: t.accent, color: "#fff", fontSize: 13,
              fontWeight: 700, cursor: "pointer", fontFamily: font,
            }}>📥 تحميل التقرير PDF</button>
            <button style={{
              flex: 1, padding: "10px", borderRadius: 10,
              border: `1px solid ${t.border}`, background: "transparent",
              color: t.textDim, fontSize: 13, cursor: "pointer", fontFamily: font,
            }}>📧 إرسال للمحاسب</button>
          </div>
        </div>
      </div>
    );
  }

  // ---- SETTINGS TAB (الفجوة 20) ----
  function SettingsTab() {
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
          {/* Invoice Type (الفجوة 20) */}
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📄 نوع الفاتورة</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{
                padding: 14, borderRadius: 10, border: `2px solid ${t.accent}`,
                background: t.accentGlow,
              }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: t.accent, marginBottom: 4 }}>✅ فاتورة مبسطة (B2C)</div>
                <div style={{ fontSize: 12, color: t.textDim, lineHeight: 1.8 }}>للأفراد — المعيار الحالي لأن العملاء أفراد</div>
              </div>
              <div style={{
                padding: 14, borderRadius: 10, border: `1px solid ${t.border}`,
                opacity: 0.5,
              }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>🔒 فاتورة ضريبية (B2B)</div>
                <div style={{ fontSize: 12, color: t.textDim, lineHeight: 1.8 }}>لشركات التأمين — تُفعّل عند قبول التأمين لاحقاً</div>
              </div>
            </div>
          </div>

          {/* Tax Number */}
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>🏛️ بيانات زاتكا</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: t.textDim, display: "block", marginBottom: 6 }}>الرقم الضريبي</label>
              <input type="text" placeholder="مطلوب من المركز" defaultValue="0000"
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 10,
                  border: `1px solid ${t.orange}44`, background: t.inputBg,
                  color: t.orange, fontSize: 14, fontFamily: font, outline: "none",
                  boxSizing: "border-box",
                }} />
              <div style={{ fontSize: 10, color: t.orange, marginTop: 4 }}>⚠️ مطلوب الرقم الحقيقي قبل تفعيل الفوترة</div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: t.textDim, display: "block", marginBottom: 6 }}>حالة الربط مع زاتكا</label>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ padding: "4px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: t.greenDim, color: t.green }}>
                  ✅ المرحلة 1: الإصدار
                </span>
                <span style={{ padding: "4px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: t.orangeDim, color: t.orange }}>
                  ⏳ المرحلة 2: الربط API
                </span>
              </div>
            </div>
          </div>

          {/* Invoice Description (الفجوة 21) */}
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📝 وصف الخدمة في الفاتورة</div>
            <div style={{
              padding: 14, borderRadius: 10, background: t.cardAlt,
              fontSize: 13, color: t.text, lineHeight: 2, marginBottom: 10,
            }}>
              جلسة استشارية نفسية — [المدة] دقيقة — بدون تشخيص
            </div>
            <div style={{ fontSize: 11, color: t.textDim, lineHeight: 2 }}>
              <div>✅ كل فاتورة مربوطة بـ: رقم الجلسة + رقم ملف المراجع + اسم المختص</div>
              <div>✅ الباقات: فاتورة واحدة عند الشراء بكامل المبلغ</div>
            </div>
          </div>

          {/* Payment Methods (الفجوة 14) */}
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>💳 طرق الدفع</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { method: "نقدي في المركز", status: "مفعّل", active: true },
                { method: "تحويل بنكي", status: "مفعّل", active: true },
                { method: "Moyasar (بطاقات + Apple Pay)", status: "المرحلة 3", active: false },
              ].map((p, i) => (
                <div key={i} style={{
                  padding: "10px 14px", borderRadius: 10,
                  border: `1px solid ${p.active ? t.green + "33" : t.border}`,
                  background: p.active ? t.greenDim : "transparent",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: p.active ? t.green : t.textDim }}>{p.method}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: p.active ? t.green : t.orange }}>{p.status}</span>
                </div>
              ))}
            </div>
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

      {/* Header */}
      <div style={{ maxWidth: 1100, margin: "0 auto 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: `linear-gradient(135deg, ${t.accent}, ${t.accentDim})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, fontWeight: 800, color: "#fff",
          }}>W</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17 }}>الفوترة الإلكترونية</div>
            <div style={{ fontSize: 11, color: t.textDim }}>نظام زاتكا — مركز الرفاه</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        maxWidth: 1100, margin: "0 auto 20px",
        display: "flex", gap: 4, background: t.card,
        borderRadius: 14, padding: 4, border: `1px solid ${t.border}`,
        overflowX: "auto",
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

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {activeTab === "invoices" && <InvoicesTab />}
        {activeTab === "creditNotes" && <CreditNotesTab />}
        {activeTab === "taxReport" && <TaxReportTab />}
        {activeTab === "settings" && <SettingsTab />}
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

// ---- STATUS BADGE ----
function StatusBadge({ status, large }) {
  const map = {
    "مدفوعة": { bg: "rgba(52,211,153,0.1)", color: "#34d399" },
    "ملغاة": { bg: "rgba(248,113,113,0.1)", color: "#f87171" },
    "مسترجعة": { bg: "rgba(251,191,36,0.1)", color: "#fbbf24" },
    "صادر": { bg: "rgba(129,140,248,0.1)", color: "#818cf8" },
    "معلّقة": { bg: "rgba(251,191,36,0.1)", color: "#fbbf24" },
  };
  const style = map[status] || { bg: "rgba(100,116,139,0.1)", color: "#64748b" };
  return (
    <span style={{
      padding: large ? "6px 16px" : "3px 10px",
      borderRadius: 8, fontSize: large ? 13 : 11, fontWeight: 600,
      background: style.bg, color: style.color,
    }}>{status}</span>
  );
}
