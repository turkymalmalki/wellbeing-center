import { useState } from "react";

// ============================================================
// مركز الرفاه — اختبر نفسك
// Self-Assessment Scales | Arabic RTL
// GAD-7, PHQ-9, ADHD, Attachment, Relationships
// ============================================================

const font = `'Noto Kufi Arabic', 'Tajawal', sans-serif`;

const t = {
  bg: "#fafcf9",
  bgAlt: "#f1f5ee",
  dark: "#1a2e1f",
  card: "#ffffff",
  accent: "#2d7a4f",
  accentPale: "#e8f5ec",
  green: "#22c55e",
  greenPale: "#dcfce7",
  orange: "#f59e0b",
  orangePale: "#fef3c7",
  red: "#ef4444",
  redPale: "#fee2e2",
  blue: "#3b82f6",
  bluePale: "#dbeafe",
  purple: "#8b5cf6",
  purplePale: "#ede9fe",
  text: "#1a2e1f",
  textMid: "#4a6350",
  textDim: "#7a9580",
  border: "#dce8de",
  borderLight: "#eaf0eb",
  white: "#ffffff",
  hero1: "#1a3a28",
  hero2: "#0d1f14",
};

// --- SCALES DATA ---
const SCALES = [
  {
    id: "gad7",
    title: "اختبار القلق",
    titleEn: "GAD-7",
    icon: "😰",
    color: t.orange,
    colorPale: t.orangePale,
    desc: "مقياس القلق العام المعتمد عالمياً — 7 أسئلة لتقييم مستوى القلق خلال الأسبوعين الماضيين.",
    duration: "2 دقائق",
    questions: [
      "الشعور بالتوتر أو القلق أو التأهب",
      "عدم القدرة على إيقاف القلق أو التحكم فيه",
      "القلق الزائد حول أمور مختلفة",
      "صعوبة في الاسترخاء",
      "الشعور بالقلق لدرجة صعوبة الجلوس بهدوء",
      "الانزعاج أو التهيج بسهولة",
      "الشعور بالخوف كأن شيئاً سيئاً سيحدث",
    ],
    options: [
      { label: "لم يحدث أبداً", value: 0 },
      { label: "عدة أيام", value: 1 },
      { label: "أكثر من نصف الأيام", value: 2 },
      { label: "تقريباً كل يوم", value: 3 },
    ],
    scoring: [
      { min: 0, max: 4, level: "minimal", label: "قلق بسيط", color: t.green, desc: "مستوى طبيعي من القلق — لا يستدعي تدخلاً متخصصاً حالياً.", action: "استمر في الاهتمام بنفسك. إذا شعرت بتغيّر، أعد الاختبار بعد أسبوعين." },
      { min: 5, max: 9, level: "mild", label: "قلق خفيف", color: t.orange, desc: "مستوى خفيف من القلق قد يؤثر على بعض جوانب حياتك.", action: "ننصح بالتحدث مع مختص لفهم أسباب القلق وتعلم أدوات إدارته." },
      { min: 10, max: 14, level: "moderate", label: "قلق متوسط", color: "#e67e22", desc: "مستوى متوسط يحتاج اهتماماً — القلق يؤثر على حياتك اليومية.", action: "ننصح بحجز جلسة مع مختص في أقرب وقت. العلاج المعرفي السلوكي (CBT) فعّال جداً." },
      { min: 15, max: 21, level: "severe", label: "قلق شديد", color: t.red, desc: "مستوى مرتفع من القلق يحتاج تدخلاً متخصصاً.", action: "ننصح بشدة بحجز جلسة الآن. قد تحتاج أيضاً لتقييم من طبيب نفسي." },
    ],
    recommendedStaff: "نور الخضير — متخصصة في القلق ونوبات الهلع",
  },
  {
    id: "phq9",
    title: "اختبار الاكتئاب",
    titleEn: "PHQ-9",
    icon: "🌧️",
    color: t.blue,
    colorPale: t.bluePale,
    desc: "مقياس الاكتئاب المعتمد عالمياً — 9 أسئلة لتقييم أعراض الاكتئاب خلال الأسبوعين الماضيين.",
    duration: "3 دقائق",
    questions: [
      "قلة الاهتمام أو المتعة في ممارسة الأنشطة",
      "الشعور بالإحباط أو الاكتئاب أو اليأس",
      "صعوبة في النوم أو النوم كثيراً",
      "الشعور بالتعب أو قلة الطاقة",
      "ضعف الشهية أو الإفراط في الأكل",
      "الشعور بالسوء تجاه نفسك أو أنك فاشل",
      "صعوبة في التركيز على الأشياء",
      "التحرك أو التحدث ببطء ملحوظ — أو العكس، الشعور بالتوتر والتململ",
      "أفكار بأنك ستكون أفضل حالاً لو لم تكن موجوداً",
    ],
    options: [
      { label: "لم يحدث أبداً", value: 0 },
      { label: "عدة أيام", value: 1 },
      { label: "أكثر من نصف الأيام", value: 2 },
      { label: "تقريباً كل يوم", value: 3 },
    ],
    scoring: [
      { min: 0, max: 4, level: "minimal", label: "لا اكتئاب", color: t.green, desc: "لا توجد مؤشرات على اكتئاب.", action: "حافظ على نمط حياتك الصحي." },
      { min: 5, max: 9, level: "mild", label: "اكتئاب خفيف", color: t.orange, desc: "أعراض خفيفة قد تحتاج مراقبة.", action: "ننصح بمراقبة الأعراض. إذا استمرت أكثر من أسبوعين، تحدث مع مختص." },
      { min: 10, max: 14, level: "moderate", label: "اكتئاب متوسط", color: "#e67e22", desc: "مستوى يحتاج تدخلاً علاجياً.", action: "ننصح بحجز جلسة. العلاج النفسي فعّال جداً في هذه المرحلة." },
      { min: 15, max: 19, level: "moderately_severe", label: "اكتئاب متوسط-شديد", color: "#d35400", desc: "مستوى مرتفع يحتاج علاجاً مكثفاً.", action: "ننصح بحجز جلسة عاجلة + تقييم من طبيب نفسي لاحتمال الحاجة لدواء." },
      { min: 20, max: 27, level: "severe", label: "اكتئاب شديد", color: t.red, desc: "مستوى حرج يحتاج تدخلاً فورياً.", action: "يرجى حجز جلسة الآن أو التواصل مع خط مساندة 920033360." },
    ],
    recommendedStaff: "حنان الفايز أو إيمان الرواف أو غادة الخضير — دكتوراه في علم النفس الإكلينيكي",
  },
  {
    id: "adhd",
    title: "اختبار فرط الحركة وتشتت الانتباه",
    titleEn: "ADHD Screening",
    icon: "⚡",
    color: t.purple,
    colorPale: t.purplePale,
    desc: "فحص أولي لأعراض فرط الحركة وتشتت الانتباه عند البالغين — 6 أسئلة.",
    duration: "2 دقائق",
    questions: [
      "صعوبة في إنهاء المهام بعد ما تخلص الأجزاء الصعبة",
      "صعوبة في ترتيب الأمور عندما تحتاج تنظيم",
      "نسيان المواعيد والالتزامات بشكل متكرر",
      "تأجيل المهام التي تحتاج تفكير عميق",
      "التململ أو تحريك اليدين أو القدمين عند الجلوس طويلاً",
      "الشعور بالنشاط المفرط كأنك مدفوع بمحرك",
    ],
    options: [
      { label: "أبداً", value: 0 },
      { label: "نادراً", value: 1 },
      { label: "أحياناً", value: 2 },
      { label: "غالباً", value: 3 },
      { label: "دائماً", value: 4 },
    ],
    scoring: [
      { min: 0, max: 8, level: "low", label: "احتمال منخفض", color: t.green, desc: "لا توجد مؤشرات قوية على ADHD.", action: "إذا كانت لديك مخاوف محددة، يمكنك مناقشتها مع مختص." },
      { min: 9, max: 16, level: "moderate", label: "احتمال متوسط", color: t.orange, desc: "بعض المؤشرات موجودة — يُنصح بتقييم شامل.", action: "ننصح بحجز جلسة تقييم شاملة مع مختص لتأكيد التشخيص." },
      { min: 17, max: 24, level: "high", label: "احتمال مرتفع", color: t.red, desc: "مؤشرات قوية — تحتاج تقييماً متخصصاً.", action: "ننصح بحجز جلسة تقييم + إحالة لطبيب نفسي إذا لزم." },
    ],
    recommendedStaff: "حنان الفايز أو إيمان الرواف — دكتوراه في علم النفس الإكلينيكي",
  },
  {
    id: "attachment",
    title: "اختبار نمط التعلق",
    titleEn: "Attachment Style",
    icon: "🔗",
    color: "#e91e63",
    colorPale: "#fce4ec",
    desc: "اكتشف نمط تعلقك في العلاقات — هل أنت آمن، قلق، تجنبي، أم مضطرب؟",
    duration: "3 دقائق",
    questions: [
      "أشعر بالراحة في الاعتماد على شريكي/المقربين",
      "أقلق كثيراً من أن يتركني الأشخاص المهمين لي",
      "أفضّل عدم الاقتراب العاطفي من الآخرين",
      "أحتاج تطمين مستمر من شريكي بأنه يحبني",
      "أجد صعوبة في الثقة بالآخرين بالكامل",
      "أشعر بعدم الارتياح عندما يريد شريكي أن نكون قريبين جداً",
      "أشعر أنني لا أستحق الحب أحياناً",
      "أفضّل الاستقلالية على العلاقات العميقة",
    ],
    options: [
      { label: "لا يوصفني أبداً", value: 1 },
      { label: "يوصفني قليلاً", value: 2 },
      { label: "يوصفني بشكل متوسط", value: 3 },
      { label: "يوصفني كثيراً", value: 4 },
      { label: "يوصفني تماماً", value: 5 },
    ],
    scoring: [
      { min: 8, max: 16, level: "secure", label: "تعلق آمن", color: t.green, desc: "تشعر بالراحة في العلاقات القريبة وتثق بالآخرين.", action: "نمطك صحي. إذا واجهت تحديات في علاقة محددة، جلسة واحدة قد تساعد." },
      { min: 17, max: 24, level: "anxious", label: "تعلق قلق", color: t.orange, desc: "تميل للقلق من الهجر وتحتاج تطميناً مستمراً.", action: "فهم نمط تعلقك يساعدك كثيراً. ننصح بجلسات لاستكشاف الأسباب." },
      { min: 25, max: 32, level: "avoidant", label: "تعلق تجنبي", color: t.blue, desc: "تميل لتجنب العلاقات العميقة والحفاظ على مسافة.", action: "العلاج يساعدك في بناء علاقات أعمق وأكثر أماناً." },
      { min: 33, max: 40, level: "disorganized", label: "تعلق مضطرب", color: t.red, desc: "مزيج من القلق والتجنب — غالباً مرتبط بتجارب سابقة.", action: "ننصح بشدة بالتحدث مع مختص متخصص في الصدمات والتعلق." },
    ],
    recommendedStaff: "تركي المالكي — متخصص في الهوية والصدمات والعلاج الوجودي",
  },
  {
    id: "relationship",
    title: "اختبار صحة العلاقة",
    titleEn: "Relationship Health",
    icon: "💑",
    color: "#e91e63",
    colorPale: "#fce4ec",
    desc: "تقييم سريع لصحة علاقتك الزوجية أو العاطفية — 8 أسئلة.",
    duration: "2 دقائق",
    questions: [
      "نتواصل بصراحة حول مشاعرنا واحتياجاتنا",
      "أشعر بالاحترام المتبادل بيننا",
      "نحل خلافاتنا بطريقة صحية بدون صراخ أو انسحاب",
      "أشعر بالأمان العاطفي مع شريكي",
      "نقضي وقتاً ممتعاً معاً بانتظام",
      "أشعر أن شريكي يفهمني ويدعمني",
      "نتفق على القرارات المهمة في حياتنا",
      "أشعر بالرضا العام عن علاقتنا",
    ],
    options: [
      { label: "أبداً", value: 1 },
      { label: "نادراً", value: 2 },
      { label: "أحياناً", value: 3 },
      { label: "غالباً", value: 4 },
      { label: "دائماً", value: 5 },
    ],
    scoring: [
      { min: 8, max: 16, level: "distressed", label: "علاقة متعثرة", color: t.red, desc: "مؤشرات على تحديات كبيرة في العلاقة تحتاج تدخلاً.", action: "ننصح بحجز جلسة زوجية في أقرب وقت." },
      { min: 17, max: 24, level: "struggling", label: "علاقة تحتاج عملاً", color: t.orange, desc: "هناك تحديات واضحة لكن الأساس موجود.", action: "جلسات زوجية يمكن أن تحدث فرقاً كبيراً في هذه المرحلة." },
      { min: 25, max: 32, level: "good", label: "علاقة جيدة", color: t.blue, desc: "علاقة صحية بشكل عام مع مجال للتحسين.", action: "إذا أردتم تعزيز العلاقة أكثر، جلسة أو جلستين قد تساعد." },
      { min: 33, max: 40, level: "thriving", label: "علاقة مزدهرة", color: t.green, desc: "علاقة قوية وصحية — ممتاز!", action: "حافظوا على ما تفعلونه. جلسة وقائية سنوية فكرة جيدة." },
    ],
    recommendedStaff: "تركي المالكي أو عبدالحكيم اليوسف أو سلمى الوهيبة — جلسة زوجية",
  },
];

