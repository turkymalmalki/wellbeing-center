import { useState, useEffect, useRef } from "react";

// ============================================================
// مركز الرفاه — الموقع الإلكتروني
// Landing Page | Arabic RTL | Nature-Inspired Design
// النظام السابع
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
  text: "#1a2e1f",
  textMid: "#4a6350",
  textDim: "#7a9580",
  border: "#dce8de",
  borderLight: "#eaf0eb",
  white: "#ffffff",
  hero1: "#1a3a28",
  hero2: "#0d1f14",
};

// --- SPECIALISTS DATA ---
const specialists = [
  { id: 1, name: "تركي المالكي", degree: "ماجستير", title: "علم نفس إكلينيكي", spec: "الهوية • الصدمات • العلاج الوجودي", types: ["فردي", "زوجي"], gender: "ذكر", price: 350 },
  { id: 2, name: "نور الخضير", degree: "ماجستير", title: "علم نفس إكلينيكي", spec: "القلق • نوبات الهلع • الشخصية الحدية", types: ["فردي"], gender: "أنثى", price: 400 },
  { id: 3, name: "عبدالحكيم اليوسف", degree: "ماجستير", title: "علم نفس إكلينيكي", spec: "إكلينيكي عام • زوجي", types: ["فردي", "زوجي"], gender: "ذكر", price: 350 },
  { id: 4, name: "سلمى الوهيبة", degree: "ماجستير", title: "علم نفس إكلينيكي", spec: "إكلينيكي عام • زوجي", types: ["فردي", "زوجي"], gender: "أنثى", price: 350 },
  { id: 5, name: "حنان الفايز", degree: "دكتوراه", title: "علم نفس إكلينيكي", spec: "إكلينيكي متقدم", types: ["فردي"], gender: "أنثى", price: 450 },
  { id: 6, name: "إيمان الرواف", degree: "دكتوراه", title: "علم نفس إكلينيكي", spec: "إكلينيكي متقدم", types: ["فردي"], gender: "أنثى", price: 450 },
  { id: 7, name: "غادة الخضير", degree: "دكتوراه", title: "علم نفس إكلينيكي", spec: "إكلينيكي متقدم", types: ["فردي"], gender: "أنثى", price: 450 },
  { id: 8, name: "فدوى الجلبان", degree: "ماجستير", title: "علاج أسري", spec: "أسري • زوجي", types: ["أسري", "زوجي"], gender: "أنثى", price: 550 },
  { id: 9, name: "رزان بن عبدان", degree: "ماجستير", title: "علم نفس إكلينيكي", spec: "إكلينيكي عام", types: ["فردي"], gender: "أنثى", price: 300 },
  { id: 10, name: "معاذ الحقيلي", degree: "ماجستير", title: "علم نفس إكلينيكي", spec: "إكلينيكي عام", types: ["فردي"], gender: "ذكر", price: 300 },
  { id: 11, name: "نورة المصيبيح", degree: "بكالوريوس", title: "علم نفس إكلينيكي", spec: "إكلينيكي عام", types: ["فردي"], gender: "أنثى", price: 250 },
  { id: 12, name: "أرياف القريشي", degree: "بكالوريوس", title: "علم نفس إكلينيكي", spec: "إكلينيكي عام", types: ["فردي"], gender: "أنثى", price: 250 },
];

