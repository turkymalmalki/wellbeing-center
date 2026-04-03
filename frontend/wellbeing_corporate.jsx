import { useState } from "react";

// ============================================================
// مركز الرفاه — برامج الرفاه النفسي للجهات وبيئات الأعمال
// Corporate Wellness Programs | Arabic RTL
// ============================================================

const font = `'Noto Kufi Arabic', 'Tajawal', sans-serif`;

const t = {
  bg: "#fafcf9",
  bgAlt: "#f1f5ee",
  dark: "#1a2e1f",
  darkAlt: "#243828",
  card: "#ffffff",
  accent: "#2d7a4f",
  accentLight: "#3d9963",
  accentPale: "#e8f5ec",
  accentGlow: "rgba(45,122,79,0.08)",
  gold: "#b8860b",
  goldPale: "#fef9e7",
  text: "#1a2e1f",
  textMid: "#4a6350",
  textDim: "#7a9580",
  border: "#dce8de",
  borderLight: "#eaf0eb",
  white: "#ffffff",
  hero1: "#1a3a28",
  hero2: "#0d1f14",
};

// --- PROGRAMS ---
const programs = [
  {
    id: 1,
    icon: "🏢",
    title: "برنامج دعم الموظفين (EAP)",
    subtitle: "Employee Assistance Program",
    desc: "برنامج شامل يوفر دعماً نفسياً مباشراً لموظفيك عبر جلسات فردية سرية مع مختصين معتمدين. يشمل خطاً ساخناً للأزمات وتقارير دورية للإدارة بدون كشف هوية الموظفين.",
    features: ["جلسات فردية سرية لكل موظف", "خط طوارئ نفسي 24/7", "تقارير إحصائية دورية للإدارة", "بدون كشف هوية المستفيدين", "مختصون معتمدون بخبرة إكلينيكية"],
    ideal: "الشركات الكبيرة والمتوسطة (+50 موظف)",
  },
  {
    id: 2,
    icon: "🎤",
    title: "ورش العمل والتدريب",
    subtitle: "Workshops & Training",
    desc: "ورش تفاعلية مصممة خصيصاً لبيئة عملك. من إدارة الضغوط والاحتراق الوظيفي إلى بناء المرونة النفسية والتواصل الفعّال بين الفرق.",
    features: ["ورشة إدارة الضغوط والاحتراق الوظيفي", "ورشة التواصل الفعّال في بيئة العمل", "ورشة المرونة النفسية وإدارة التغيير", "ورشة القيادة الواعية نفسياً", "ورش مخصصة حسب احتياج الجهة"],
    ideal: "جميع المنظمات — حضوري أو أونلاين",
  },
  {
    id: 3,
    icon: "📊",
    title: "تقييم الصحة النفسية المؤسسية",
    subtitle: "Organizational Mental Health Assessment",
    desc: "تقييم شامل للحالة النفسية في مؤسستك باستخدام مقاييس معتمدة. يكشف مستوى الضغوط والاحتراق الوظيفي والرضا ويقدّم توصيات عملية قابلة للتطبيق.",
    features: ["استبيانات معتمدة عالمياً", "تحليل على مستوى الأقسام والفرق", "تقرير تفصيلي مع توصيات", "مقارنة بمعايير السوق", "خطة تحسين قابلة للقياس"],
    ideal: "الجهات الحكومية والشركات الكبيرة",
  },
  {
    id: 4,
    icon: "🧘",
    title: "برنامج الرفاه الشامل",
    subtitle: "Holistic Wellbeing Program",
    desc: "برنامج متكامل يجمع بين الدعم النفسي الفردي وورش العمل الجماعية والتقييم المؤسسي. مصمم لتحقيق تحول حقيقي ومستدام في ثقافة الصحة النفسية.",
    features: ["كل ما في البرامج الثلاثة السابقة", "مسؤول حساب مخصص من المركز", "تقارير شهرية وربع سنوية", "خط مباشر مع المدير الإكلينيكي", "تخصيص كامل حسب الجهة"],
    ideal: "الجهات الملتزمة بتحول حقيقي في ثقافة الرفاه",
  },
];

