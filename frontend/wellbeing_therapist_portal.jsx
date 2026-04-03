import { useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────
// Wellbeing Center — Therapist Portal (بوابة المعالج)
// IT-BUILD-03-PORTAL — v2 Mobile-First
// RTL Arabic Interface
// ─────────────────────────────────────────────

// ══════════════════════════════════════════════
// MOCK DATA
// ══════════════════════════════════════════════

const THERAPIST = {
  id: "T-001", name: "تركي المالكي", qualification: "ماجستير إكلينيكي",
  specialization: "الهوية، الصدمات، العلاج الوجودي", commission: 50,
  workDays: ["الأحد", "الثلاثاء", "الخميس"], preferredRoom: "Being",
  sessionTypes: ["فردي", "زوجي"], email: "turki@wellbeingsa.com",
  phone: "0591234567", twoFA: false,
};

const SESSION_TYPES = ["تقييم أولي","متابعة","أزمة","إغلاق","فردي قياسي","زوجي","أسري","إعادة تقييم","جلسة تشخيصية","استشارة قصيرة"];
const RISK_LEVELS = [
  { key: "low", label: "منخفض", color: "#2ecc71", bg: "#e8f8f0" },
  { key: "medium", label: "متوسط", color: "#f39c12", bg: "#fef5e7" },
  { key: "high", label: "عالي", color: "#e74c3c", bg: "#fdedec" },
];

const TODAY_APPOINTMENTS = [
  { id:"A-101", time:"09:00", patientName:"أحمد محمد", patientId:"P-001", type:"متابعة", duration:45, mode:"حضوري", room:"Being", status:"مؤكد", risk:"low", hasPendingNote:true },
  { id:"A-102", time:"10:00", patientName:"سارة العلي", patientId:"P-002", type:"زوجي", duration:60, mode:"حضوري", room:"Being", status:"مؤكد", risk:"medium", hasPendingNote:false },
  { id:"A-103", time:"14:00", patientName:"خالد الرشيد", patientId:"P-003", type:"فردي قياسي", duration:45, mode:"أونلاين", room:null, status:"في الانتظار", risk:"high", hasPendingNote:false },
  { id:"A-104", time:"16:00", patientName:"منى السالم", patientId:"P-004", type:"تقييم أولي", duration:90, mode:"حضوري", room:"Being", status:"مؤكد", risk:"low", hasPendingNote:false },
];

const PENDING_TASKS = [
  { id:"T1", type:"note", label:"ملاحظة جلسة متأخرة", patient:"أحمد محمد", patientId:"P-001", due:"متأخر — أمس", urgent:true },
  { id:"T2", type:"homework", label:"واجب مكتمل من مراجع", patient:"سارة العلي", patientId:"P-002", due:"اليوم", urgent:false },
  { id:"T3", type:"plan_review", label:"مراجعة خطة علاجية", patient:"خالد الرشيد", patientId:"P-003", due:"هذا الأسبوع", urgent:false },
  { id:"T4", type:"medication", label:"مراجعة أدوية", patient:"فاطمة الحربي", patientId:"P-005", due:"اليوم", urgent:true },
];

const PATIENTS = [
  {
    id:"P-001", name:"أحمد محمد", age:32, gender:"ذكر", status:"نشط", risk:"low",
    phone:"0551234567", nationality:"سعودي", language:"عربي", maritalStatus:"متزوج",
    children:2, firstVisit:"2025-11-15", totalSessions:14,
    diagnosis:"F41.1 — اضطراب القلق المعمم", approach:"CBT",
    emergencyContact:{ name:"محمد أحمد", phone:"0559876543", relation:"أب" },
    previousTherapy:true, currentMedication:{ active:true, details:"سيرترالين 50mg" },
    referralSource:"بحث جوجل",
    treatmentPlan:{
      goals:[
        { id:"G1", text:"تقليل نوبات القلق", status:"قيد العمل", progress:60 },
        { id:"G2", text:"تحسين جودة النوم", status:"قيد العمل", progress:40 },
        { id:"G3", text:"تعلم تقنيات الاسترخاء", status:"مكتمل", progress:100 },
      ],
      approach:"CBT", expectedSessions:16, nextReview:"بعد جلستين", startDate:"2025-11-15",
    },
    scores:[
      { date:"2025-11", phq9:14, gad7:16 }, { date:"2025-12", phq9:12, gad7:13 },
      { date:"2026-01", phq9:10, gad7:11 }, { date:"2026-02", phq9:8, gad7:9 },
      { date:"2026-03", phq9:6, gad7:7 },
    ],
    notes:[{
      id:"N1", date:"2026-03-28", type:"SOAP", sessionType:"متابعة",
      subjective:"يذكر المراجع تحسن في النوم وتقليل في القلق. لا يزال يشعر بتوتر في بيئة العمل.",
      objective:"المظهر مناسب، التواصل البصري جيد، المزاج مستقر.",
      assessment:"تحسن مستمر في أعراض القلق. يحتاج عمل إضافي على ضغوط العمل.",
      plan:"استمرار CBT + تمارين الاسترخاء. مراجعة الأدوية مع الطبيب النفسي.",
      riskUpdate:"low",
    }],
    mse:{ appearance:"مناسب ومرتب", behavior:"متعاون", speech:"طبيعي", mood:"قلق خفيف", affect:"متوافق", thought:"منظم", perception:"طبيعي", cognition:"سليم", insight:"جيد", judgment:"جيد" },
    caseFormulation:"مراجع يعاني من اضطراب قلق معمم مرتبط بضغوط العمل وتوقعات عائلية. التاريخ يشير لنمط قلق منذ الطفولة. العوامل المحافظة تشمل أنماط تفكير كارثية وتجنب المواجهة.",
  },
  {
    id:"P-002", name:"سارة العلي", age:28, gender:"أنثى", status:"نشط", risk:"medium",
    phone:"0559876543", nationality:"سعودية", language:"عربي", maritalStatus:"متزوجة",
    children:1, firstVisit:"2026-01-10", totalSessions:8,
    diagnosis:"Z63.0 — مشاكل في العلاقة الزوجية", approach:"العلاج الأسري النسقي",
    emergencyContact:{ name:"نورة العلي", phone:"0551112222", relation:"أم" },
    previousTherapy:false, currentMedication:{ active:false, details:"" },
    referralSource:"توصية صديقة",
    treatmentPlan:{
      goals:[
        { id:"G1", text:"تحسين التواصل الزوجي", status:"قيد العمل", progress:30 },
        { id:"G2", text:"بناء مهارات حل النزاعات", status:"قيد العمل", progress:20 },
      ],
      approach:"العلاج الأسري النسقي", expectedSessions:12, nextReview:"بعد 4 جلسات", startDate:"2026-01-10",
    },
    scores:[ { date:"2026-01", phq9:8, gad7:10 }, { date:"2026-02", phq9:7, gad7:9 }, { date:"2026-03", phq9:7, gad7:8 } ],
    notes:[], mse:null, caseFormulation:"",
  },
  {
    id:"P-003", name:"خالد الرشيد", age:45, gender:"ذكر", status:"نشط", risk:"high",
    phone:"0557778888", nationality:"سعودي", language:"عربي", maritalStatus:"مطلق",
    children:3, firstVisit:"2026-02-05", totalSessions:6,
    diagnosis:"F43.10 — اضطراب ما بعد الصدمة", approach:"EMDR",
    emergencyContact:{ name:"عبدالله الرشيد", phone:"0553334444", relation:"أخ" },
    previousTherapy:true, currentMedication:{ active:true, details:"فلوكسيتين 40mg + كويتيابين 25mg" },
    referralSource:"إحالة طبيب نفسي",
    treatmentPlan:{
      goals:[
        { id:"G1", text:"معالجة ذكريات الصدمة", status:"قيد العمل", progress:15 },
        { id:"G2", text:"تقليل الكوابيس واضطرابات النوم", status:"قيد العمل", progress:10 },
        { id:"G3", text:"استعادة الأداء الوظيفي", status:"لم يبدأ", progress:0 },
      ],
      approach:"EMDR", expectedSessions:20, nextReview:"بعد 6 جلسات", startDate:"2026-02-05",
    },
    scores:[ { date:"2026-02", phq9:18, gad7:17 }, { date:"2026-03", phq9:16, gad7:15 } ],
    notes:[],
    mse:{ appearance:"متعب المظهر", behavior:"حذر ومتحفظ", speech:"بطيء", mood:"حزين ومكتئب", affect:"مقيّد", thought:"يميل للاجترار", perception:"يبلغ عن كوابيس متكررة", cognition:"تركيز ضعيف", insight:"متوسط", judgment:"مقبول" },
    caseFormulation:"مراجع يعاني من PTSD بعد حادث مروري شديد قبل سنة. فقدان الزواج كعامل مفاقم. تاريخ طفولة صعب يُضاف كعامل استعداد.",
  },
];

const WEEK_SCHEDULE = [
  { day:"الأحد", date:"30 مارس", appointments:[
    { time:"09:00", patient:"أحمد محمد", type:"متابعة", mode:"حضوري", risk:"low", status:"مكتمل" },
    { time:"11:00", patient:"فاطمة الحربي", type:"فردي قياسي", mode:"أونلاين", risk:"low", status:"مكتمل" },
  ]},
  { day:"الاثنين", date:"31 مارس", appointments:[] },
  { day:"الثلاثاء", date:"1 أبريل", appointments:[
    { time:"09:00", patient:"أحمد محمد", type:"متابعة", mode:"حضوري", risk:"low", status:"مؤكد" },
    { time:"10:00", patient:"سارة العلي", type:"زوجي", mode:"حضوري", risk:"medium", status:"مؤكد" },
    { time:"14:00", patient:"خالد الرشيد", type:"فردي قياسي", mode:"أونلاين", risk:"high", status:"في الانتظار" },
    { time:"16:00", patient:"منى السالم", type:"تقييم أولي", mode:"حضوري", risk:"low", status:"مؤكد" },
  ]},
  { day:"الأربعاء", date:"2 أبريل", appointments:[] },
  { day:"الخميس", date:"3 أبريل", appointments:[
    { time:"09:00", patient:"فاطمة الحربي", type:"متابعة", mode:"حضوري", risk:"low", status:"مؤكد" },
    { time:"11:00", patient:"سارة العلي", type:"زوجي", mode:"حضوري", risk:"medium", status:"مؤكد" },
  ]},
];

const EARNINGS_DATA = {
  month:"مارس 2026",
  sessions:[
    { date:"2 مارس", patient:"أحمد محمد", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"4 مارس", patient:"سارة العلي", type:"زوجي 60د", price:550, status:"مدفوع" },
    { date:"6 مارس", patient:"خالد الرشيد", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"9 مارس", patient:"أحمد محمد", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"11 مارس", patient:"فاطمة الحربي", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"13 مارس", patient:"سارة العلي", type:"زوجي 60د", price:550, status:"مدفوع" },
    { date:"16 مارس", patient:"أحمد محمد", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"18 مارس", patient:"خالد الرشيد", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"20 مارس", patient:"منى السالم", type:"تقييم 90د", price:450, status:"مدفوع" },
    { date:"23 مارس", patient:"أحمد محمد", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"25 مارس", patient:"فاطمة الحربي", type:"فردي 45د", price:350, status:"مدفوع" },
    { date:"27 مارس", patient:"سارة العلي", type:"زوجي 60د", price:550, status:"مدفوع" },
    { date:"30 مارس", patient:"أحمد محمد", type:"متابعة 30د", price:200, status:"مدفوع" },
  ],
  totalRevenue:5100, commission:2550, paymentStatus:"معلقة", signed:false,
};

const NOTIFICATIONS = [
  { id:"N1", type:"booking", text:"حجز جديد: منى السالم — تقييم أولي — الخميس 3 أبريل", time:"قبل ساعة", read:false },
  { id:"N2", type:"cancel", text:"إلغاء موعد: ريم الفهد — الأربعاء 2 أبريل", time:"قبل 3 ساعات", read:false },
  { id:"N3", type:"risk", text:"⚠️ تنبيه خطورة: خالد الرشيد — متابعة عاجلة", time:"أمس", read:true },
  { id:"N4", type:"referral", text:"إحالة جديدة: منى السالم — من الاستقبال", time:"أمس", read:true },
  { id:"N5", type:"note_overdue", text:"⏰ ملاحظة متأخرة: أحمد محمد — جلسة 30 مارس", time:"اليوم", read:false },
  { id:"N6", type:"homework", text:"✅ واجب مكتمل: سارة العلي — تمرين التواصل", time:"اليوم", read:false },
  { id:"N7", type:"plan_review", text:"📋 مراجعة خطة علاجية: خالد الرشيد", time:"اليوم", read:false },
  { id:"N8", type:"commission", text:"💰 تم صرف عمولة فبراير: 2,350 ريال", time:"قبل 3 أيام", read:true },
];


// ══════════════════════════════════════════════
// RESPONSIVE HOOK
// ══════════════════════════════════════════════

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < breakpoint);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [breakpoint]);
  return isMobile;
}