// --- SERVICES DATA ---
const services = [
  { icon: "🧠", title: "الاستشارة الفردية", desc: "جلسات خاصة مع مختص لمعالجة القلق، الاكتئاب، الصدمات، أو أي تحدٍّ نفسي شخصي.", durations: "45 أو 60 دقيقة", priceRange: "250 — 550 ريال" },
  { icon: "💑", title: "الاستشارة الزوجية", desc: "جلسات مشتركة لتحسين التواصل وحل الخلافات وبناء علاقة أقوى بين الشريكين.", durations: "60 دقيقة", priceRange: "550 ريال" },
  { icon: "👨‍👩‍👧‍👦", title: "العلاج الأسري", desc: "جلسات مع أفراد الأسرة لمعالجة الديناميكيات المؤثرة على الجميع.", durations: "90 دقيقة", priceRange: "700 ريال" },
  { icon: "💻", title: "الجلسات الأونلاين", desc: "نفس جودة الجلسة الحضورية عبر Zoom — من أي مكان في العالم.", durations: "45 / 60 / 90 دقيقة", priceRange: "نفس أسعار الحضوري" },
  { icon: "⏱️", title: "جلسة المتابعة السريعة", desc: "جلسة قصيرة لمتابعة التقدم أو مناقشة موضوع محدد بسرعة.", durations: "30 دقيقة", priceRange: "200 ريال" },
  { icon: "📋", title: "التقييم النفسي الشامل", desc: "تقييم متعمق باستخدام مقاييس معتمدة لفهم الحالة بدقة ووضع خطة علاج.", durations: "90 دقيقة", priceRange: "حسب المختص" },
];