// ============================================================
// MAIN
// ============================================================
export default function SelfAssessment() {
  const [selectedScale, setSelectedScale] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);

  function startScale(scale) {
    setSelectedScale(scale);
    setCurrentQ(0);
    setAnswers([]);
    setResult(null);
  }

  function answerQuestion(value) {
    const newAnswers = [...answers, value];
    setAnswers(newAnswers);

    if (currentQ + 1 < selectedScale.questions.length) {
      setCurrentQ(currentQ + 1);
    } else {
      // Calculate score
      const total = newAnswers.reduce((s, v) => s + v, 0);
      const scoring = selectedScale.scoring.find(s => total >= s.min && total <= s.max);
      setResult({ total, maxScore: selectedScale.questions.length * (selectedScale.options[selectedScale.options.length - 1].value), scoring });
    }
  }

  function reset() {
    setSelectedScale(null);
    setCurrentQ(0);
    setAnswers([]);
    setResult(null);
  }

  return (
    <div style={{ direction: "rtl", fontFamily: font, background: t.bg, color: t.text, minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <section style={{
        background: `linear-gradient(160deg, ${t.hero1}, ${t.hero2})`,
        padding: "120px 24px 60px", textAlign: "center",
      }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ fontSize: 12, color: "#6fcf97", fontWeight: 600, marginBottom: 14 }}>مقاييس نفسية معتمدة</div>
          <h1 style={{ fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 900, color: "#fff", lineHeight: 1.5, marginBottom: 14 }}>
            اختبر نفسك
          </h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.5)", lineHeight: 2, marginBottom: 10 }}>
            اختبارات توجيهية سريعة تساعدك تفهم حالتك النفسية. النتائج لا تُعد تشخيصاً — للتشخيص الدقيق، احجز جلسة مع مختص.
          </p>
        </div>
      </section>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "40px 20px" }}>

        {/* ===== SCALE LIST ===== */}
        {!selectedScale && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {SCALES.map(scale => (
              <div key={scale.id} onClick={() => startScale(scale)}
                style={{
                  background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 16,
                  padding: "24px 22px", cursor: "pointer", transition: "all 0.25s",
                  display: "flex", gap: 16, alignItems: "center",
                  borderRight: `4px solid ${scale.color}`,
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.06)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: 14, background: scale.colorPale,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
                  flexShrink: 0,
                }}>{scale.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{scale.title}</div>
                  <div style={{ fontSize: 11, color: scale.color, fontWeight: 600, marginBottom: 6 }}>{scale.titleEn}</div>
                  <div style={{ fontSize: 13, color: t.textDim, lineHeight: 1.8 }}>{scale.desc}</div>
                </div>
                <div style={{ textAlign: "center", flexShrink: 0 }}>
                  <div style={{ fontSize: 11, color: t.textDim }}>{scale.duration}</div>
                  <div style={{ fontSize: 11, color: t.textDim }}>{scale.questions.length} أسئلة</div>
                </div>
              </div>
            ))}

            {/* Disclaimer */}
            <div style={{
              background: t.accentPale, border: `1px solid ${t.accent}33`, borderRadius: 12,
              padding: 16, fontSize: 12, color: t.accent, lineHeight: 2, textAlign: "center",
            }}>
              ⚠️ هذه الاختبارات لأغراض توجيهية فقط ولا تُعد تشخيصاً نفسياً. للحصول على تقييم متخصص، يُرجى حجز جلسة مع أحد المختصين.
            </div>
          </div>
        )}

        {/* ===== TAKING THE TEST ===== */}
        {selectedScale && !result && (
          <div>
            {/* Progress */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>{selectedScale.title}</span>
                <span style={{ fontSize: 12, color: t.textDim }}>{currentQ + 1} / {selectedScale.questions.length}</span>
              </div>
              <div style={{ height: 6, background: t.borderLight, borderRadius: 3, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 3,
                  background: selectedScale.color,
                  width: `${((currentQ + 1) / selectedScale.questions.length) * 100}%`,
                  transition: "width 0.4s ease",
                }} />
              </div>
            </div>

            {/* Question */}
            <div style={{
              background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 18,
              padding: "32px 24px", marginBottom: 16,
            }}>
              <div style={{ fontSize: 12, color: selectedScale.color, fontWeight: 600, marginBottom: 12 }}>
                السؤال {currentQ + 1}
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.8, marginBottom: 8 }}>
                خلال الأسبوعين الماضيين، كم مرة أزعجتك المشكلة التالية:
              </div>
              <div style={{ fontSize: 16, color: t.dark, lineHeight: 1.8, marginBottom: 24, fontWeight: 600 }}>
                "{selectedScale.questions[currentQ]}"
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {selectedScale.options.map((opt, i) => (
                  <button key={i} onClick={() => answerQuestion(opt.value)}
                    style={{
                      padding: "14px 18px", borderRadius: 12,
                      border: `1px solid ${t.border}`, background: t.white,
                      color: t.text, fontSize: 14, fontWeight: 600,
                      cursor: "pointer", fontFamily: font, textAlign: "right",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = selectedScale.colorPale; e.currentTarget.style.borderColor = selectedScale.color; }}
                    onMouseLeave={e => { e.currentTarget.style.background = t.white; e.currentTarget.style.borderColor = t.border; }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={reset} style={{
              padding: "8px 16px", borderRadius: 8, border: `1px solid ${t.border}`,
              background: "transparent", color: t.textDim, fontSize: 12,
              cursor: "pointer", fontFamily: font,
            }}>← رجوع للاختبارات</button>
          </div>
        )}

        {/* ===== RESULTS ===== */}
        {result && (
          <div>
            <div style={{
              background: t.card, border: `1px solid ${t.borderLight}`, borderRadius: 20,
              padding: "32px 24px", textAlign: "center", marginBottom: 16,
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>{selectedScale.icon}</div>
              <div style={{ fontSize: 14, color: t.textDim, marginBottom: 8 }}>نتيجة {selectedScale.title}</div>

              {/* Score circle */}
              <div style={{
                width: 100, height: 100, borderRadius: "50%", margin: "0 auto 16px",
                background: `conic-gradient(${result.scoring.color} ${(result.total / result.maxScore) * 360}deg, ${t.borderLight} 0deg)`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <div style={{
                  width: 80, height: 80, borderRadius: "50%", background: t.card,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexDirection: "column",
                }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: result.scoring.color }}>{result.total}</div>
                  <div style={{ fontSize: 10, color: t.textDim }}>من {result.maxScore}</div>
                </div>
              </div>

              {/* Level */}
              <div style={{
                display: "inline-block", padding: "8px 24px", borderRadius: 20,
                background: result.scoring.color + "18", color: result.scoring.color,
                fontSize: 18, fontWeight: 800, marginBottom: 16,
              }}>
                {result.scoring.label}
              </div>

              <p style={{ fontSize: 14, color: t.textMid, lineHeight: 2, marginBottom: 16, maxWidth: 440, margin: "0 auto 16px" }}>
                {result.scoring.desc}
              </p>

              {/* Recommendation */}
              <div style={{
                background: result.scoring.color + "10", border: `1px solid ${result.scoring.color}33`,
                borderRadius: 14, padding: 18, textAlign: "right", marginBottom: 16,
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: result.scoring.color, marginBottom: 6 }}>💡 التوصية</div>
                <div style={{ fontSize: 13, color: t.text, lineHeight: 2 }}>{result.scoring.action}</div>
              </div>

              {/* Recommended staff */}
              {result.scoring.level !== "minimal" && result.scoring.level !== "secure" && result.scoring.level !== "thriving" && (
                <div style={{
                  background: t.accentPale, border: `1px solid ${t.accent}33`,
                  borderRadius: 14, padding: 18, textAlign: "right", marginBottom: 16,
                }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: t.accent, marginBottom: 6 }}>🩺 المختص المُرشَّح</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{selectedScale.recommendedStaff}</div>
                  <button onClick={() => window.open("https://wellbeingsa.com", "_blank")}
                    style={{
                      width: "100%", padding: "12px", borderRadius: 10, border: "none",
                      background: t.accent, color: "#fff", fontSize: 14, fontWeight: 700,
                      cursor: "pointer", fontFamily: font,
                    }}>
                    احجز جلسة الآن
                  </button>
                </div>
              )}

              {/* Disclaimer */}
              <div style={{ fontSize: 11, color: t.textDim, lineHeight: 2, marginTop: 10 }}>
                ⚠️ هذه النتيجة توجيهية فقط ولا تُعد تشخيصاً نفسياً.
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => startScale(selectedScale)} style={{
                flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${t.border}`,
                background: t.white, color: t.text, fontSize: 13, fontWeight: 600,
                cursor: "pointer", fontFamily: font,
              }}>أعد الاختبار</button>
              <button onClick={reset} style={{
                flex: 1, padding: "12px", borderRadius: 10, border: "none",
                background: t.accent, color: "#fff", fontSize: 13, fontWeight: 700,
                cursor: "pointer", fontFamily: font,
              }}>اختبارات أخرى</button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}