// ══════════════════════════════════════════════
// DESIGN TOKENS
// ══════════════════════════════════════════════

const C = {
  bg: "#f6f5f2", card: "#fff", primary: "#2d6a4f", primaryLight: "#d8f3dc",
  primaryDark: "#1b4332", accent: "#52b788", text: "#1a1a2e", sub: "#6b7280",
  border: "#e8e6e1", borderL: "#f0eeea", danger: "#e74c3c", dangerBg: "#fdedec",
  warn: "#f39c12", warnBg: "#fef5e7", ok: "#2ecc71", okBg: "#e8f8f0",
};
const F = "'IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif";
const shadow = "0 1px 3px rgba(0,0,0,.06)";

const badge = (bg, color) => ({ display:"inline-block", padding:"2px 8px", borderRadius:14, fontSize:11, fontWeight:600, background:bg, color, whiteSpace:"nowrap" });
const btn = (v="primary") => ({
  padding:"8px 16px", borderRadius:8, border:"none", cursor:"pointer", fontFamily:F, fontWeight:600, fontSize:13,
  ...(v==="primary" && { background:C.primary, color:"#fff" }),
  ...(v==="sec" && { background:C.primaryLight, color:C.primaryDark }),
  ...(v==="danger" && { background:C.dangerBg, color:C.danger }),
  ...(v==="ghost" && { background:"transparent", color:C.sub }),
});
const inp = { width:"100%", padding:"10px 12px", borderRadius:8, border:`1px solid ${C.border}`, fontFamily:F, fontSize:14, direction:"rtl", outline:"none", boxSizing:"border-box" };
const txa = { ...inp, resize:"vertical", minHeight:72, lineHeight:1.7 };
const card = { background:C.card, borderRadius:12, border:`1px solid ${C.border}`, padding:16, marginBottom:12, boxShadow:shadow };


// ══════════════════════════════════════════════
// ICONS (inline SVG)
// ══════════════════════════════════════════════