// --- STATS ---
const stats = [
  { num: "12", label: "مختصاً معتمداً" },
  { num: "3", label: "غرف علاجية" },
  { num: "+5", label: "مناهج علاجية" },
  { num: "24/7", label: "حجز إلكتروني" },
];

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function WellbeingWebsite() {
  const [activeSection, setActiveSection] = useState("home");
  const [teamFilter, setTeamFilter] = useState("الكل");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileMenu(false);
  }

  const navItems = [
    { id: "home", label: "الرئيسية" },
    { id: "services", label: "الخدمات" },
    { id: "team", label: "الفريق" },
    { id: "booking", label: "احجز الآن" },
  ];

  const filteredTeam = teamFilter === "الكل" ? specialists
    : teamFilter === "ذكر" || teamFilter === "أنثى" ? specialists.filter(s => s.gender === teamFilter)
    : specialists.filter(s => s.types.includes(teamFilter));

  return (
    <div style={{ direction: "rtl", fontFamily: font, background: t.bg, color: t.text, minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* ===== NAVBAR ===== */}
      <nav style={{
        position: "fixed", top: 0, right: 0, left: 0, zIndex: 100,
        background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? `1px solid ${t.border}` : "none",
        transition: "all 0.35s ease",
        padding: scrolled ? "10px 0" : "16px 0",
      }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: scrolled ? t.accent : "rgba(255,255,255,0.15)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 900, color: scrolled ? t.white : t.white,
              transition: "all 0.3s",
            }}>W</div>
            <span style={{
              fontWeight: 800, fontSize: 16,
              color: scrolled ? t.dark : "#fff",
              transition: "color 0.3s",
            }}>مركز الرفاه</span>
          </div>

          {/* Desktop nav */}
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {navItems.map(item => (
              <button key={item.id} onClick={() => scrollTo(item.id)}
                style={{
                  padding: "8px 16px", borderRadius: 8, border: "none",
                  background: item.id === "booking"
                    ? t.accent
                    : "transparent",
                  color: item.id === "booking"
                    ? t.white
                    : scrolled ? t.text : "rgba(255,255,255,0.85)",
                  fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: font,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  if (item.id !== "booking") e.currentTarget.style.background = scrolled ? t.accentPale : "rgba(255,255,255,0.1)";
                }}
                onMouseLeave={e => {
                  if (item.id !== "booking") e.currentTarget.style.background = "transparent";
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ===== HERO ===== */}
      <section id="home" style={{
        background: `linear-gradient(160deg, ${t.hero1} 0%, ${t.hero2} 60%, #0a1a10 100%)`,
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden", padding: "120px 24px 80px",
      }}>
        {/* Decorative elements */}
        <div style={{
          position: "absolute", top: -100, left: -100, width: 400, height: 400,
          borderRadius: "50%", background: "radial-gradient(circle, rgba(45,122,79,0.12) 0%, transparent 70%)",
        }} />
        <div style={{
          position: "absolute", bottom: -60, right: -60, width: 300, height: 300,
          borderRadius: "50%", background: "radial-gradient(circle, rgba(45,122,79,0.08) 0%, transparent 70%)",
        }} />

        <div style={{ maxWidth: 720, textAlign: "center", position: "relative", zIndex: 1 }}>
          <div style={{
            display: "inline-block", padding: "6px 18px", borderRadius: 20,
            background: "rgba(45,122,79,0.2)", color: "#6fcf97",
            fontSize: 12, fontWeight: 600, marginBottom: 28, letterSpacing: 0.5,
            border: "1px solid rgba(45,122,79,0.25)",
          }}>
            مركز الرفاه للاستشارات النفسية — الرياض
          </div>

          <h1 style={{
            fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900, color: "#fff",
            lineHeight: 1.5, marginBottom: 24, letterSpacing: -0.5,
          }}>
            الصحة النفسية ليست رفاهية
            <br />
            <span style={{ color: "#6fcf97" }}>هي أساس كل شيء آخر</span>
          </h1>

          <p style={{
            fontSize: "clamp(14px, 2vw, 17px)", color: "rgba(255,255,255,0.6)",
            lineHeight: 2, marginBottom: 40, maxWidth: 540, margin: "0 auto 40px",
          }}>
            12 مختصاً معتمداً — جلسات حضورية وأونلاين — بيئة آمنة ومهنية مبنية على أحدث المناهج العلاجية العالمية.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => scrollTo("booking")} style={{
              padding: "15px 36px", borderRadius: 12, border: "none",
              background: t.accent, color: t.white, fontSize: 16,
              fontWeight: 700, cursor: "pointer", fontFamily: font,
              boxShadow: "0 4px 24px rgba(45,122,79,0.3)",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(45,122,79,0.4)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(45,122,79,0.3)"; }}
            >
              احجز جلستك الآن
            </button>
            <button onClick={() => scrollTo("services")} style={{
              padding: "15px 36px", borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.8)",
              fontSize: 16, fontWeight: 600, cursor: "pointer", fontFamily: font,
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
            >
              تعرّف على خدماتنا
            </button>
          </div>
        </div>
      </section>

      {/* ===== STATS BAR ===== */}
      <section style={{
        background: t.white, borderBottom: `1px solid ${t.border}`,
        padding: "32px 24px",
      }}>
        <div style={{
          maxWidth: 900, margin: "0 auto",
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20,
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: t.accent, marginBottom: 4 }}>{s.num}</div>
              <div style={{ fontSize: 13, color: t.textDim, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== SERVICES ===== */}
      <section id="services" style={{ padding: "80px 24px", background: t.bg }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 12, color: t.accent, fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>خدماتنا</div>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, color: t.dark }}>ماذا نقدّم لك</h2>
            <p style={{ fontSize: 15, color: t.textDim, maxWidth: 500, margin: "0 auto", lineHeight: 1.8 }}>
              خدمات مبنية على مناهج علاجية معتمدة عالمياً — CBT، DBT، EMDR، العلاج الأسري النسقي، والعلاج الوجودي.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
            {services.map((svc, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 16,
                padding: "28px 24px", transition: "all 0.25s",
                cursor: "default",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.boxShadow = `0 8px 32px ${t.accentGlow}`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = t.borderLight; e.currentTarget.style.boxShadow = "none"; }}
              >
                <div style={{ fontSize: 32, marginBottom: 14 }}>{svc.icon}</div>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10, color: t.dark }}>{svc.title}</h3>
                <p style={{ fontSize: 13, color: t.textMid, lineHeight: 2, marginBottom: 14 }}>{svc.desc}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, background: t.accentPale, color: t.accent, fontWeight: 600 }}>
                    {svc.durations}
                  </span>
                  <span style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, background: "#fef9e7", color: t.gold, fontWeight: 600 }}>
                    {svc.priceRange}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TEAM ===== */}
      <section id="team" style={{ padding: "80px 24px", background: t.bgAlt }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{ fontSize: 12, color: t.accent, fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>فريقنا</div>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, color: t.dark }}>المختصون</h2>
            <p style={{ fontSize: 15, color: t.textDim, maxWidth: 460, margin: "0 auto", lineHeight: 1.8 }}>
              فريق من المختصين المعتمدين بمؤهلات عالية وخبرات متنوعة.
            </p>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 28, flexWrap: "wrap" }}>
            {["الكل", "فردي", "زوجي", "أسري", "ذكر", "أنثى"].map(f => (
              <button key={f} onClick={() => setTeamFilter(f)}
                style={{
                  padding: "7px 18px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                  border: `1px solid ${teamFilter === f ? t.accent : t.border}`,
                  background: teamFilter === f ? t.accent : t.white,
                  color: teamFilter === f ? t.white : t.textMid,
                  cursor: "pointer", fontFamily: font, transition: "all 0.2s",
                }}>
                {f}
              </button>
            ))}
          </div>

          {/* Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 14 }}>
            {filteredTeam.map(s => (
              <div key={s.id} style={{
                background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 16,
                padding: "24px 20px", textAlign: "center", transition: "all 0.25s",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.06)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <div style={{
                  width: 72, height: 72, borderRadius: 20, margin: "0 auto 14px",
                  background: `linear-gradient(135deg, ${t.accentPale}, ${t.bgAlt})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 800, color: t.accent,
                  border: `2px solid ${t.border}`,
                }}>
                  {s.name.split(" ")[0][0]}{s.name.split(" ")[1]?.[0] || ""}
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: t.dark }}>{s.name}</h4>
                <div style={{ fontSize: 12, color: t.accent, fontWeight: 600, marginBottom: 6 }}>{s.degree} — {s.title}</div>
                <div style={{ fontSize: 12, color: t.textDim, marginBottom: 12, lineHeight: 1.8 }}>{s.spec}</div>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }}>
                  {s.types.map(tp => (
                    <span key={tp} style={{
                      padding: "3px 10px", borderRadius: 6, fontSize: 10, fontWeight: 600,
                      background: t.accentPale, color: t.accent,
                    }}>{tp}</span>
                  ))}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: t.dark, marginBottom: 12 }}>
                  يبدأ من {s.price} ريال
                </div>
                <button onClick={() => scrollTo("booking")} style={{
                  width: "100%", padding: "10px", borderRadius: 10,
                  background: t.accent, border: "none", color: t.white,
                  fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: font,
                }}>
                  احجز الآن
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BOOKING CTA ===== */}
      <section id="booking" style={{
        padding: "80px 24px",
        background: `linear-gradient(160deg, ${t.hero1}, ${t.hero2})`,
      }}>
        <div style={{ maxWidth: 640, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 14, lineHeight: 1.5 }}>
            جاهز تبدأ؟
          </h2>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.6)", marginBottom: 36, lineHeight: 2 }}>
            احجز جلستك الأولى الآن — اختر المختص، اليوم، والوقت اللي يناسبك.
            <br />حضوري في المركز أو أونلاين عبر Zoom.
          </p>

          {/* Booking Steps */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 36 }}>
            {[
              { step: "1", label: "اختر المختص" },
              { step: "2", label: "اختر الموعد" },
              { step: "3", label: "حضوري أو أونلاين" },
              { step: "4", label: "أكّد الحجز" },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12, margin: "0 auto 8px",
                  background: "rgba(45,122,79,0.3)", color: "#6fcf97",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, fontWeight: 800,
                }}>{s.step}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <button style={{
            padding: "16px 48px", borderRadius: 14, border: "none",
            background: t.white, color: t.accent, fontSize: 17,
            fontWeight: 800, cursor: "pointer", fontFamily: font,
            boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
            transition: "transform 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
          >
            احجز جلستك الآن ←
          </button>

          <div style={{ marginTop: 20, fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
            الحجز الإلكتروني متاح 24/7
          </div>
        </div>
      </section>

      {/* ===== CONTACT INFO ===== */}
      <section style={{ padding: "60px 24px", background: t.bg }}>
        <div style={{
          maxWidth: 900, margin: "0 auto",
          display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 20,
        }}>
          {[
            { icon: "📍", title: "الموقع", detail: "الرياض، المملكة العربية السعودية" },
            { icon: "📞", title: "الهاتف", detail: "+966 59 340 0100" },
            { icon: "🕐", title: "ساعات العمل", detail: "الأحد — الخميس\n9 صباحاً — 9 مساءً" },
          ].map((c, i) => (
            <div key={i} style={{
              background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 14,
              padding: 24, textAlign: "center",
            }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{c.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, color: t.dark }}>{c.title}</div>
              <div style={{ fontSize: 13, color: t.textDim, lineHeight: 2, whiteSpace: "pre-line" }}>{c.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{
        background: t.dark, padding: "48px 24px 24px", color: "rgba(255,255,255,0.5)",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 32, marginBottom: 32,
          }}>
            {/* Brand */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, background: t.accent,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 15, fontWeight: 900, color: "#fff",
                }}>W</div>
                <span style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>مركز الرفاه</span>
              </div>
              <div style={{ fontSize: 12, lineHeight: 2 }}>
                مركز متخصص في الاستشارات النفسية — نساعدك تعيش حياة أفضل.
              </div>
            </div>

            {/* Links */}
            <div>
              <div style={{ fontWeight: 700, color: "#fff", fontSize: 13, marginBottom: 12 }}>روابط سريعة</div>
              {["الخدمات", "الفريق", "احجز الآن"].map((l, i) => (
                <div key={i} style={{ fontSize: 12, marginBottom: 8, cursor: "pointer" }}
                  onClick={() => scrollTo(["services", "team", "booking"][i])}>
                  {l}
                </div>
              ))}
            </div>

            {/* Legal - الفجوة 26 */}
            <div>
              <div style={{ fontWeight: 700, color: "#fff", fontSize: 13, marginBottom: 12 }}>قانوني</div>
              {[
                "سياسة الخصوصية",
                "الشروط والأحكام",
                "سياسة الإلغاء والاسترجاع",
                "إخلاء المسؤولية الطبية",
              ].map((l, i) => (
                <div key={i} style={{ fontSize: 12, marginBottom: 8, cursor: "pointer" }}>{l}</div>
              ))}
            </div>

            {/* Contact */}
            <div>
              <div style={{ fontWeight: 700, color: "#fff", fontSize: 13, marginBottom: 12 }}>تواصل معنا</div>
              <div style={{ fontSize: 12, lineHeight: 2.2 }}>
                <div>📞 +966 59 340 0100</div>
                <div>📧 info@wellbeingsa.com</div>
                <div>🌐 wellbeingsa.com</div>
              </div>
            </div>
          </div>

          {/* Medical disclaimer - الفجوة 26 */}
          <div style={{
            borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 20,
            fontSize: 11, lineHeight: 2, textAlign: "center", color: "rgba(255,255,255,0.3)",
          }}>
            <div style={{ marginBottom: 8 }}>
              <strong style={{ color: "rgba(255,255,255,0.5)" }}>إخلاء مسؤولية:</strong> الخدمات المقدمة هي استشارات نفسية وليست علاجاً طبياً. لا يتم تشخيص الأمراض أو وصف الأدوية. في حالات الطوارئ النفسية اتصل بخط مساندة 920033360 أو الطوارئ 911.
            </div>
            <div>© 2026 مركز الرفاه للاستشارات النفسية — جميع الحقوق محفوظة</div>
          </div>
        </div>
      </footer>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { overflow-x: hidden; }
        @media (max-width: 600px) {
          section { padding-left: 16px !important; padding-right: 16px !important; }
        }
      `}</style>
    </div>
  );
}