// --- STATS ---
const stats = [
  { num: "40%", label: "انخفاض الغياب بسبب الضغوط النفسية", source: "WHO, 2024" },
  { num: "5x", label: "عائد استثمار لكل ريال يُنفق على الصحة النفسية", source: "Deloitte, 2023" },
  { num: "67%", label: "من الموظفين يعانون من ضغوط تؤثر على أدائهم", source: "Gallup, 2024" },
  { num: "3x", label: "ارتفاع الاحتفاظ بالموظفين مع برامج EAP", source: "SHRM, 2023" },
];

// --- PACKAGES ---
const packages = [
  {
    name: "الأساسي",
    nameEn: "Essential",
    price: "يبدأ من 5,000",
    period: "ر.س / شهرياً",
    features: ["حتى 50 موظف", "4 جلسات فردية شهرياً", "ورشة عمل واحدة ربع سنوية", "تقرير سنوي", "دعم عبر البريد"],
    highlight: false,
  },
  {
    name: "المتقدم",
    nameEn: "Professional",
    price: "يبدأ من 12,000",
    period: "ر.س / شهرياً",
    features: ["حتى 200 موظف", "جلسات فردية غير محدودة", "ورشة عمل شهرية", "تقييم مؤسسي سنوي", "تقارير ربع سنوية", "خط طوارئ نفسي", "مسؤول حساب مخصص"],
    highlight: true,
  },
  {
    name: "المؤسسي",
    nameEn: "Enterprise",
    price: "مخصص",
    period: "حسب الاحتياج",
    features: ["عدد موظفين غير محدود", "كل مميزات المتقدم", "برنامج رفاه شامل مخصص", "تقارير شهرية تفصيلية", "خط مباشر مع المدير الإكلينيكي", "تخصيص كامل", "حضور ميداني في مقر الجهة"],
    highlight: false,
  },
];

// --- CLIENTS (sample logos/names) ---
const trustedBy = [
  "القطاع الحكومي", "القطاع الخاص", "المنظمات غير الربحية",
  "الجامعات", "المستشفيات", "شركات التقنية",
];

// --- FAQ ---
const faqs = [
  { q: "هل الجلسات الفردية سرية تماماً؟", a: "نعم — الإدارة تتلقى تقارير إحصائية فقط (عدد المستفيدين، نسبة الرضا) بدون أي معلومات شخصية أو تفاصيل الجلسات." },
  { q: "هل يمكن تقديم الخدمات أونلاين؟", a: "نعم — جميع البرامج متاحة حضورياً وأونلاين عبر Zoom. الورش الأونلاين تفاعلية بالكامل." },
  { q: "كم المدة المطلوبة للتعاقد؟", a: "الحد الأدنى 3 أشهر للبرنامج الأساسي و 6 أشهر للمتقدم. المؤسسي حسب الاتفاق." },
  { q: "هل تقدمون خدمات باللغة الإنجليزية؟", a: "نعم — لدينا مختصون يقدمون جلسات بالعربية والإنجليزية." },
  { q: "كيف يتم قياس أثر البرنامج؟", a: "عبر مقاييس معتمدة (قبل وبعد) + تقارير دورية + مؤشرات أداء واضحة (غياب، إنتاجية، رضا)." },
];