const I = {
  Home:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Cal:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Users:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  Dollar:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
  User:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Bell:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  Warn:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  Back:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  Lock:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
  Out:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Menu:({s=24}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  X:({s=20}={})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
};


// ══════════════════════════════════════════════
// RISK BADGE
// ══════════════════════════════════════════════

function RiskBadge({level}){ const r=RISK_LEVELS.find(x=>x.key===level)||RISK_LEVELS[0]; return <span style={badge(r.bg,r.color)}>{r.label}</span>; }


// ══════════════════════════════════════════════
// MINI CHART
// ══════════════════════════════════════════════

function MiniChart({data,dataKey,color,label}){
  if(!data||data.length<2) return <span style={{color:C.sub,fontSize:12}}>لا توجد بيانات كافية</span>;
  const vals=data.map(d=>d[dataKey]), max=Math.max(...vals), min=Math.min(...vals), range=max-min||1, w=160, h=44;
  const pts=vals.map((v,i)=>`${(i/(vals.length-1))*w},${h-((v-min)/range)*(h-8)-4}`).join(" ");
  return(
    <div style={{marginBottom:8}}>
      <div style={{fontSize:11,color:C.sub,marginBottom:3}}>{label}</div>
      <svg width={w} height={h} style={{overflow:"visible"}}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        {vals.map((v,i)=>{const x=(i/(vals.length-1))*w,y=h-((v-min)/range)*(h-8)-4;return<circle key={i} cx={x} cy={y} r="3" fill={color}/>;})}
      </svg>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.sub,marginTop:2}}>
        <span>{data[0].date}</span><span style={{fontWeight:700,color}}>{vals[vals.length-1]}</span><span>{data[data.length-1].date}</span>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// LOGIN
// ══════════════════════════════════════════════

function LoginPage({onLogin}){
  const [email,setEmail]=useState("turki@wellbeingsa.com");
  const [pw,setPw]=useState("");
  const [attempts,setAttempts]=useState(0);
  const [locked,setLocked]=useState(false);
  const [err,setErr]=useState("");
  const go=()=>{
    if(locked)return;
    if(!email||!pw){setErr("يرجى إدخال البريد وكلمة المرور");return;}
    if(pw==="test123"){onLogin();}
    else{const n=attempts+1;setAttempts(n);if(n>=5){setLocked(true);setErr("تم قفل الحساب لمدة 15 دقيقة");setTimeout(()=>{setLocked(false);setAttempts(0);setErr("");},15000);}else setErr(`كلمة المرور غير صحيحة (${n}/5)`);}
  };
  return(
    <div style={{direction:"rtl",fontFamily:F,background:C.bg,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{...card,width:"100%",maxWidth:380,padding:32,textAlign:"center"}}>
        <div style={{fontSize:26,fontWeight:800,color:C.primary,marginBottom:2}}>WELLBEING</div>
        <div style={{fontSize:13,color:C.sub,marginBottom:28}}>بوابة المعالج</div>
        <div style={{marginBottom:14}}><input style={inp} placeholder="البريد الإلكتروني" value={email} onChange={e=>setEmail(e.target.value)}/></div>
        <div style={{marginBottom:14}}><input style={inp} type="password" placeholder="كلمة المرور (test123)" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()}/></div>
        {err&&<div style={{color:C.danger,fontSize:13,marginBottom:10}}>{err}</div>}
        <button style={{...btn("primary"),width:"100%",padding:"12px 0",fontSize:15,opacity:locked?.5:1}} onClick={go} disabled={locked}>{locked?"الحساب مقفل":"تسجيل الدخول"}</button>
        <div style={{marginTop:14,fontSize:12,color:C.sub}}>نسيت كلمة المرور؟</div>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════

function DashboardPage({onNav,isMobile}){
  const urgent=PENDING_TASKS.filter(t=>t.urgent);
  const highRisk=TODAY_APPOINTMENTS.filter(a=>a.risk==="high");
  const next=TODAY_APPOINTMENTS.find(a=>a.status==="مؤكد"||a.status==="في الانتظار");
  const [statuses,setStatuses]=useState({});
  const upd=(id,s)=>setStatuses(p=>({...p,[id]:s}));

  return(
    <div>
      {/* Urgent */}
      {(urgent.length>0||highRisk.length>0)&&(
        <div style={{...card,background:C.dangerBg,borderColor:"#f5c6cb",padding:14}}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6,color:C.danger,fontWeight:700,fontSize:14}}>
            <I.Warn s={18}/> تنبيهات عاجلة
          </div>
          {urgent.map(t=><div key={t.id} style={{fontSize:13,marginBottom:3,paddingRight:24}}>• {t.label}: <strong>{t.patient}</strong> — <span style={{color:C.danger}}>{t.due}</span></div>)}
          {highRisk.map(a=><div key={a.id} style={{fontSize:13,marginBottom:3,paddingRight:24}}>• ⚠️ خطورة عالية: <strong>{a.patientName}</strong> — {a.time}</div>)}
        </div>
      )}

      {/* Tasks */}
      <div style={{...card,padding:14}}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
          📋 المهام المعلقة <span style={badge(C.warnBg,C.warn)}>{PENDING_TASKS.length}</span>
        </div>
        {PENDING_TASKS.map(t=>(
          <div key={t.id} onClick={()=>onNav("patients",t.patientId)} style={{
            padding:"10px 12px",borderRadius:8,marginBottom:6,cursor:"pointer",
            background:t.urgent?C.dangerBg:C.bg,border:`1px solid ${t.urgent?"#f5c6cb":C.borderL}`,
            display:"flex",justifyContent:"space-between",alignItems:"center",
          }}>
            <div>
              <div style={{fontSize:13,fontWeight:600}}>{t.type==="note"?"📝":t.type==="homework"?"✅":t.type==="plan_review"?"📋":"💊"} {t.label}</div>
              <div style={{fontSize:11,color:C.sub}}>{t.patient}</div>
            </div>
            <span style={{fontSize:11,color:t.urgent?C.danger:C.sub}}>{t.due}</span>
          </div>
        ))}
      </div>

      {/* Next */}
      {next&&(
        <div style={{...card,background:C.primaryLight,borderColor:C.accent,padding:16}}>
          <div style={{fontSize:12,color:C.primaryDark,fontWeight:600,marginBottom:6}}>الموعد القادم</div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8}}>
            <div style={{flex:1,minWidth:180}}>
              <div style={{fontSize:18,fontWeight:800,color:C.primaryDark}}>{next.patientName}</div>
              <div style={{fontSize:12,color:C.primary,marginTop:2}}>{next.time} — {next.type} — {next.duration}د</div>
              <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap",alignItems:"center"}}>
                <span style={{fontSize:12}}>{next.mode==="أونلاين"?"🖥 أونلاين":`📍 ${next.room}`}</span>
                <RiskBadge level={next.risk}/>
              </div>
            </div>
            <div style={{fontSize:28,fontWeight:800,color:C.primary}}>{next.time}</div>
          </div>
          <button style={{...btn("primary"),marginTop:10,fontSize:12}} onClick={()=>onNav("patients",next.patientId)}>فتح ملف المراجع</button>
        </div>
      )}

      {/* Today */}
      <div style={card}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:10}}>مواعيد اليوم</div>
        {TODAY_APPOINTMENTS.map(a=>{
          const cs=statuses[a.id]||a.status;
          return(
            <div key={a.id} style={{
              padding:"10px 12px",borderRadius:8,marginBottom:6,
              background:a.risk==="high"?C.dangerBg:C.bg,
              border:`1px solid ${a.risk==="high"?"#f5c6cb":C.borderL}`,
            }}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:6}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flex:1,minWidth:0}}>
                  <span style={{fontWeight:700,color:C.primary,fontSize:16,flexShrink:0}}>{a.time}</span>
                  <div style={{minWidth:0}}>
                    <div style={{fontWeight:600,fontSize:13,display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}>
                      <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.patientName}</span>
                      <RiskBadge level={a.risk}/>
                      {a.hasPendingNote&&<span style={badge(C.warnBg,C.warn)}>ملاحظة</span>}
                    </div>
                    <div style={{fontSize:11,color:C.sub}}>{a.type} • {a.duration}د • {a.mode==="أونلاين"?"🖥":"📍"}{a.mode==="أونلاين"?" أونلاين":` ${a.room}`}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:4,flexShrink:0}}>
                  {cs==="مؤكد"||cs==="في الانتظار"?(
                    <>
                      <button style={{...btn("primary"),padding:"6px 10px",fontSize:11}} onClick={()=>upd(a.id,"مكتملة")}>مكتملة</button>
                      <button style={{...btn("danger"),padding:"6px 10px",fontSize:11}} onClick={()=>upd(a.id,"لم يحضر")}>لم يحضر</button>
                    </>
                  ):cs==="مكتملة"?(
                    <div style={{display:"flex",gap:4,alignItems:"center"}}>
                      <span style={badge(C.okBg,C.ok)}>مكتملة</span>
                      <button style={{...btn("primary"),padding:"6px 10px",fontSize:11}} onClick={()=>onNav("patients_note",a.patientId)}>📝 اكتب الملاحظة</button>
                    </div>
                  ):<span style={badge(C.dangerBg,C.danger)}>{cs}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:12}}>
        <div style={card}>
          <div style={{fontSize:12,color:C.sub,marginBottom:6}}>إحصائيات الأسبوع</div>
          <div style={{display:"flex",justifyContent:"space-around",textAlign:"center"}}>
            <div><div style={{fontSize:22,fontWeight:800,color:C.primary}}>8</div><div style={{fontSize:10,color:C.sub}}>مكتملة</div></div>
            <div><div style={{fontSize:22,fontWeight:800,color:C.danger}}>1</div><div style={{fontSize:10,color:C.sub}}>ملغاة</div></div>
            <div><div style={{fontSize:22,fontWeight:800,color:C.warn}}>4</div><div style={{fontSize:10,color:C.sub}}>متبقية</div></div>
          </div>
        </div>
        <div style={card}>
          <div style={{fontSize:12,color:C.sub,marginBottom:6}}>إحصائيات الشهر</div>
          <div style={{display:"flex",justifyContent:"space-around",textAlign:"center"}}>
            <div><div style={{fontSize:22,fontWeight:800,color:C.primary}}>13</div><div style={{fontSize:10,color:C.sub}}>جلسة</div></div>
            <div><div style={{fontSize:22,fontWeight:800,color:C.accent}}>2,550</div><div style={{fontSize:10,color:C.sub}}>ريال</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// SCHEDULE
