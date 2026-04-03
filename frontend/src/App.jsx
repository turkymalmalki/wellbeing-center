import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";

// Pages
import WellbeingWebsite from "./pages/WellbeingWebsite.jsx";
import SelfAssessment from "./pages/SelfAssessment.jsx";
import CorporateWellness from "./pages/CorporateWellness.jsx";
import WellbeingBot from "./pages/WellbeingBot.jsx";
import WellbeingTherapistPortal from "./pages/TherapistPortal.jsx";
import ClinicalFiles from "./pages/ClinicalFiles.jsx";
import BookingSystem from "./pages/BookingSystem.jsx";
import InvoiceSystem from "./pages/InvoiceSystem.jsx";
import AccountingSystem from "./pages/AccountingSystem.jsx";
import HRSystem from "./pages/HRSystem.jsx";

const font = `'Noto Kufi Arabic', 'IBM Plex Sans Arabic', 'Tajawal', sans-serif`;

const publicPages = [
  { path: "/", label: "الموقع الرئيسي", icon: "🏠", component: WellbeingWebsite },
  { path: "/self-assessment", label: "اختبر نفسك", icon: "📋", component: SelfAssessment },
  { path: "/corporate", label: "برامج الجهات", icon: "🏢", component: CorporateWellness },
  { path: "/bot", label: "البوت الذكي", icon: "🤖", component: WellbeingBot },
];

const adminPages = [
  { path: "/therapist", label: "بوابة المعالج", icon: "👨‍⚕️", component: WellbeingTherapistPortal },
  { path: "/patients", label: "ملفات المراجعين", icon: "📁", component: ClinicalFiles },
  { path: "/booking", label: "المواعيد والحجوزات", icon: "📅", component: BookingSystem },
  { path: "/invoicing", label: "الفوترة", icon: "🧾", component: InvoiceSystem },
  { path: "/accounting", label: "المحاسبة", icon: "📊", component: AccountingSystem },
  { path: "/hr", label: "شؤون الموظفين", icon: "👥", component: HRSystem },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Navigation({ isOpen, setIsOpen }) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
            zIndex: 998, display: window.innerWidth > 900 ? "none" : "block",
          }}
        />
      )}

      <nav style={{
        position: "fixed", top: 0, right: 0, height: "100vh",
        width: isOpen ? 260 : 0, overflow: "hidden",
        background: "linear-gradient(180deg, #0a1628 0%, #0d1f3c 100%)",
        borderLeft: "1px solid #1e3a5f",
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        zIndex: 999, display: "flex", flexDirection: "column",
        boxShadow: isOpen ? "-4px 0 24px rgba(0,0,0,0.3)" : "none",
      }}>
        {/* Header */}
        <div style={{
          padding: "20px 16px", borderBottom: "1px solid #1e3a5f",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          minHeight: 70,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #2d7a4f, #3d9963)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 800, color: "#fff",
            }}>W</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", fontFamily: font }}>
                مركز الرفاه
              </div>
              <div style={{ fontSize: 10, color: "#64748b", fontFamily: font }}>
                Wellbeing Center
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: "none", border: "none", color: "#64748b",
              fontSize: 20, cursor: "pointer", padding: 4,
            }}
          >✕</button>
        </div>

        {/* Navigation links */}
        <div style={{ flex: 1, overflowY: "auto", padding: "12px 8px" }}>
          {/* Public section */}
          <div style={{
            fontSize: 10, color: "#4a6a8a", fontWeight: 700, padding: "8px 12px",
            textTransform: "uppercase", letterSpacing: 1, fontFamily: font,
          }}>
            الخدمات العامة
          </div>
          {publicPages.map(p => (
            <NavLink
              key={p.path}
              to={p.path}
              onClick={() => window.innerWidth <= 900 && setIsOpen(false)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: 8, margin: "2px 0",
                textDecoration: "none", fontSize: 13, fontWeight: 600,
                fontFamily: font, transition: "all 0.2s",
                background: location.pathname === p.path ? "rgba(45,122,79,0.15)" : "transparent",
                color: location.pathname === p.path ? "#4ade80" : "#94a3b8",
              }}
            >
              <span style={{ fontSize: 16, width: 24, textAlign: "center" }}>{p.icon}</span>
              <span>{p.label}</span>
            </NavLink>
          ))}

          {/* Divider */}
          <div style={{
            margin: "16px 12px 8px", borderTop: "1px solid #1e3a5f",
          }} />
          <div style={{
            fontSize: 10, color: "#4a6a8a", fontWeight: 700, padding: "8px 12px",
            textTransform: "uppercase", letterSpacing: 1, fontFamily: font,
          }}>
            الأنظمة الإدارية 🔒
          </div>
          {adminPages.map(p => (
            <NavLink
              key={p.path}
              to={p.path}
              onClick={() => window.innerWidth <= 900 && setIsOpen(false)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px", borderRadius: 8, margin: "2px 0",
                textDecoration: "none", fontSize: 13, fontWeight: 600,
                fontFamily: font, transition: "all 0.2s",
                background: location.pathname === p.path ? "rgba(45,122,79,0.15)" : "transparent",
                color: location.pathname === p.path ? "#4ade80" : "#94a3b8",
              }}
            >
              <span style={{ fontSize: 16, width: 24, textAlign: "center" }}>{p.icon}</span>
              <span>{p.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          padding: "12px 16px", borderTop: "1px solid #1e3a5f",
          fontSize: 10, color: "#475569", textAlign: "center", fontFamily: font,
        }}>
          © 2026 مركز الرفاه — v1.0
        </div>
      </nav>
    </>
  );
}

function AppLayout() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ minHeight: "100vh", direction: "rtl" }}>
      <Navigation isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: "fixed", top: 16, right: 16, zIndex: 997,
          width: 44, height: 44, borderRadius: 12,
          background: "linear-gradient(135deg, #0a1628, #0d1f3c)",
          border: "1px solid #1e3a5f", color: "#e2e8f0",
          fontSize: 20, cursor: "pointer", display: isOpen ? "none" : "flex",
          alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
          transition: "all 0.2s",
        }}
      >
        ☰
      </button>

      {/* Page content */}
      <ScrollToTop />
      <Routes>
        {publicPages.map(p => (
          <Route key={p.path} path={p.path} element={<p.component />} />
        ))}
        {adminPages.map(p => (
          <Route key={p.path} path={p.path} element={<p.component />} />
        ))}
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