// ============================================================
// MAIN
// ============================================================
export default function CorporateWellness() {
  const [openFaq, setOpenFaq] = useState(null);
  const [formSent, setFormSent] = useState(false);

  return (
    <div style={{ direction: "rtl", fontFamily: font, background: t.bg, color: t.text, minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* ===== HERO ===== */}
      <section style={{
        background: `linear-gradient(160deg, ${t.hero1} 0%, ${t.hero2} 60%, #0a1a10 100%)`,
        padding: "140px 24px 100px", textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -120, right: -120, width: 400, height: 400, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(45,122,79,0.15) 0%, transparent 70%)",
        }} />

        <div style={{ maxWidth: 720, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{
            display: "inline-block", padding: "6px 18px", borderRadius: 20,
            background: "rgba(45,122,79,0.2)", color: "#6fcf97",
            fontSize: 12, fontWeight: 600, marginBottom: 28,
            border: "1px solid rgba(45,122,79,0.25)",
          }}>
            للجهات والمؤسسات وبيئات الأعمال
          </div>

          <h1 style={{ fontSize: "clamp(26px, 4.5vw, 44px)", fontWeight: 900, color: "#fff", lineHeight: 1.5, marginBottom: 20 }}>
            استثمر في صحة فريقك النفسية
            <br />
            <span style={{ color: "#6fcf97" }}>والنتائج تتكلم</span>
          </h1>

          <p style={{ fontSize: "clamp(14px, 2vw, 17px)", color: "rgba(255,255,255,0.55)", lineHeight: 2, marginBottom: 40, maxWidth: 560, margin: "0 auto 40px" }}>
            برامج متكاملة مصممة لبيئة العمل السعودية — من الدعم الفردي السري إلى التحول المؤسسي الشامل. نتائج قابلة للقياس.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
              style={{
                padding: "15px 36px", borderRadius: 12, border: "none",
                background: t.accent, color: t.white, fontSize: 16, fontWeight: 700,
                cursor: "pointer", fontFamily: font, boxShadow: "0 4px 24px rgba(45,122,79,0.3)",
              }}>
              اطلب عرضاً تقديمياً
            </button>
            <button onClick={() => document.getElementById("programs")?.scrollIntoView({ behavior: "smooth" })}
              style={{
                padding: "15px 36px", borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.8)",
                fontSize: 16, fontWeight: 600, cursor: "pointer", fontFamily: font,
              }}>
              تعرّف على البرامج
            </button>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section style={{ background: t.white, padding: "48px 24px", borderBottom: `1px solid ${t.border}` }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 24 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: t.accent, marginBottom: 6 }}>{s.num}</div>
              <div style={{ fontSize: 13, color: t.textMid, lineHeight: 1.8, marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 10, color: t.textDim }}>{s.source}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== PROGRAMS ===== */}
      <section id="programs" style={{ padding: "80px 24px", background: t.bg }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 12, color: t.accent, fontWeight: 700, marginBottom: 8 }}>برامجنا</div>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>حلول مصممة لبيئة عملك</h2>
            <p style={{ fontSize: 15, color: t.textDim, maxWidth: 480, margin: "0 auto", lineHeight: 1.8 }}>
              كل برنامج قابل للتخصيص حسب حجم مؤسستك واحتياجاتها الفعلية.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
            {programs.map(prog => (
              <div key={prog.id} style={{
                background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 18,
                padding: "28px 22px", transition: "all 0.25s", display: "flex", flexDirection: "column",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.boxShadow = `0 8px 32px ${t.accentGlow}`; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = t.borderLight; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <div style={{ fontSize: 36, marginBottom: 14 }}>{prog.icon}</div>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{prog.title}</h3>
                <div style={{ fontSize: 11, color: t.accent, fontWeight: 600, marginBottom: 12 }}>{prog.subtitle}</div>
                <p style={{ fontSize: 13, color: t.textMid, lineHeight: 2, marginBottom: 16, flex: 1 }}>{prog.desc}</p>
                <div style={{ marginBottom: 14 }}>
                  {prog.features.map((f, i) => (
                    <div key={i} style={{ fontSize: 12, color: t.textMid, lineHeight: 2.2, paddingRight: 14, position: "relative" }}>
                      <span style={{ position: "absolute", right: 0, color: t.accent }}>✓</span>
                      {f}
                    </div>
                  ))}
                </div>
                <div style={{ padding: "8px 12px", borderRadius: 8, background: t.accentPale, fontSize: 11, color: t.accent, fontWeight: 600 }}>
                  مناسب لـ: {prog.ideal}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PACKAGES ===== */}
      <section style={{ padding: "80px 24px", background: t.bgAlt }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 12, color: t.accent, fontWeight: 700, marginBottom: 8 }}>الباقات</div>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>اختر ما يناسب مؤسستك</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
            {packages.map((pkg, i) => (
              <div key={i} style={{
                background: pkg.highlight ? t.dark : t.card,
                border: pkg.highlight ? `2px solid ${t.accent}` : `1px solid ${t.borderLight}`,
                borderRadius: 18, padding: "32px 24px", textAlign: "center",
                position: "relative", overflow: "hidden",
              }}>
                {pkg.highlight && (
                  <div style={{
                    position: "absolute", top: 14, left: -30, transform: "rotate(45deg)",
                    background: t.accent, color: "#fff", padding: "4px 40px",
                    fontSize: 10, fontWeight: 700,
                  }}>الأكثر طلباً</div>
                )}
                <div style={{ fontSize: 13, fontWeight: 700, color: pkg.highlight ? "#6fcf97" : t.accent, marginBottom: 4 }}>{pkg.nameEn}</div>
                <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4, color: pkg.highlight ? "#fff" : t.dark }}>{pkg.name}</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: pkg.highlight ? "#6fcf97" : t.accent, marginBottom: 4 }}>{pkg.price}</div>
                <div style={{ fontSize: 12, color: pkg.highlight ? "rgba(255,255,255,0.5)" : t.textDim, marginBottom: 24 }}>{pkg.period}</div>

                {pkg.features.map((f, j) => (
                  <div key={j} style={{
                    fontSize: 13, lineHeight: 2.4,
                    color: pkg.highlight ? "rgba(255,255,255,0.7)" : t.textMid,
                    borderBottom: `1px solid ${pkg.highlight ? "rgba(255,255,255,0.08)" : t.borderLight}`,
                    padding: "4px 0",
                  }}>
                    {f}
                  </div>
                ))}

                <button onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                  style={{
                    marginTop: 24, width: "100%", padding: "12px", borderRadius: 10, border: "none",
                    background: pkg.highlight ? t.accent : t.accentPale,
                    color: pkg.highlight ? "#fff" : t.accent,
                    fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: font,
                  }}>
                  اطلب عرضاً
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY US ===== */}
      <section style={{ padding: "80px 24px", background: t.bg }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>لماذا مركز الرفاه؟</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
            {[
              { icon: "🎓", title: "فريق إكلينيكي معتمد", desc: "12 مختصاً بمؤهلات من دكتوراه وماجستير — ليس كوتشنج ولا تنمية ذاتية." },
              { icon: "🔒", title: "سرية مطلقة", desc: "الإدارة لا تعرف من استفاد. تقارير إحصائية فقط بدون أسماء." },
              { icon: "📈", title: "نتائج قابلة للقياس", desc: "مقاييس معتمدة قبل وبعد. أرقام حقيقية لا انطباعات." },
              { icon: "🇸🇦", title: "مصمم للسوق السعودي", desc: "نفهم ثقافة العمل المحلية والتحديات الفعلية للموظف السعودي." },
              { icon: "💻", title: "حضوري وأونلاين", desc: "مرونة كاملة — جلسات وورش في مقركم أو عبر Zoom." },
              { icon: "🎯", title: "تخصيص كامل", desc: "كل برنامج يُصمم حسب حجم مؤسستك وطبيعة عملها واحتياجاتها." },
            ].map((item, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 14,
                padding: "22px 18px",
              }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>{item.icon}</div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{item.title}</h4>
                <p style={{ fontSize: 13, color: t.textDim, lineHeight: 2 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section style={{ padding: "80px 24px", background: t.bgAlt }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800 }}>أسئلة شائعة</h2>
          </div>
          {faqs.map((faq, i) => (
            <div key={i} style={{
              background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 12,
              marginBottom: 8, overflow: "hidden",
            }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{
                  width: "100%", padding: "16px 20px", border: "none", background: "transparent",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  cursor: "pointer", fontFamily: font, fontSize: 14, fontWeight: 600,
                  color: t.dark, textAlign: "right",
                }}>
                <span>{faq.q}</span>
                <span style={{ fontSize: 18, color: t.accent, transform: openFaq === i ? "rotate(45deg)" : "rotate(0)", transition: "transform 0.2s" }}>+</span>
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 20px 16px", fontSize: 13, color: t.textMid, lineHeight: 2 }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== CONTACT FORM ===== */}
      <section id="contact" style={{
        padding: "80px 24px",
        background: `linear-gradient(160deg, ${t.hero1}, ${t.hero2})`,
      }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 10 }}>اطلب عرضاً تقديمياً</h2>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 2 }}>
              عبّئ النموذج وسيتواصل معك فريقنا خلال 24 ساعة عمل
            </p>
          </div>

          {formSent ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 8 }}>تم إرسال طلبك بنجاح</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,0.5)" }}>سنتواصل معك خلال 24 ساعة عمل</div>
            </div>
          ) : (
            <div style={{
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 18, padding: 28,
            }}>
              {[
                { label: "اسم الجهة *", placeholder: "مثال: شركة الرفاه للتقنية", type: "text" },
                { label: "اسم المسؤول *", placeholder: "الاسم الكامل", type: "text" },
                { label: "البريد الإلكتروني *", placeholder: "email@company.com", type: "email" },
                { label: "رقم الجوال *", placeholder: "05XXXXXXXX", type: "tel" },
                { label: "عدد الموظفين التقريبي", placeholder: "مثال: 150", type: "number" },
              ].map((field, i) => (
                <div key={i} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", display: "block", marginBottom: 6 }}>{field.label}</label>
                  <input type={field.type} placeholder={field.placeholder}
                    style={{
                      width: "100%", padding: "12px 14px", borderRadius: 10,
                      border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)",
                      color: "#fff", fontSize: 14, fontFamily: font, outline: "none",
                      boxSizing: "border-box", direction: "rtl",
                    }} />
                </div>
              ))}

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", display: "block", marginBottom: 6 }}>البرنامج المطلوب</label>
                <select style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.08)",
                  color: "#fff", fontSize: 14, fontFamily: font,
                }}>
                  <option value="">اختر البرنامج</option>
                  {programs.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                  <option value="custom">غير متأكد — أحتاج استشارة</option>
                </select>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", display: "block", marginBottom: 6 }}>ملاحظات إضافية</label>
                <textarea rows={3} placeholder="أي تفاصيل إضافية تساعدنا في إعداد العرض..."
                  style={{
                    width: "100%", padding: "12px 14px", borderRadius: 10,
                    border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)",
                    color: "#fff", fontSize: 14, fontFamily: font, outline: "none",
                    boxSizing: "border-box", resize: "vertical", direction: "rtl",
                  }} />
              </div>

              <button onClick={() => setFormSent(true)} style={{
                width: "100%", padding: "14px", borderRadius: 12, border: "none",
                background: t.accent, color: "#fff", fontSize: 16, fontWeight: 700,
                cursor: "pointer", fontFamily: font,
              }}>
                إرسال الطلب
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{ background: t.dark, padding: "32px 24px", textAlign: "center" }}>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>
          مركز الرفاه للاستشارات النفسية — الرياض
        </div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
          📞 +966 59 340 0100 | 📧 corporate@wellbeingsa.com
        </div>
      </footer>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}