// ══════════════════════════════════════════════

function SchedulePage(){
  return(
    <div>
      <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>الجدول الأسبوعي</div>
      {WEEK_SCHEDULE.map(day=>(
        <div key={day.day} style={{...card,padding:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:day.appointments.length?10:0}}>
            <div style={{fontWeight:700,fontSize:14}}>{day.day} <span style={{color:C.sub,fontWeight:400,fontSize:13}}>{day.date}</span></div>
            <span style={{fontSize:11,color:C.sub}}>{day.appointments.length}</span>
          </div>
          {day.appointments.length===0?
            <div style={{fontSize:12,color:C.sub,padding:"4px 0"}}>لا مواعيد</div>
          :day.appointments.map((a,i)=>(
            <div key={i} style={{padding:"8px 10px",borderRadius:8,marginBottom:4,background:a.risk==="high"?C.dangerBg:C.bg,border:`1px solid ${a.risk==="high"?"#f5c6cb":C.borderL}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:4}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontWeight:700,color:C.primary,fontSize:14}}>{a.time}</span>
                <span style={{fontWeight:600,fontSize:13}}>{a.patient}</span>
                <span style={{fontSize:11,color:C.sub}}>— {a.type}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <RiskBadge level={a.risk}/>
                {a.mode==="أونلاين"&&<span style={{fontSize:11}}>🖥</span>}
                <span style={badge(a.status==="مكتمل"?C.okBg:a.status==="مؤكد"?C.primaryLight:C.warnBg,a.status==="مكتمل"?C.ok:a.status==="مؤكد"?C.primary:C.warn)}>{a.status}</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}


// ══════════════════════════════════════════════
// PATIENTS
// ══════════════════════════════════════════════

function PatientsPage({selectedId,onSelect,isMobile,autoOpenNote,onNoteClosed}){
  const [tab,setTab]=useState("info");
  const [noteForm,setNoteForm]=useState(false);
  const [noteType,setNoteType]=useState("SOAP");
  const [editInfo,setEditInfo]=useState(false);
  const p=PATIENTS.find(x=>x.id===selectedId);

  // Auto-open notes tab with form when coming from "اكتب الملاحظة" button
  useEffect(()=>{
    if(autoOpenNote && p){
      setTab("notes");
      setNoteForm(true);
      if(onNoteClosed) onNoteClosed();
    }
  },[autoOpenNote,p]);

  if(!p) return(
    <div>
      <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>المراجعون</div>
      {PATIENTS.map(pt=>(
        <button key={pt.id} onClick={()=>onSelect(pt.id)} style={{
          ...card,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",
          width:"100%",textAlign:"right",fontFamily:F,WebkitTapHighlightColor:"rgba(45,106,79,.1)",
        }}>
          <div style={{minWidth:0,flex:1}}>
            <div style={{fontWeight:700,fontSize:14,display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
              {pt.name} <RiskBadge level={pt.risk}/> <span style={badge(pt.status==="نشط"?C.okBg:C.warnBg,pt.status==="نشط"?C.ok:C.warn)}>{pt.status}</span>
            </div>
            <div style={{fontSize:11,color:C.sub,marginTop:2}}>{pt.age} سنة • {pt.gender} • {pt.totalSessions} جلسة</div>
            <div style={{fontSize:11,color:C.sub}}>{pt.diagnosis||"بدون تشخيص"}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
            <span style={{fontSize:11,color:C.primary,fontWeight:600}}>فتح الملف</span>
            <I.Back s={16}/>
          </div>
        </button>
      ))}
    </div>
  );

  const tabs=[{k:"info",l:"البيانات"},{k:"clinical",l:"التقييم"},{k:"plan",l:"الخطة"},{k:"notes",l:"الملاحظات"},{k:"meds",l:"الأدوية"},{k:"scores",l:"المقاييس"}];

  return(
    <div>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
        <button style={{...btn("ghost"),padding:4}} onClick={()=>{onSelect(null);setTab("info");setNoteForm(false);}}><I.Back/></button>
        <div style={{minWidth:0,flex:1}}>
          <div style={{fontSize:17,fontWeight:800,display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>{p.name} <RiskBadge level={p.risk}/></div>
          <div style={{fontSize:11,color:C.sub}}>{p.id} • {p.age} سنة • {p.diagnosis}</div>
        </div>
      </div>

      {/* Tabs — scrollable on mobile */}
      <div style={{display:"flex",gap:2,marginBottom:14,overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:2,borderBottom:`2px solid ${C.border}`}}>
        {tabs.map(t=>(
          <button key={t.k} onClick={()=>{setTab(t.k);setNoteForm(false);}} style={{
            padding:"7px 12px",borderRadius:"8px 8px 0 0",border:"none",cursor:"pointer",fontFamily:F,
            fontWeight:tab===t.k?700:400,fontSize:12,whiteSpace:"nowrap",flexShrink:0,
            background:tab===t.k?C.primary:"transparent",color:tab===t.k?"#fff":C.sub,
          }}>{t.l}</button>
        ))}
      </div>

      {/* Info */}
      {tab==="info"&&(
        <div>
          <div style={card}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div style={{fontWeight:700,fontSize:14}}>البيانات الأساسية</div>
              <button style={{...btn(editInfo?"danger":"sec"),fontSize:11,padding:"5px 12px"}} onClick={()=>setEditInfo(!editInfo)}>
                {editInfo?"إلغاء":"✏️ تعديل"}
              </button>
            </div>
            {!editInfo?(
              <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:10,fontSize:13}}>
                {[
                  ["الاسم",p.name],["العمر",p.age+" سنة"],["الجنس",p.gender],["الجنسية",p.nationality],
                  ["اللغة",p.language],["الحالة",p.maritalStatus],["الأبناء",p.children],["الجوال",p.phone],
                  ["أول زيارة",p.firstVisit],["الجلسات",p.totalSessions],["مصدر الإحالة",p.referralSource],["علاج سابق",p.previousTherapy?"نعم":"لا"],
                ].map(([l,v],i)=><div key={i} style={{padding:8,background:C.bg,borderRadius:6}}><span style={{color:C.sub}}>{l}:</span> {v}</div>)}
              </div>
            ):(
              <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:10,fontSize:13}}>
                {[
                  ["الجنسية",p.nationality,"text"],["اللغة",p.language,"select"],
                  ["الحالة الاجتماعية",p.maritalStatus,"select"],["عدد الأبناء",p.children,"number"],
                  ["مصدر الإحالة",p.referralSource,"text"],["علاج سابق",p.previousTherapy?"نعم":"لا","select"],
                ].map(([l,v,type],i)=>(
                  <div key={i}>
                    <label style={{fontSize:11,fontWeight:600,display:"block",marginBottom:3,color:C.sub}}>{l}</label>
                    {type==="select"?(
                      <select style={inp} defaultValue={v}>
                        {l==="اللغة"?["عربي","إنجليزي"].map(o=><option key={o}>{o}</option>)
                        :l==="الحالة الاجتماعية"?["أعزب","متزوج","مطلق","أرمل","منفصل"].map(o=><option key={o}>{o}</option>)
                        :["نعم","لا"].map(o=><option key={o}>{o}</option>)}
                      </select>
                    ):<input style={inp} type={type} defaultValue={v}/>}
                  </div>
                ))}
                <div style={{gridColumn:isMobile?"1":"1 / -1",marginTop:4}}>
                  <button style={{...btn("primary"),fontSize:12}} onClick={()=>setEditInfo(false)}>حفظ التعديلات</button>
                </div>
                <div style={{gridColumn:isMobile?"1":"1 / -1",padding:8,background:C.warnBg,borderRadius:6,fontSize:11,color:C.warn}}>
                  ⚠️ الاسم والجوال والبريد يُعدَّل من الاستقبال فقط
                </div>
              </div>
            )}
          </div>
          <div style={{...card,marginTop:0}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{fontWeight:700,fontSize:13}}>📞 جهة اتصال الطوارئ</div>
              <button style={{...btn("sec"),fontSize:10,padding:"4px 8px"}} onClick={()=>setEditInfo(!editInfo)}>✏️</button>
            </div>
            <div style={{padding:10,background:p.risk==="high"?C.dangerBg:C.bg,borderRadius:8,border:`1px solid ${p.risk==="high"?"#f5c6cb":C.borderL}`,fontSize:13}}>
              {p.emergencyContact.name} — {p.emergencyContact.phone} — {p.emergencyContact.relation}
            </div>
          </div>
          {/* Risk Level Update */}
          <div style={{...card,marginTop:0}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:8}}>مستوى الخطورة الحالي</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {RISK_LEVELS.map(r=>(
                <button key={r.key} style={{
                  ...badge(p.risk===r.key?r.color:r.bg,p.risk===r.key?"#fff":r.color),
                  padding:"6px 14px",fontSize:12,cursor:"pointer",border:`2px solid ${p.risk===r.key?r.color:"transparent"}`,borderRadius:8,fontFamily:F,
                }}>{r.label} {p.risk===r.key&&"✓"}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Clinical */}
      {tab==="clinical"&&(
        <div>
          <div style={{...card,marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{fontWeight:700,fontSize:14}}>فحص الحالة العقلية (MSE)</div>
              <button style={{...btn("sec"),fontSize:11,padding:"5px 12px"}}>{p.mse?"✏️ تعديل":"+ إضافة MSE"}</button>
            </div>
            {p.mse?(
              <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:8,fontSize:13}}>
                {Object.entries(p.mse).map(([k,v])=>{
                  const lb={appearance:"المظهر",behavior:"السلوك",speech:"الكلام",mood:"المزاج",affect:"الوجدان",thought:"التفكير",perception:"الإدراك",cognition:"الإدراك المعرفي",insight:"الاستبصار",judgment:"الحكم"};
                  return <div key={k} style={{padding:6,background:C.bg,borderRadius:6}}><span style={{color:C.sub}}>{lb[k]}:</span> {v}</div>;
                })}
              </div>
            ):<div style={{fontSize:13,color:C.sub}}>لم يُجرَ بعد</div>}
          </div>
          <div style={card}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{fontWeight:700,fontSize:14}}>صياغة الحالة</div>
              <button style={{...btn("sec"),fontSize:11,padding:"5px 12px"}}>{p.caseFormulation?"✏️ تعديل":"+ إضافة"}</button>
            </div>
            {p.caseFormulation?<div style={{fontSize:13,lineHeight:1.8,background:C.bg,padding:12,borderRadius:8}}>{p.caseFormulation}</div>:<div style={{fontSize:13,color:C.sub}}>لم تُكتب بعد</div>}
          </div>
          <div style={{...card,marginTop:12}}>
            <div style={{fontWeight:700,fontSize:14,marginBottom:6}}>التشخيص (ICD-10)</div>
            <div style={{fontSize:14,fontWeight:600,color:C.primary}}>{p.diagnosis||"لم يُحدد"}</div>
          </div>
        </div>
      )}

      {/* Plan */}
      {tab==="plan"&&(
        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6,flexWrap:"wrap",gap:6}}>
            <div style={{fontWeight:700,fontSize:14}}>الخطة العلاجية</div>
            <button style={{...btn("sec"),fontSize:11,padding:"5px 12px"}}>{p.treatmentPlan?"✏️ تعديل الخطة":"+ إنشاء خطة"}</button>
          </div>
          {p.treatmentPlan?(
            <>
              <div style={{fontSize:12,color:C.sub,marginBottom:12}}>المنهج: {p.treatmentPlan.approach} • متوقع: {p.treatmentPlan.expectedSessions} جلسة • المراجعة: {p.treatmentPlan.nextReview}</div>
              {p.treatmentPlan.goals.map(g=>(
                <div key={g.id} style={{padding:12,background:C.bg,borderRadius:8,marginBottom:8}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6,flexWrap:"wrap",gap:4}}>
                    <span style={{fontWeight:600,fontSize:13}}>{g.text}</span>
                    <span style={badge(g.status==="مكتمل"?C.okBg:C.warnBg,g.status==="مكتمل"?C.ok:C.warn)}>{g.status}</span>
                  </div>
                  <div style={{height:5,background:C.borderL,borderRadius:3,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${g.progress}%`,background:g.progress===100?C.ok:C.primary,borderRadius:3}}/>
                  </div>
                  <div style={{fontSize:10,color:C.sub,marginTop:3,textAlign:"left"}}>{g.progress}%</div>
                </div>
              ))}
            </>
          ):<div style={{fontSize:13,color:C.sub}}>لم تُنشأ بعد</div>}
        </div>
      )}

      {/* Notes */}
      {tab==="notes"&&(
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12,flexWrap:"wrap",gap:6}}>
            <div style={{fontWeight:700,fontSize:14}}>ملاحظات الجلسات</div>
            <button style={{...btn("primary"),fontSize:12,padding:"6px 12px"}} onClick={()=>setNoteForm(!noteForm)}>{noteForm?"إلغاء":"+ ملاحظة جديدة"}</button>
          </div>
          {noteForm&&(
            <div style={{...card,background:C.primaryLight,borderColor:C.accent}}>
              <div style={{marginBottom:10}}>
                <label style={{fontWeight:600,fontSize:12,display:"block",marginBottom:4}}>نوع الملاحظة</label>
                <div style={{display:"flex",gap:6}}>{["SOAP","Progress Note"].map(t=><button key={t} style={{...btn(noteType===t?"primary":"sec"),fontSize:11,padding:"5px 10px"}} onClick={()=>setNoteType(t)}>{t}</button>)}</div>
              </div>
              <div style={{marginBottom:10}}>
                <label style={{fontWeight:600,fontSize:12,display:"block",marginBottom:4}}>تصنيف الجلسة</label>
                <select style={inp}>{SESSION_TYPES.map(t=><option key={t}>{t}</option>)}</select>
              </div>
              {noteType==="SOAP"?(
                <>
                  {[["S — ما أفاد به المراجع","subjective"],["O — ملاحظات المختص","objective"],["A — التقييم","assessment"],["P — الخطة","plan"]].map(([l])=>(
                    <div key={l} style={{marginBottom:8}}><label style={{fontWeight:600,fontSize:11,display:"block",marginBottom:3}}>{l}</label><textarea style={txa}/></div>
                  ))}
                </>
              ):(
                <>
                  {["ملخص الجلسة","التقدم نحو الأهداف","الخطوات القادمة"].map(l=>(
                    <div key={l} style={{marginBottom:8}}><label style={{fontWeight:600,fontSize:11,display:"block",marginBottom:3}}>{l}</label><textarea style={txa}/></div>
                  ))}
                </>
              )}
              <div style={{marginBottom:10}}>
                <label style={{fontWeight:600,fontSize:12,display:"block",marginBottom:4}}>تحديث الخطورة</label>
                <div style={{display:"flex",gap:6}}>{RISK_LEVELS.map(r=><span key={r.key} style={{...badge(r.bg,r.color),cursor:"pointer",padding:"4px 10px"}}>{r.label}</span>)}</div>
              </div>
              <div style={{display:"flex",gap:6}}><button style={{...btn("primary"),fontSize:12}}>حفظ</button><button style={{...btn("sec"),fontSize:12}}>مسودة</button></div>
            </div>
          )}
          {p.notes.length>0?p.notes.map(n=>(
            <div key={n.id} style={card}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8,flexWrap:"wrap",gap:4}}>
                <div><span style={{fontWeight:700}}>{n.date}</span><span style={{fontSize:11,color:C.sub,marginRight:6}}>— {n.type} — {n.sessionType}</span></div>
                <RiskBadge level={n.riskUpdate}/>
              </div>
              {n.type==="SOAP"&&(
                <div style={{fontSize:13,lineHeight:1.8}}>
                  <div style={{marginBottom:4}}><strong style={{color:C.primary}}>S:</strong> {n.subjective}</div>
                  <div style={{marginBottom:4}}><strong style={{color:C.primary}}>O:</strong> {n.objective}</div>
                  <div style={{marginBottom:4}}><strong style={{color:C.primary}}>A:</strong> {n.assessment}</div>
                  <div><strong style={{color:C.primary}}>P:</strong> {n.plan}</div>
                </div>
              )}
            </div>
          )):!noteForm&&<div style={{...card,textAlign:"center",color:C.sub,fontSize:13}}>لا توجد ملاحظات</div>}
        </div>
      )}

      {/* Meds */}
      {tab==="meds"&&(
        <div style={card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontWeight:700,fontSize:14}}>💊 الأدوية الحالية</div>
            <button style={{...btn("sec"),fontSize:11,padding:"5px 12px"}}>✏️ تحديث</button>
          </div>
          {p.currentMedication?.active?(
            <div style={{padding:12,background:C.warnBg,borderRadius:8,border:"1px solid #fad7a0"}}>
              <div style={{fontWeight:600,fontSize:14}}>{p.currentMedication.details}</div>
              <div style={{fontSize:11,color:C.sub,marginTop:3}}>يُراجع مع الطبيب النفسي</div>
            </div>
          ):<div style={{fontSize:13,color:C.sub}}>لا أدوية حالياً</div>}
        </div>
      )}

      {/* Scores */}
      {tab==="scores"&&(
        <div style={card}>
          <div style={{fontWeight:700,fontSize:14,marginBottom:14}}>تطور المقاييس</div>
          <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:16}}>
            <MiniChart data={p.scores} dataKey="phq9" color={C.primary} label="PHQ-9 (اكتئاب)"/>
            <MiniChart data={p.scores} dataKey="gad7" color={C.accent} label="GAD-7 (قلق)"/>
          </div>
          {p.scores.length>0&&(
            <div style={{marginTop:14,overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:200}}>
                <thead><tr style={{borderBottom:`2px solid ${C.border}`}}><th style={{padding:6,textAlign:"right"}}>التاريخ</th><th style={{padding:6,textAlign:"center"}}>PHQ-9</th><th style={{padding:6,textAlign:"center"}}>GAD-7</th></tr></thead>
                <tbody>{p.scores.map((s,i)=><tr key={i} style={{borderBottom:`1px solid ${C.borderL}`}}><td style={{padding:6}}>{s.date}</td><td style={{padding:6,textAlign:"center",fontWeight:600}}>{s.phq9}</td><td style={{padding:6,textAlign:"center",fontWeight:600}}>{s.gad7}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


// ══════════════════════════════════════════════
// EARNINGS
// ══════════════════════════════════════════════

function EarningsPage({isMobile}){
  const [signed,setSigned]=useState(false);
  const d=EARNINGS_DATA;
  return(
    <div>
      <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>المستحقات — {d.month}</div>
      <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr 1fr",gap:10,marginBottom:16}}>
        <div style={card}><div style={{fontSize:11,color:C.sub}}>الإيرادات</div><div style={{fontSize:22,fontWeight:800,color:C.primary}}>{d.totalRevenue.toLocaleString()} <span style={{fontSize:11}}>ريال</span></div></div>
        <div style={card}><div style={{fontSize:11,color:C.sub}}>العمولة ({THERAPIST.commission}%)</div><div style={{fontSize:22,fontWeight:800,color:C.accent}}>{d.commission.toLocaleString()} <span style={{fontSize:11}}>ريال</span></div></div>
        <div style={card}><div style={{fontSize:11,color:C.sub}}>الحالة</div><div style={{fontSize:16,fontWeight:700,color:d.paymentStatus==="مصروفة"?C.ok:C.warn}}>{d.paymentStatus}</div></div>
      </div>
      <div style={{...card,overflowX:"auto"}}>
        <div style={{fontWeight:700,marginBottom:10,fontSize:14}}>التفاصيل — {d.sessions.length} جلسة</div>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:400}}>
          <thead><tr style={{borderBottom:`2px solid ${C.border}`}}><th style={{padding:8,textAlign:"right"}}>التاريخ</th><th style={{padding:8,textAlign:"right"}}>المراجع</th><th style={{padding:8,textAlign:"right"}}>النوع</th><th style={{padding:8,textAlign:"center"}}>السعر</th></tr></thead>
          <tbody>{d.sessions.map((s,i)=><tr key={i} style={{borderBottom:`1px solid ${C.borderL}`}}><td style={{padding:8}}>{s.date}</td><td style={{padding:8}}>{s.patient}</td><td style={{padding:8}}>{s.type}</td><td style={{padding:8,textAlign:"center",fontWeight:600}}>{s.price}</td></tr>)}</tbody>
        </table>
      </div>
      <div style={{...card,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
        <div style={{fontSize:13}}>{signed?<span style={{color:C.ok,fontWeight:600}}>✅ تم التوقيع</span>:"يرجى التوقيع لاعتماد الكشف"}</div>
        {!signed&&<button style={{...btn("primary"),fontSize:12}} onClick={()=>setSigned(true)}>توقيع واعتماد</button>}
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// PROFILE
// ══════════════════════════════════════════════

function ProfilePage({isMobile}){
  const [phone,setPhone]=useState(THERAPIST.phone);
  const [email,setEmail]=useState(THERAPIST.email);
  const [twoFA,setTwoFA]=useState(THERAPIST.twoFA);
  return(
    <div>
      <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>الملف الشخصي</div>
      <div style={card}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:12}}>البيانات الأساسية (للعرض فقط)</div>
        <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:8,fontSize:13}}>
          {[["الاسم",THERAPIST.name],["المؤهل",THERAPIST.qualification],["التخصص",THERAPIST.specialization],["العمولة",THERAPIST.commission+"%"],["أيام العمل",THERAPIST.workDays.join(" — ")],["الغرفة",THERAPIST.preferredRoom]].map(([l,v],i)=>(
            <div key={i} style={{padding:8,background:C.bg,borderRadius:6}}><span style={{color:C.sub}}>{l}:</span> {v}</div>
          ))}
        </div>
      </div>
      <div style={{...card,marginTop:12}}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:12}}>بيانات التواصل</div>
        <div style={{display:"grid",gap:12}}>
          <div><label style={{fontWeight:600,fontSize:12,display:"block",marginBottom:4}}>الجوال</label><input style={inp} value={phone} onChange={e=>setPhone(e.target.value)}/></div>
          <div><label style={{fontWeight:600,fontSize:12,display:"block",marginBottom:4}}>البريد</label><input style={inp} value={email} onChange={e=>setEmail(e.target.value)}/></div>
          <div><label style={{fontWeight:600,fontSize:12,display:"block",marginBottom:4}}>التحقق بخطوتين</label><button style={btn(twoFA?"danger":"primary")} onClick={()=>setTwoFA(!twoFA)}>{twoFA?"تعطيل 2FA":"تفعيل 2FA"}</button></div>
          <button style={btn("primary")}>حفظ التغييرات</button>
        </div>
      </div>
      <div style={{...card,marginTop:12}}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:12}}>تغيير كلمة المرور</div>
        <div style={{display:"grid",gap:10}}>
          <input style={inp} type="password" placeholder="كلمة المرور الحالية"/>
          <input style={inp} type="password" placeholder="الجديدة"/>
          <input style={inp} type="password" placeholder="تأكيد الجديدة"/>
          <button style={btn("primary")}>تحديث</button>
        </div>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// NOTIFICATIONS PANEL (full-screen on mobile)
// ══════════════════════════════════════════════

function NotifPanel({onClose,isMobile}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:300,display:"flex",justifyContent:isMobile?"center":"flex-start"}}>
      <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.3)"}} onClick={onClose}/>
      <div style={{
        position:"relative",background:C.card,width:isMobile?"100%":380,height:"100%",
        overflowY:"auto",padding:20,direction:"rtl",fontFamily:F,
        ...(isMobile?{}:{boxShadow:"-4px 0 20px rgba(0,0,0,.1)"}),
      }}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div style={{fontSize:17,fontWeight:700}}>الإشعارات</div>
          <button style={{...btn("ghost"),padding:4}} onClick={onClose}><I.X/></button>
        </div>
        {NOTIFICATIONS.map(n=>(
          <div key={n.id} style={{padding:12,borderRadius:8,marginBottom:6,background:n.read?C.bg:C.primaryLight,border:`1px solid ${n.read?C.borderL:C.accent}`}}>
            <div style={{fontSize:13,fontWeight:n.read?400:600,lineHeight:1.6}}>{n.text}</div>
            <div style={{fontSize:10,color:C.sub,marginTop:3}}>{n.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// MORE MENU (mobile — replaces sidebar extras)
// ══════════════════════════════════════════════

function MoreMenu({onNav,onNotif,onLogout,onClose,isMobile}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:300}}>
      <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.3)"}} onClick={onClose}/>
      <div style={{
        position:"absolute",bottom:isMobile?64:0,right:0,left:isMobile?0:undefined,
        width:isMobile?"100%":280,background:C.card,borderRadius:isMobile?"16px 16px 0 0":0,
        padding:20,direction:"rtl",fontFamily:F,boxShadow:"0 -4px 20px rgba(0,0,0,.1)",
      }}>
        <div style={{fontSize:15,fontWeight:700,marginBottom:4}}>{THERAPIST.name}</div>
        <div style={{fontSize:12,color:C.sub,marginBottom:16}}>{THERAPIST.qualification} — {THERAPIST.specialization}</div>
        {[
          {label:"الإشعارات",icon:"🔔",count:NOTIFICATIONS.filter(n=>!n.read).length,action:()=>{onClose();onNotif();}},
          {label:"الملف الشخصي",icon:"👤",action:()=>{onClose();onNav("profile");}},
          {label:"المستحقات",icon:"💰",action:()=>{onClose();onNav("earnings");}},
        ].map((item,i)=>(
          <button key={i} onClick={item.action} style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",padding:"12px 8px",border:"none",background:"transparent",cursor:"pointer",fontFamily:F,fontSize:14,borderBottom:`1px solid ${C.borderL}`,textAlign:"right"}}>
            <span>{item.icon} {item.label}</span>
            {item.count>0&&<span style={badge(C.warn,"#fff")}>{item.count}</span>}
          </button>
        ))}
        <button onClick={()=>{onClose();onLogout();}} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"12px 8px",border:"none",background:"transparent",cursor:"pointer",fontFamily:F,fontSize:14,color:C.danger,marginTop:4}}>
          <I.Out s={18}/> تسجيل الخروج
        </button>
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════
// MAIN PORTAL
// ══════════════════════════════════════════════

export default function WellbeingTherapistPortal(){
  const [loggedIn,setLoggedIn]=useState(false);
  const [page,setPage]=useState("dashboard");
  const [notif,setNotif]=useState(false);
  const [patient,setPatient]=useState(null);
  const [lastAct,setLastAct]=useState(Date.now());
  const [expired,setExpired]=useState(false);
  const [moreMenu,setMoreMenu]=useState(false);
  const isMobile=useIsMobile();

  useEffect(()=>{
    if(!loggedIn)return;
    const iv=setInterval(()=>{if(Date.now()-lastAct>2*60*60*1000){setExpired(true);setLoggedIn(false);}},60000);
    return()=>clearInterval(iv);
  },[loggedIn,lastAct]);

  useEffect(()=>{
    const h=()=>setLastAct(Date.now());
    window.addEventListener("click",h);window.addEventListener("keydown",h);
    return()=>{window.removeEventListener("click",h);window.removeEventListener("keydown",h);};
  },[]);

  const [openNoteForm,setOpenNoteForm]=useState(false);
  const nav=useCallback((p,pid=null)=>{
    if(p==="patients_note"){
      setPage("patients");
      setPatient(pid);
      setOpenNoteForm(true);
    } else {
      setPage(p);
      if(pid)setPatient(pid);
      setOpenNoteForm(false);
    }
    setMoreMenu(false);
  },[]);
  const unread=NOTIFICATIONS.filter(n=>!n.read).length;
  const urgentCount=PENDING_TASKS.filter(t=>t.urgent).length;

  if(!loggedIn) return <LoginPage onLogin={()=>{setLoggedIn(true);setExpired(false);setLastAct(Date.now());}}/>;

  const navItems=[
    {key:"dashboard",label:"الرئيسية",icon:<I.Home s={22}/>,badge:urgentCount},
    {key:"schedule",label:"الجدول",icon:<I.Cal s={22}/>},
    {key:"patients",label:"المراجعون",icon:<I.Users s={22}/>},
  ];

  // Desktop sidebar nav items (includes all)
  const sideNavItems=[
    ...navItems,
    {key:"earnings",label:"المستحقات",icon:<I.Dollar s={20}/>},
    {key:"profile",label:"الملف الشخصي",icon:<I.User s={20}/>},
  ];

  return(
    <div style={{direction:"rtl",fontFamily:F,background:C.bg,minHeight:"100vh",color:C.text,fontSize:14,lineHeight:1.7}}>

      {/* ═══ DESKTOP SIDEBAR ═══ */}
      {!isMobile&&(
        <div style={{background:C.primaryDark,color:"#fff",width:220,padding:"20px 0",display:"flex",flexDirection:"column",position:"fixed",top:0,right:0,bottom:0,zIndex:100}}>
          <div style={{padding:"0 20px 20px",borderBottom:"1px solid rgba(255,255,255,.1)"}}>
            <div style={{fontSize:18,fontWeight:800,letterSpacing:1}}>WELLBEING</div>
            <div style={{fontSize:11,opacity:.7,marginTop:2}}>بوابة المعالج</div>
          </div>
          <div style={{padding:"12px 20px",borderBottom:"1px solid rgba(255,255,255,.1)",marginBottom:6}}>
            <div style={{fontSize:13,fontWeight:600}}>{THERAPIST.name}</div>
            <div style={{fontSize:11,opacity:.6}}>{THERAPIST.qualification}</div>
          </div>
          <nav style={{flex:1,padding:"6px 10px"}}>
            {sideNavItems.map(it=>(
              <button key={it.key} onClick={()=>{setPage(it.key);setPatient(null);}} style={{
                display:"flex",alignItems:"center",gap:8,width:"100%",padding:"9px 10px",borderRadius:8,
                border:"none",cursor:"pointer",fontFamily:F,fontSize:13,marginBottom:2,textAlign:"right",
                background:page===it.key?"rgba(255,255,255,.15)":"transparent",
                color:page===it.key?"#fff":"rgba(255,255,255,.65)",fontWeight:page===it.key?600:400,
              }}>
                {it.icon}{it.label}
                {it.badge>0&&<span style={{marginRight:"auto",background:C.danger,color:"#fff",borderRadius:10,padding:"1px 6px",fontSize:10}}>{it.badge}</span>}
              </button>
            ))}
          </nav>
          <div style={{padding:"8px 10px"}}>
            <button onClick={()=>setNotif(true)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"9px 10px",borderRadius:8,border:"none",cursor:"pointer",fontFamily:F,fontSize:13,background:"transparent",color:"rgba(255,255,255,.65)",textAlign:"right"}}>
              <I.Bell/> الإشعارات {unread>0&&<span style={{marginRight:"auto",background:C.warn,color:"#fff",borderRadius:10,padding:"1px 6px",fontSize:10}}>{unread}</span>}
            </button>
            <button onClick={()=>setLoggedIn(false)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"9px 10px",borderRadius:8,border:"none",cursor:"pointer",fontFamily:F,fontSize:13,background:"transparent",color:"rgba(255,255,255,.4)",textAlign:"right"}}>
              <I.Out/> خروج
            </button>
          </div>
        </div>
      )}

      {/* ═══ MOBILE TOP BAR ═══ */}
      {isMobile&&(
        <div style={{position:"fixed",top:0,right:0,left:0,zIndex:100,background:C.primaryDark,color:"#fff",padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div><div style={{fontSize:16,fontWeight:800,letterSpacing:1}}>WELLBEING</div></div>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <button onClick={()=>setNotif(true)} style={{background:"none",border:"none",color:"#fff",cursor:"pointer",position:"relative",padding:0}}>
              <I.Bell/>
              {unread>0&&<span style={{position:"absolute",top:-4,right:-4,background:C.warn,color:"#fff",borderRadius:10,padding:"0 4px",fontSize:9,fontWeight:700}}>{unread}</span>}
            </button>
          </div>
        </div>
      )}

      {/* ═══ MOBILE BOTTOM NAV ═══ */}
      {isMobile&&(
        <div style={{
          position:"fixed",bottom:0,right:0,left:0,zIndex:100,background:C.card,
          borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-around",
          padding:"6px 0 env(safe-area-inset-bottom, 8px)",
        }}>
          {[...navItems,{key:"more",label:"المزيد",icon:<I.Menu s={22}/>}].map(it=>{
            const active=it.key==="more"?moreMenu:(page===it.key&&!moreMenu);
            return(
              <button key={it.key} onClick={()=>{
                if(it.key==="more"){setMoreMenu(!moreMenu);}
                else{setPage(it.key);setPatient(null);setMoreMenu(false);}
              }} style={{
                display:"flex",flexDirection:"column",alignItems:"center",gap:2,
                background:"none",border:"none",cursor:"pointer",fontFamily:F,
                fontSize:10,color:active?C.primary:C.sub,fontWeight:active?700:400,
                padding:"4px 8px",position:"relative",minWidth:56,
              }}>
                {it.icon}
                <span>{it.label}</span>
                {it.badge>0&&<span style={{position:"absolute",top:0,right:8,background:C.danger,color:"#fff",borderRadius:10,padding:"0 4px",fontSize:9,fontWeight:700}}>{it.badge}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* ═══ MAIN CONTENT ═══ */}
      <div style={{
        ...(isMobile?{padding:"64px 14px 80px"}:{marginRight:220,padding:"24px 28px",maxWidth:1000}),
      }}>
        {page==="dashboard"&&<DashboardPage onNav={nav} isMobile={isMobile}/>}
        {page==="schedule"&&<SchedulePage/>}
        {page==="patients"&&<PatientsPage selectedId={patient} onSelect={setPatient} isMobile={isMobile} autoOpenNote={openNoteForm} onNoteClosed={()=>setOpenNoteForm(false)}/>}
        {page==="earnings"&&<EarningsPage isMobile={isMobile}/>}
        {page==="profile"&&<ProfilePage isMobile={isMobile}/>}
      </div>

      {/* ═══ OVERLAYS ═══ */}
      {notif&&<NotifPanel onClose={()=>setNotif(false)} isMobile={isMobile}/>}
      {moreMenu&&isMobile&&<MoreMenu onNav={nav} onNotif={()=>setNotif(true)} onLogout={()=>setLoggedIn(false)} onClose={()=>setMoreMenu(false)} isMobile={isMobile}/>}

      {/* Session Timeout */}
      {expired&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400,padding:20}}>
          <div style={{...card,padding:28,textAlign:"center",maxWidth:360}}>
            <I.Lock/><div style={{fontSize:15,fontWeight:700,marginTop:10}}>انتهت الجلسة</div>
            <div style={{fontSize:13,color:C.sub,margin:"6px 0 14px"}}>لم يُكتشف نشاط خلال ساعتين</div>
          </div>
        </div>
      )}
    </div>
  );
}
