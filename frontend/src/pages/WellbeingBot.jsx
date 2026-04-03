import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════
// مركز الرفاه — البوت الذكي v3.0
// Human-like conversational flow
// ═══════════════════════════════════════════════════════════════

// ─── Crisis Keywords ───
const CRISIS_KEYWORDS = [
  "انتحار","أنتحر","انتحر","أموت","اموت","أقتل نفسي","اقتل نفسي",
  "أبغى أموت","ابغى اموت","ما أبغى أعيش","ما ابغى اعيش",
  "أذيت نفسي","اذيت نفسي","أذي نفسي","اذي نفسي",
  "جرحت نفسي","أجرح نفسي","اجرح نفسي",
  "ما أقدر أكمل","ما اقدر اكمل","تعبت من الحياة",
  "ما لي قيمة","ما فيه أمل","ما فيه امل",
  "أريد الموت","اريد الموت","خلاص ما أقدر","خلاص ما اقدر",
  "حياتي ما لها معنى","الناس أحسن بدوني","الناس احسن بدوني",
  "إيذاء","ايذاء","أفكار انتحارية","افكار انتحارية",
  "suicide","kill myself","want to die","self harm","end my life",
  "hurt myself","no reason to live"
];
const isCrisis = (t) => CRISIS_KEYWORDS.some(k => t.toLowerCase().includes(k));

// ─── Empathetic transitions ───
const TRANSITIONS = {
  after_q1: [
    "شكراً لمشاركتك 🙏",
    "أقدّر إنك شاركتني هالشي",
    "فهمت عليك",
    "تمام، واضح"
  ],
  after_q2: [
    "طيب، سؤال أخير وبعده أقترح عليك المختص الأنسب",
    "ممتاز، باقي سؤال واحد بس",
    "حلو، سؤال أخير وخلّصنا"
  ],
  before_rec: [
    "شكراً على وقتك ❤️ بناءً على اللي شاركتني فيه:",
    "ممتاز 🙏 هذا اقتراحي لك:",
    "تمام، بناءً على إجاباتك هذا اللي أشوفه مناسب لك:"
  ]
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ─── Specialists ───
const SP = {
  turki: { id:"turki", name:"تركي المالكي", title:"ماجستير إكلينيكي", spec:"الصدمات · الهوية · العلاج الوجودي", types:["فردي","زوجي"], avatar:"🧑‍⚕️" },
  noor: { id:"noor", name:"نور الخضير", title:"ماجستير إكلينيكي", spec:"القلق · نوبات الهلع · الشخصية الحدية", types:["فردي"], avatar:"👩‍⚕️" },
  abdulhakim: { id:"abdulhakim", name:"عبدالحكيم اليوسف", title:"ماجستير إكلينيكي", spec:"إكلينيكي عام · زوجي", types:["فردي","زوجي"], avatar:"🧑‍⚕️" },
  salma: { id:"salma", name:"سلمى الوهيبة", title:"ماجستير إكلينيكي", spec:"إكلينيكي عام · زوجي", types:["فردي","زوجي"], avatar:"👩‍⚕️" },
  hanan: { id:"hanan", name:"حنان الفايز", title:"دكتوراه إكلينيكي", spec:"إكلينيكي متقدم · اضطرابات المزاج", types:["فردي"], avatar:"👩‍⚕️" },
  eman: { id:"eman", name:"إيمان الرواف", title:"دكتوراه إكلينيكي", spec:"إكلينيكي متقدم", types:["فردي"], avatar:"👩‍⚕️" },
  ghada: { id:"ghada", name:"غادة الخضير", title:"دكتوراه إكلينيكي", spec:"إكلينيكي متقدم", types:["فردي"], avatar:"👩‍⚕️" },
  fadwa: { id:"fadwa", name:"فدوى الجلبان", title:"ماجستير علاج أسري", spec:"أسري · زوجي", types:["أسري","زوجي"], avatar:"👩‍⚕️" },
  razan: { id:"razan", name:"رزان بن عبدان", title:"ماجستير إكلينيكي", spec:"إكلينيكي عام", types:["فردي"], avatar:"👩‍⚕️" },
  muath: { id:"muath", name:"معاذ الحقيلي", title:"ماجستير إكلينيكي", spec:"ضغوط العمل · إكلينيكي عام", types:["فردي"], avatar:"🧑‍⚕️" },
  noura: { id:"noura", name:"نورة المصيبيح", title:"بكالوريوس إكلينيكي", spec:"إكلينيكي عام", types:["فردي"], avatar:"👩‍⚕️" },
  aryaf: { id:"aryaf", name:"أرياف القريشي", title:"بكالوريوس إكلينيكي", spec:"إكلينيكي عام", types:["فردي"], avatar:"👩‍⚕️" },
};

// ─── Scenarios ───
const SCENARIOS = [
  {
    id:"anxiety", title:"أشعر بقلق أو توتر مستمر", icon:"💭",
    intro:["القلق والتوتر من أكثر الأشياء اللي يمر فيها الناس..","خلّني أسألك كم سؤال بسيط عشان أساعدك تلقى الشخص المناسب"],
    questions:[
      {id:"q1",text:"وش أكثر شي تحس إنه يتأثر في حياتك بسبب هالشعور؟",options:[
        {id:"sleep",label:"نومي وراحتي",icon:"🌙"},{id:"work",label:"شغلي أو دراستي",icon:"💼"},
        {id:"social",label:"علاقاتي مع الناس",icon:"👥"},{id:"body",label:"جسمي (خفقان، ضيق..)",icon:"🫀"}]},
      {id:"q2",text:"وهالشي من متى معك تقريباً؟",options:[
        {id:"recent",label:"من فترة قريبة",icon:"📅"},{id:"months",label:"من كم شهر",icon:"📆"},{id:"long",label:"من سنوات",icon:"⏳"}]},
      {id:"q3",text:"وهل سبق تكلمت مع مختص نفسي قبل؟",options:[
        {id:"never",label:"لا، أول مرة",icon:"🆕"},{id:"before",label:"نعم، جربت قبل",icon:"🔄"}]}
    ],
    getRec:()=>({primary:SP.noor,alts:[SP.hanan,SP.eman],reason:"نور متخصصة في مساعدة اللي يعانون من مشاعر القلق والتوتر المستمر. أسلوبها عملي ومريح.",type:"فردي",dur:"45 أو 60 دقيقة"})
  },
  {
    id:"couples", title:"تحديات في علاقتي الزوجية", icon:"💑",
    intro:["العلاقات الزوجية فيها تحديات كثيرة — وطبيعي تحتاج مساعدة فيها","خلّني أفهم وضعكم أكثر عشان أرشحلكم الأنسب"],
    questions:[
      {id:"q1",text:"وش أكثر شي تحسون إنه يسبب صعوبة بينكم؟",options:[
        {id:"communication",label:"التواصل والتفاهم",icon:"🗣️"},{id:"trust",label:"الثقة والأمان",icon:"🔒"},
        {id:"lifestyle",label:"اختلاف أسلوب الحياة",icon:"🔀"},{id:"external",label:"ضغوط خارجية (أهل، عمل)",icon:"🌪️"}]},
      {id:"q2",text:"هل الطرفين مستعدين يحضرون معاً؟",options:[
        {id:"both",label:"نعم، الاثنين",icon:"✅"},{id:"one",label:"أبغى أبدأ بنفسي أول",icon:"👤"},{id:"unsure",label:"مو متأكد/ة بعد",icon:"🤔"}]},
      {id:"q3",text:"وهل سبق حضرتوا جلسات مع مختص قبل؟",options:[
        {id:"never",label:"لا، أول مرة",icon:"🆕"},{id:"before",label:"نعم",icon:"🔄"}]}
    ],
    getRec:(a)=>a.q2==="both"?
      {primary:SP.abdulhakim,alts:[SP.salma,SP.turki],reason:"عبدالحكيم متخصص في الجلسات الزوجية ويساعد الأزواج يحسّنون تواصلهم بطريقة عملية.",type:"زوجي",dur:"60 دقيقة"}:
      {primary:SP.salma,alts:[SP.abdulhakim],reason:"سلمى تساعدك تفهم الوضع من جهتك أول ثم تقررون إذا تحضرون معاً.",type:"فردي",dur:"45 أو 60 دقيقة"}
  },
  {
    id:"mood", title:"مزاجي متعب أو مو مثل أول", icon:"🌧️",
    intro:["فترات التعب النفسي طبيعية — والخطوة إنك هنا تدل إنك تهتم بنفسك","خلّني أسألك كم شي بسيط.."],
    questions:[
      {id:"q1",text:"لو تبغى توصف حالتك بكلمة — وش تقول؟",options:[
        {id:"heavy",label:"ثقل وإرهاق",icon:"🪨"},{id:"empty",label:"فراغ أو عدم اهتمام",icon:"🕳️"},
        {id:"swings",label:"تقلّب مستمر",icon:"🎢"},{id:"numb",label:"ما أحس بشي",icon:"😶"}]},
      {id:"q2",text:"وكيف يأثر على يومك؟",options:[
        {id:"functioning",label:"ما أقدر أسوي أشيائي العادية",icon:"📉"},{id:"relationships",label:"أثّر على علاقاتي",icon:"👥"},
        {id:"both_impact",label:"حياتي ككل متأثرة",icon:"🌀"},{id:"manageable",label:"أتحمّل بس أبغاها أحسن",icon:"📊"}]},
      {id:"q3",text:"هل عندك أحد تقدر تتكلم معه عن هالأشياء؟",options:[
        {id:"support",label:"نعم، عندي ناس أثق فيهم",icon:"🤝"},{id:"limited",label:"قليل جداً",icon:"👤"},{id:"none",label:"لا، ما عندي أحد",icon:"🚫"}]}
    ],
    getRec:(a)=>(a.q2==="both_impact"||a.q3==="none")?
      {primary:SP.hanan,alts:[SP.eman,SP.ghada],reason:"حنان عندها دكتوراه وخبرة واسعة مع اللي يمرون بفترات صعبة. أسلوبها عميق وداعم.",type:"فردي",dur:"60 دقيقة"}:
      {primary:SP.eman,alts:[SP.ghada],reason:"إيمان تساعدك تفهم وش اللي يصير وتبني معك خطوات تحسّن مزاجك.",type:"فردي",dur:"45 أو 60 دقيقة"}
  },
  {
    id:"work", title:"ضغوط العمل أو الاحتراق الوظيفي", icon:"🔥",
    intro:["الاحتراق الوظيفي صار شائع جداً — ومو ضعف أبداً","خلّني أفهم وضعك أكثر.."],
    questions:[
      {id:"q1",text:"وش أكثر شي يضغط عليك في شغلك؟",options:[
        {id:"overload",label:"كثرة المهام",icon:"📚"},{id:"environment",label:"بيئة العمل",icon:"🏢"},
        {id:"meaning",label:"ما أحس شغلي له معنى",icon:"❓"},{id:"balance",label:"ما أقدر أفصل بين الشغل والحياة",icon:"⚖️"}]},
      {id:"q2",text:"وكيف يأثر عليك خارج العمل؟",options:[
        {id:"sleep_health",label:"نومي وصحتي",icon:"😴"},{id:"family",label:"علاقتي بعائلتي",icon:"🏠"},
        {id:"mood_energy",label:"مزاجي وطاقتي",icon:"🔋"},{id:"everything",label:"كل شي متأثر",icon:"🌀"}]},
      {id:"q3",text:"هل تفكر في تغيير وظيفتك؟",options:[
        {id:"yes_change",label:"نعم، جدياً",icon:"🔄"},{id:"maybe",label:"أحياناً",icon:"🤔"},{id:"no_stay",label:"لا، بس أبغى أتعامل أحسن",icon:"💪"}]}
    ],
    getRec:()=>({primary:SP.muath,alts:[SP.abdulhakim],reason:"معاذ عنده خبرة مع ضغوط العمل والاحتراق الوظيفي. يساعدك تبني حدود صحية وتلقى توازن.",type:"فردي",dur:"45 أو 60 دقيقة"})
  },
  {
    id:"family", title:"مشاكل أسرية أو عائلية", icon:"🏠",
    intro:["العائلة أهم شي — وطبيعي تمر بفترات صعبة","خلّني أعرف أكثر عن الوضع.."],
    questions:[
      {id:"q1",text:"من هم الأطراف المتأثرة؟",options:[
        {id:"parents_kids",label:"الوالدين والأبناء",icon:"👨‍👩‍👧‍👦"},{id:"siblings",label:"بين الإخوان",icon:"👫"},
        {id:"extended",label:"العائلة الكبيرة",icon:"👪"},{id:"complex",label:"أكثر من طرف",icon:"🔀"}]},
      {id:"q2",text:"هل فيه أطفال متأثرين بالوضع؟",options:[
        {id:"yes_kids",label:"نعم",icon:"👶"},{id:"no_kids",label:"لا",icon:"❌"},{id:"unsure_kids",label:"مو متأكد/ة",icon:"🤔"}]},
      {id:"q3",text:"هل ممكن أكثر من شخص من العائلة يحضر؟",options:[
        {id:"family_session",label:"نعم، نحضر كعائلة",icon:"👨‍👩‍👧"},{id:"individual_first",label:"أبدأ بنفسي أول",icon:"👤"},{id:"need_advice",label:"أحتاج نصيحة",icon:"💡"}]}
    ],
    getRec:(a)=>a.q3==="family_session"?
      {primary:SP.fadwa,alts:[],reason:"فدوى متخصصة في العلاج الأسري وتساعد العائلات تتواصل بشكل أفضل.",type:"أسري",dur:"90 دقيقة"}:
      {primary:SP.fadwa,alts:[SP.salma],reason:"فدوى ممكن تبدأ معك فردي أول ثم تحددون إذا الجلسة الأسرية أنسب.",type:"فردي أو أسري",dur:"60 أو 90 دقيقة"}
  },
  {
    id:"trauma", title:"تجربة صعبة أو فقدان", icon:"🌿",
    intro:["التجارب الصعبة تترك أثر حقيقي — ومهم تلقى شخص يفهم","ما أحتاج منك تفاصيل — بس أسئلة بسيطة عشان أوجهك صح"],
    questions:[
      {id:"q1",text:"بدون تفاصيل — وش أقرب وصف لتجربتك؟",options:[
        {id:"loss",label:"فقدت شخص عزيز",icon:"🕊️"},{id:"event",label:"حدث صعب ما أقدر أنساه",icon:"⚡"},
        {id:"childhood",label:"أشياء من الماضي لسّا تأثر",icon:"🔙"},{id:"ongoing",label:"وضع صعب مستمر",icon:"🔄"}]},
      {id:"q2",text:"وكيف يأثر عليك اليوم؟",options:[
        {id:"flashbacks",label:"يرجعلي التفكير فيه كثير",icon:"🔁"},{id:"avoidance",label:"أتجنب أي شي يذكرني فيه",icon:"🚫"},
        {id:"emotional",label:"مشاعري مو مستقرة",icon:"🌊"},{id:"daily",label:"يأثر على حياتي ككل",icon:"📉"}]},
      {id:"q3",text:"هل تحس إنك جاهز تتكلم عنه مع مختص؟",options:[
        {id:"ready",label:"نعم، جاهز/ة",icon:"✅"},{id:"hesitant",label:"عندي تردد بس أبغى أبدأ",icon:"🤷"},{id:"just_info",label:"أبغى أعرف أكثر أول",icon:"📖"}]}
    ],
    getRec:()=>({primary:SP.turki,alts:[],reason:"تركي متخصص في الصدمات والتجارب الصعبة ويستخدم أساليب متقدمة مثل EMDR. كثير من مراجعيه مروا بنفس الشي.",type:"فردي",dur:"60 دقيقة"})
  },
  {
    id:"teen", title:"أبحث عن مختص لابني/ابنتي", icon:"🧒",
    intro:["إنك تبحث عن مساعدة لابنك/ابنتك يدل على اهتمامك الحقيقي 👏","خلّني أسألك كم سؤال.."],
    questions:[
      {id:"q1",text:"وش أكثر شي يقلقك بخصوصه/ها؟",options:[
        {id:"behavior",label:"تغيّر في سلوكه/ها",icon:"🔄"},{id:"academic",label:"مستواه الدراسي",icon:"📚"},
        {id:"social",label:"علاقاته مع الآخرين",icon:"👥"},{id:"emotional",label:"مزاجه ومشاعره",icon:"💭"}]},
      {id:"q2",text:"كم عمره/ها تقريباً؟",options:[
        {id:"child",label:"أقل من 12",icon:"👧"},{id:"early_teen",label:"12 — 15",icon:"🧑"},{id:"late_teen",label:"16 — 18",icon:"🧑‍🎓"}]},
      {id:"q3",text:"هل يعرف/تعرف إنك تبحث عن مختص؟",options:[
        {id:"knows",label:"نعم، ومتقبّل/ة",icon:"✅"},{id:"knows_resist",label:"يعرف بس مقاوم",icon:"😤"},{id:"doesnt_know",label:"لا، أبغى نصيحة أول",icon:"🤫"}]}
    ],
    getRec:()=>({primary:SP.razan,alts:[SP.noura,SP.aryaf],reason:"رزان عندها خبرة مع المراهقين. ننصح تبدأ بجلسة معك كأب/أم أول لفهم الوضع.",type:"فردي (والد/ة أولاً)",dur:"45 أو 60 دقيقة",note:"ملاحظة: جلسة مع الوالد/ة أولاً ثم يُحدد المسار مع المختص/ة"})
  },
  {
    id:"identity", title:"أسئلة عن نفسي وهويتي", icon:"🪞",
    intro:["أسئلة الهوية والمعنى من أعمق الأشياء اللي يمر فيها الإنسان","ما فيها شي غريب أبداً — كثير ناس يمرون فيها"],
    questions:[
      {id:"q1",text:"وش أقرب شي للي تمر فيه؟",options:[
        {id:"purpose",label:"ما أعرف وش أبغى من حياتي",icon:"🧭"},{id:"self",label:"ما أعرف نفسي زين",icon:"🪞"},
        {id:"change",label:"تغيير كبير ومو عارف كيف أتعامل",icon:"🔄"},{id:"disconnect",label:"أحس إني منفصل عن الناس",icon:"🏝️"}]},
      {id:"q2",text:"هالأسئلة تسبب لك إزعاج في يومك؟",options:[
        {id:"yes_disturb",label:"نعم، كثير",icon:"😣"},{id:"some",label:"أحياناً",icon:"😐"},{id:"explore",label:"بس أبغى أفهم أكثر",icon:"🔍"}]},
      {id:"q3",text:"سبق تكلمت عنها مع أحد؟",options:[
        {id:"never",label:"لا أبداً",icon:"🆕"},{id:"informal",label:"مع أصدقاء أو أهل",icon:"💬"},{id:"professional",label:"مع مختص سابقاً",icon:"🔄"}]}
    ],
    getRec:()=>({primary:SP.turki,alts:[],reason:"تركي متخصص في العلاج الوجودي — يساعد الناس يكتشفون أنفسهم ويفهمون تجاربهم بعمق.",type:"فردي",dur:"60 دقيقة"})
  },
  {
    id:"unsure", title:"مو عارف/ة وش عندي بالضبط", icon:"🤷",
    intro:["وهذا أكثر شي طبيعي بالمناسبة 😊","مو لازم تعرف وش المشكلة — هذا شغل المختص. خلّني بس أفهم الصورة العامة.."],
    questions:[
      {id:"q1",text:"لو تبغى توصف إحساسك بأبسط طريقة؟",options:[
        {id:"tired",label:"تعب ما له سبب واضح",icon:"😩"},{id:"stuck",label:"واقف مكاني",icon:"⏸️"},
        {id:"overwhelmed",label:"كل شي كثير عليّ",icon:"🌊"},{id:"different",label:"أحس إني مختلف عن الناس",icon:"🧩"}]},
      {id:"q2",text:"وش أكثر مجال يتأثر في حياتك؟",options:[
        {id:"personal",label:"حياتي الشخصية",icon:"🏠"},{id:"professional",label:"عملي أو دراستي",icon:"💼"},
        {id:"relationships_area",label:"علاقاتي مع الناس",icon:"👥"},{id:"all",label:"كل شي",icon:"🌀"}]},
      {id:"q3",text:"وش تتمنى يطلع من الجلسة؟",options:[
        {id:"understand",label:"أفهم وش اللي يصير معي",icon:"💡"},{id:"tools",label:"أدوات تساعدني",icon:"🧰"},
        {id:"talk",label:"أتكلم مع شخص يفهم",icon:"🗣️"},{id:"plan",label:"خطة واضحة",icon:"📋"}]}
    ],
    getRec:(a)=>{
      if(a.q2==="professional")return{primary:SP.muath,alts:[SP.abdulhakim],reason:"معاذ يساعدك تفهم وش اللي يصير وتبني خطوات عملية.",type:"فردي",dur:"45 أو 60 دقيقة"};
      if(a.q2==="relationships_area")return{primary:SP.salma,alts:[SP.abdulhakim],reason:"سلمى تساعدك تفهم علاقاتك وتبني أنماط تواصل أصح.",type:"فردي",dur:"45 أو 60 دقيقة"};
      return{primary:SP.razan,alts:[SP.noura,SP.aryaf],reason:"رزان تساعدك تفهم وش اللي يصير وتحددون الخطوة الجاية الأنسب.",type:"فردي",dur:"45 دقيقة"};
    }
  },
  { id:"info", title:"أبغى أعرف عن المركز والخدمات", icon:"ℹ️", intro:[], questions:[], isInfo:true }
];

const INFO = {
  phone:"+966 59 340 0100",email:"info@wellbeingsa.com",web:"wellbeingsa.com",
  hours:"الأحد — الخميس | 9ص — 9م",location:"الرياض",
  prices:[{t:"متابعة 30 د",p:"200"},{t:"فردي 45 د",p:"250–450"},{t:"فردي 60 د",p:"350–550"},{t:"زوجي 60 د",p:"550"},{t:"أسري 90 د",p:"700"}]
};

// ═══════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════
export default function WellbeingBot() {
  const [msgs, setMsgs] = useState([]);
  const [phase, setPhase] = useState("init");
  const [typing, setTyping] = useState(false);
  const [scenario, setScenario] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [ans, setAns] = useState({});
  const [optVis, setOptVis] = useState(false);
  const [clicked, setClicked] = useState({});
  const endRef = useRef(null);
  const q = useRef(Promise.resolve());

  const scroll = useCallback(() => { setTimeout(() => endRef.current?.scrollIntoView({behavior:"smooth"}), 80); }, []);

  // Queued send — natural typing feel
  const send = useCallback((content, delay=600) => {
    q.current = q.current.then(() => new Promise(res => {
      setTyping(true); setOptVis(false); scroll();
      setTimeout(() => {
        setMsgs(p => [...p, {id:Date.now()+Math.random(), role:"bot", content}]);
        setTyping(false); scroll();
        setTimeout(() => { setOptVis(true); scroll(); }, 350);
        res();
      }, delay);
    }));
    return q.current;
  }, [scroll]);

  const say = useCallback((text) => {
    setMsgs(p => [...p, {id:Date.now()+Math.random(), role:"user", content:{text}}]); scroll();
  }, [scroll]);

  const mark = useCallback((id) => setClicked(p => ({...p,[id]:true})), []);
  const active = (id) => optVis && !clicked[id];

  // Init
  useEffect(() => {
    (async()=>{
      await send({type:"text",text:"أهلاً بك في مركز الرفاه 👋"},500);
      await send({type:"text",text:"أنا هنا أساعدك تلقى المختص اللي يناسب احتياجك."},900);
      await send({type:"text",text:"بس قبل نبدأ — تنبيه بسيط:"},600);
      await send({type:"disclaimer"},400);
      setPhase("disclaimer");
    })();
  // eslint-disable-next-line
  },[]);

  // Handlers
  const onDisclaimer = async(mid) => { mark(mid); say("فهمت ✅"); setPhase("returning");
    await send({type:"text",text:"حلو 😊"},400);
    await send({type:"returning"},500);
  };

  const onReturning = async(ret,mid) => { mark(mid); say(ret?"زرت المركز قبل":"أول مرة");
    if(ret){ await send({type:"text",text:"أهلاً بعودتك! 🎉"},400); await send({type:"returning_info"},600); }
    setPhase("scenarios");
    await send({type:"text",text:"طيب.."},400);
    await send({type:"text",text:"وش أقرب شي لوصف اللي تمر فيه حالياً؟"},700);
    await send({type:"text",text:"اختر اللي يوصف وضعك — ولا تقلق، ما نحتاج تفاصيل 🙂"},500);
    await send({type:"scenarios"},300);
  };

  const onScenario = async(s,mid) => { mark(mid); say(s.title); setScenario(s);
    if(s.isInfo){ setPhase("info"); await send({type:"text",text:"أكيد! هذي معلومات المركز:"},500); await send({type:"info"},400); return; }
    setPhase("intro");
    for(const t of s.intro) await send({type:"text",text:t},600+t.length*10);
    setPhase("q"); setQIdx(0); setAns({});
    await send({type:"question",q:s.questions[0]},500);
  };

  const onAnswer = async(opt,qi,mid) => { mark(mid); say(opt.label);
    const na = {...ans,[scenario.questions[qi].id]:opt.id}; setAns(na);
    const next = qi+1;
    if(next < scenario.questions.length){
      const bridge = next===1 ? pick(TRANSITIONS.after_q1) : pick(TRANSITIONS.after_q2);
      await send({type:"text",text:bridge},400+bridge.length*8);
      setQIdx(next);
      await send({type:"question",q:scenario.questions[next]},500);
    } else {
      setPhase("rec");
      await send({type:"text",text:pick(TRANSITIONS.before_rec)},600);
      await send({type:"recommendation",rec:scenario.getRec(na)},800);
    }
  };

  const onHuman = async() => { say("أبغى أتكلم مع شخص من المركز"); setPhase("fallback");
    await send({type:"text",text:"طبعاً! تقدر تتواصل مع فريقنا مباشرة:"},400);
    await send({type:"fallback"},300);
  };

  const onRestart = async() => {
    setMsgs([]); setScenario(null); setQIdx(0); setAns({}); setClicked({});
    q.current=Promise.resolve(); setPhase("init");
    await send({type:"text",text:"أهلاً بك من جديد 👋"},400);
    await send({type:"text",text:"بس قبل نبدأ — تنبيه بسيط:"},600);
    await send({type:"disclaimer"},400);
    setPhase("disclaimer");
  };

  return (
    <div style={S.wrap}>
      <div style={S.header}><div style={S.hRow}>
        <div style={S.hLeft}><span style={{fontSize:28}}>🌿</span><div><div style={S.hTitle}>مركز الرفاه</div><div style={S.hSub}>المساعد الذكي</div></div></div>
        <div style={S.hStatus}><span style={S.dot}/><span style={{color:"rgba(255,255,255,.8)",fontSize:12}}>متاح</span></div>
      </div></div>

      <div style={S.chat}>
        {msgs.map(m => <Bubble key={m.id} m={m} phase={phase} active={active} onDisclaimer={onDisclaimer} onReturning={onReturning} onScenario={onScenario} onAnswer={onAnswer} onRestart={onRestart} qIdx={qIdx}/>)}
        {typing && <div style={S.typRow}><div style={S.typBub}><span style={S.d1}>●</span><span style={S.d2}>●</span><span style={S.d3}>●</span></div></div>}
        <div ref={endRef}/>
      </div>

      <div style={S.footer}>
        <button style={S.fBtn} onClick={onHuman}>📞 تحدث مع فريق المركز</button>
        {phase!=="init"&&phase!=="disclaimer"&&<button style={S.fRestart} onClick={onRestart}>🔄</button>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Bubble
// ═══════════════════════════════════════════════════════
function Bubble({m,phase,active,onDisclaimer,onReturning,onScenario,onAnswer,onRestart,qIdx}){
  const c=m.content; const ok=active(m.id);
  if(m.role==="user") return <div style={S.uRow}><div style={S.uBub}>{c.text}</div></div>;

  if(c.type==="text") return <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.bBub}>{c.text}</div></div>;

  if(c.type==="disclaimer") return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.disc}>
      <div style={S.discT}>⚖️ تنبيه مهم</div>
      <div style={S.discB}>هذه المحادثة لأغراض توجيهية فقط ولا تُعد تقييماً أو تشخيصاً نفسياً. للحصول على تقييم متخصص، يُرجى حجز جلسة مع أحد المختصين.</div>
      {ok&&phase==="disclaimer"&&<button style={S.discBtn} onClick={()=>onDisclaimer(m.id)}>فهمت، نكمل ✅</button>}
    </div></div>);

  if(c.type==="returning") return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.bBubA}>
      <div>هل سبق زرت مركز الرفاه قبل؟</div>
      {ok&&phase==="returning"&&<div style={S.oRow}>
        <button style={S.oBtn} onClick={()=>onReturning(true,m.id)}>نعم</button>
        <button style={S.oBtn} onClick={()=>onReturning(false,m.id)}>لا، أول مرة</button>
      </div>}
    </div></div>);

  if(c.type==="returning_info") return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.retC}>
      <div>تقدر تحجز مع مختصك مباشرة، أو أكمل هنا إذا تبغى تجرب مختص ثاني.</div>
      <a href="https://wellbeingsa.com/booking" target="_blank" rel="noopener noreferrer" style={S.bookD}>📅 احجز مع مختصك مباشرة</a>
    </div></div>);

  if(c.type==="scenarios") return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.scenW}>
      {ok&&phase==="scenarios"&&SCENARIOS.map(s=>(
        <button key={s.id} style={S.scenBtn} onClick={()=>onScenario(s,m.id)}>
          <span style={{fontSize:20,flexShrink:0}}>{s.icon}</span><span style={{flex:1,lineHeight:1.5}}>{s.title}</span>
        </button>))}
    </div></div>);

  if(c.type==="question"){ const qq=c.q; return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.qW}>
      <div style={S.qT}>{qq.text}</div>
      {ok&&phase==="q"&&<div style={S.qO}>{qq.options.map(o=>(
        <button key={o.id} style={S.aBtn} onClick={()=>onAnswer(o,qIdx,m.id)}>
          <span style={{fontSize:17,flexShrink:0}}>{o.icon}</span><span style={{flex:1,lineHeight:1.5}}>{o.label}</span>
        </button>))}</div>}
    </div></div>);}

  if(c.type==="recommendation"){ const r=c.rec;
    const ids=new Set([r.primary.id,...(r.alts||[]).map(a=>a.id)]);
    const rest=Object.values(SP).filter(s=>!ids.has(s.id));
    return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.recC}>
      <div style={S.recBadge}>⭐ الأنسب لاحتياجك</div>
      <div style={S.recH}><span style={{fontSize:30}}>{r.primary.avatar}</span><div><div style={S.recN}>{r.primary.name}</div><div style={S.recTi}>{r.primary.title}</div></div></div>
      <div style={S.recR}>{r.reason}</div>
      <div style={S.recM}><span style={S.recTag}>📋 {r.type}</span><span style={S.recTag}>⏱️ {r.dur}</span></div>
      {r.note&&<div style={S.recNote}>💡 {r.note}</div>}
      <a href={`https://wellbeingsa.com/booking?specialist=${r.primary.id}`} target="_blank" rel="noopener noreferrer" style={S.bookM}>احجز مع {r.primary.name.split(" ")[0]} الآن ←</a>
      {r.alts&&r.alts.length>0&&<><div style={S.altH}>مختصون مقترحون أيضاً:</div>
        {r.alts.map(a=><a key={a.id} href={`https://wellbeingsa.com/booking?specialist=${a.id}`} target="_blank" rel="noopener noreferrer" style={S.altR}>
          <span>{a.avatar}</span><div style={{flex:1}}><div style={S.altN}>{a.name}</div><div style={S.altS}>{a.title}</div></div><span style={{color:"#95d5b2"}}>←</span>
        </a>)}</>}
      <div style={S.rstDiv}/>
      <div style={S.rstT}>👥 بقية فريق المركز</div>
      <div style={S.rstSub}>تقدر تحجز مع أي مختص حسب تفضيلك</div>
      <div style={S.rstG}>{rest.map(sp=>(
        <a key={sp.id} href={`https://wellbeingsa.com/booking?specialist=${sp.id}`} target="_blank" rel="noopener noreferrer" style={S.spC}>
          <span style={{fontSize:20,flexShrink:0}}>{sp.avatar}</span>
          <div style={{flex:1}}><div style={S.spN}>{sp.name}</div><div style={S.spTi}>{sp.title}</div><div style={S.spTy}>{sp.types.join(" · ")}</div></div>
        </a>))}</div>
      <button style={S.smR} onClick={onRestart}>🔄 بداية جديدة</button>
    </div></div>);}

  if(c.type==="info") return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.infoC}>
      <div style={S.infoT}>📍 {INFO.location}</div>
      <div style={S.infoL}>📞 {INFO.phone}</div><div style={S.infoL}>✉️ {INFO.email}</div>
      <div style={S.infoL}>🌐 {INFO.web}</div><div style={S.infoL}>🕐 {INFO.hours}</div>
      <div style={S.infoDv}/>
      <div style={S.infoSub}>💰 الأسعار (ريال)</div>
      {INFO.prices.map((p,i)=><div key={i} style={S.pRow}><span>{p.t}</span><span style={S.pVal}>{p.p}</span></div>)}
      <div style={S.infoSm}>* تختلف حسب المختص. يُضاف 15% ضريبة.</div>
      <a href="https://wellbeingsa.com/booking" target="_blank" rel="noopener noreferrer" style={S.bookM}>احجز موعدك ←</a>
      <button style={S.smR} onClick={onRestart}>🔄 أسأل عن شي ثاني</button>
    </div></div>);

  if(c.type==="fallback") return(
    <div style={S.bRow}><div style={S.bAv}>🌿</div><div style={S.fallC}>
      <a href={`tel:${INFO.phone}`} style={S.fallP}>📞 {INFO.phone}</a>
      <div style={S.fallH}>🕐 {INFO.hours}</div>
      <div style={S.fallN}>خارج ساعات العمل؟ سنتواصل معك في أول يوم عمل.</div>
      <button style={S.smR} onClick={onRestart}>🔄 العودة</button>
    </div></div>);

  if(c.type==="crisis") return(
    <div style={S.bRow}><div style={S.bAv}>❤️</div><div style={S.crC}>
      <div style={S.crT}>سلامتك أهم شي عندنا ❤️</div>
      <div style={S.crB}>إذا كنت تمر بوقت صعب، تواصل الآن:</div>
      <a href="tel:920033360" style={S.crBtn}>📞 خط مساندة: 920033360</a>
      <a href="tel:911" style={S.crBtn}>📞 الطوارئ: 911</a>
      <div style={S.crF}>فريقنا أيضاً جاهز لمساعدتك.</div>
      <a href={`tel:${INFO.phone}`} style={S.crCenter}>اتصل بالمركز: {INFO.phone}</a>
    </div></div>);

  return null;
}

// ═══════════════════════════════════════════════════════
// Styles
// ═══════════════════════════════════════════════════════
const S = {
  wrap:{direction:"rtl",fontFamily:"'Noto Sans Arabic',Tahoma,sans-serif",maxWidth:480,margin:"0 auto",height:"100vh",display:"flex",flexDirection:"column",background:"linear-gradient(180deg,#f0f7f4,#e8f5e9)"},
  header:{background:"linear-gradient(135deg,#2d6a4f,#40916c)",padding:"16px 20px",borderRadius:"0 0 20px 20px",boxShadow:"0 4px 20px rgba(45,106,79,.2)",flexShrink:0,zIndex:10},
  hRow:{display:"flex",justifyContent:"space-between",alignItems:"center"},
  hLeft:{display:"flex",alignItems:"center",gap:12},
  hTitle:{color:"#fff",fontSize:18,fontWeight:700},
  hSub:{color:"rgba(255,255,255,.7)",fontSize:12},
  hStatus:{display:"flex",alignItems:"center",gap:6},
  dot:{width:8,height:8,borderRadius:"50%",background:"#52b788",display:"inline-block",boxShadow:"0 0 6px rgba(82,183,136,.6)",animation:"pulse 2s infinite"},
  chat:{flex:1,overflowY:"auto",padding:"16px 12px",display:"flex",flexDirection:"column",gap:10},
  footer:{padding:"10px 16px",background:"#fff",borderTop:"1px solid #e8f5e9",display:"flex",gap:8,flexShrink:0},
  fBtn:{flex:1,background:"#f0f7f4",border:"1.5px solid #95d5b2",borderRadius:10,padding:10,fontSize:13,color:"#2d6a4f",cursor:"pointer",fontWeight:600,fontFamily:"inherit"},
  fRestart:{background:"transparent",border:"1.5px solid #d8f3dc",borderRadius:10,padding:"10px 14px",fontSize:15,color:"#95d5b2",cursor:"pointer",fontFamily:"inherit"},
  bRow:{display:"flex",gap:8,alignItems:"flex-start",animation:"fadeIn .35s ease"},
  uRow:{display:"flex",flexDirection:"row-reverse",animation:"fadeIn .2s ease"},
  bAv:{width:32,height:32,borderRadius:"50%",background:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0,boxShadow:"0 2px 8px rgba(0,0,0,.08)"},
  bBub:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:"11px 15px",maxWidth:"82%",fontSize:14,lineHeight:1.75,color:"#1b4332",boxShadow:"0 1px 4px rgba(0,0,0,.05)"},
  bBubA:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:"12px 15px",maxWidth:"85%",fontSize:14,lineHeight:1.7,color:"#1b4332",boxShadow:"0 1px 4px rgba(0,0,0,.05)"},
  uBub:{background:"linear-gradient(135deg,#2d6a4f,#40916c)",color:"#fff",borderRadius:"16px 4px 16px 16px",padding:"10px 16px",maxWidth:"78%",fontSize:14,lineHeight:1.6,boxShadow:"0 2px 8px rgba(45,106,79,.2)"},
  typRow:{display:"flex",gap:8,alignItems:"flex-start",paddingRight:40},
  typBub:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:"10px 16px",display:"flex",gap:5,boxShadow:"0 1px 4px rgba(0,0,0,.06)"},
  d1:{color:"#95d5b2",fontSize:11,animation:"bounce 1.4s infinite 0s"},
  d2:{color:"#95d5b2",fontSize:11,animation:"bounce 1.4s infinite .2s"},
  d3:{color:"#95d5b2",fontSize:11,animation:"bounce 1.4s infinite .4s"},
  disc:{background:"linear-gradient(135deg,#fefae0,#faedcd)",borderRadius:"4px 16px 16px 16px",padding:16,maxWidth:"88%",border:"1px solid #dda15e"},
  discT:{fontSize:14,fontWeight:700,color:"#bc6c25",marginBottom:6},
  discB:{fontSize:13,color:"#606c38",lineHeight:1.8,marginBottom:12},
  discBtn:{background:"#606c38",color:"#fff",border:"none",borderRadius:10,padding:"10px 20px",fontSize:14,fontWeight:600,cursor:"pointer",width:"100%",fontFamily:"inherit"},
  oRow:{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"},
  oBtn:{background:"#f0f7f4",border:"1.5px solid #95d5b2",borderRadius:10,padding:"8px 18px",fontSize:13,color:"#1b4332",cursor:"pointer",fontFamily:"inherit",fontWeight:500},
  retC:{background:"linear-gradient(135deg,#d8f3dc,#b7e4c7)",borderRadius:"4px 16px 16px 16px",padding:16,maxWidth:"88%",fontSize:13,lineHeight:1.7,color:"#2d6a4f"},
  bookD:{display:"block",textAlign:"center",background:"#2d6a4f",color:"#fff",borderRadius:10,padding:10,fontSize:14,fontWeight:600,textDecoration:"none",marginTop:10},
  scenW:{display:"flex",flexDirection:"column",gap:5,maxWidth:"92%"},
  scenBtn:{display:"flex",alignItems:"center",gap:10,background:"#fff",border:"1.5px solid #d8f3dc",borderRadius:12,padding:"11px 14px",cursor:"pointer",textAlign:"right",fontFamily:"inherit",fontSize:13,color:"#1b4332",fontWeight:500,transition:"all .15s"},
  qW:{maxWidth:"90%"},
  qT:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:"12px 15px",fontSize:14,lineHeight:1.7,color:"#1b4332",fontWeight:600,boxShadow:"0 1px 4px rgba(0,0,0,.05)",marginBottom:8},
  qO:{display:"flex",flexDirection:"column",gap:5,animation:"fadeIn .3s ease"},
  aBtn:{display:"flex",alignItems:"center",gap:10,background:"#fff",border:"1.5px solid #d8f3dc",borderRadius:12,padding:"10px 14px",cursor:"pointer",textAlign:"right",fontFamily:"inherit",fontSize:13,color:"#2d6a4f",transition:"all .15s"},
  recC:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:"18px 16px",maxWidth:"92%",boxShadow:"0 4px 16px rgba(45,106,79,.12)",border:"1.5px solid #95d5b2"},
  recBadge:{fontSize:12,fontWeight:600,color:"#bc6c25",background:"#fefae0",display:"inline-block",padding:"3px 10px",borderRadius:6,marginBottom:10},
  recH:{display:"flex",alignItems:"center",gap:12,marginBottom:12,paddingBottom:12,borderBottom:"1px solid #e8f5e9"},
  recN:{fontSize:16,fontWeight:700,color:"#1b4332"},
  recTi:{fontSize:12,color:"#52796f"},
  recR:{fontSize:13,color:"#2d6a4f",lineHeight:1.8,marginBottom:12,padding:"8px 12px",background:"#f0f7f4",borderRadius:8},
  recM:{display:"flex",gap:12,marginBottom:12},
  recTag:{fontSize:12,color:"#52796f",background:"#e8f5e9",padding:"4px 10px",borderRadius:6},
  recNote:{fontSize:12,color:"#bc6c25",background:"#fefae0",padding:"8px 12px",borderRadius:8,marginBottom:12,lineHeight:1.6},
  bookM:{display:"block",textAlign:"center",background:"linear-gradient(135deg,#2d6a4f,#40916c)",color:"#fff",borderRadius:12,padding:12,fontSize:15,fontWeight:700,textDecoration:"none",marginBottom:12,boxShadow:"0 4px 12px rgba(45,106,79,.3)"},
  altH:{fontSize:13,fontWeight:600,color:"#2d6a4f",marginBottom:8,paddingTop:8,borderTop:"1px solid #e8f5e9"},
  altR:{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:8,background:"#f0f7f4",marginBottom:4,textDecoration:"none"},
  altN:{fontSize:13,fontWeight:600,color:"#1b4332"},
  altS:{fontSize:11,color:"#52796f"},
  rstDiv:{height:1,background:"linear-gradient(to left,transparent,#95d5b2,transparent)",margin:"14px 0"},
  rstT:{fontSize:14,fontWeight:700,color:"#1b4332",marginBottom:3},
  rstSub:{fontSize:11,color:"#52796f",marginBottom:10},
  rstG:{display:"flex",flexDirection:"column",gap:4},
  spC:{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:"#fafffe",border:"1px solid #e8f5e9",borderRadius:10,textDecoration:"none"},
  spN:{fontSize:13,fontWeight:600,color:"#1b4332"},
  spTi:{fontSize:11,color:"#52796f"},
  spTy:{fontSize:10,color:"#95d5b2",marginTop:1},
  smR:{background:"transparent",border:"none",color:"#95d5b2",fontSize:12,cursor:"pointer",paddingTop:10,fontFamily:"inherit"},
  infoC:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:"18px 16px",maxWidth:"90%",boxShadow:"0 2px 10px rgba(0,0,0,.06)"},
  infoT:{fontSize:15,fontWeight:700,color:"#1b4332",marginBottom:8},
  infoL:{fontSize:13,color:"#2d6a4f",padding:"3px 0",lineHeight:1.6},
  infoDv:{height:1,background:"#e8f5e9",margin:"10px 0"},
  infoSub:{fontSize:14,fontWeight:700,color:"#1b4332",marginBottom:6},
  pRow:{display:"flex",justifyContent:"space-between",fontSize:12,color:"#2d6a4f",padding:"5px 0",borderBottom:"1px solid #f0f7f4"},
  pVal:{fontWeight:600,color:"#1b4332"},
  infoSm:{fontSize:11,color:"#95a5a0",marginTop:6,marginBottom:10,lineHeight:1.5},
  fallC:{background:"#fff",borderRadius:"4px 16px 16px 16px",padding:16,maxWidth:"88%"},
  fallP:{display:"block",textAlign:"center",background:"#2d6a4f",color:"#fff",borderRadius:10,padding:12,fontSize:16,fontWeight:700,textDecoration:"none",marginBottom:8},
  fallH:{fontSize:12,color:"#52796f",textAlign:"center",marginBottom:4},
  fallN:{fontSize:11,color:"#95a5a0",textAlign:"center",marginBottom:6},
  crC:{background:"linear-gradient(135deg,#fff1f1,#ffe0e0)",borderRadius:"4px 16px 16px 16px",padding:"18px 16px",maxWidth:"90%",border:"2px solid #e76f6f"},
  crT:{fontSize:17,fontWeight:700,color:"#c62828",marginBottom:6},
  crB:{fontSize:14,color:"#5d4037",lineHeight:1.7,marginBottom:10},
  crBtn:{display:"block",textAlign:"center",background:"#c62828",color:"#fff",borderRadius:10,padding:12,fontSize:15,fontWeight:700,textDecoration:"none",marginBottom:6},
  crF:{fontSize:13,color:"#5d4037",lineHeight:1.7,marginBottom:6},
  crCenter:{display:"block",textAlign:"center",background:"#fff",color:"#c62828",border:"2px solid #c62828",borderRadius:10,padding:10,fontSize:14,fontWeight:600,textDecoration:"none"}
};

if(typeof document!=="undefined"){const el=document.createElement("style");el.textContent=`
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap');
@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
button:hover{filter:brightness(.95);transform:scale(1.01)}button:active{transform:scale(.98)}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#95d5b2;border-radius:4px}
@media(max-width:480px){::-webkit-scrollbar{display:none}}
`;document.head.appendChild(el);}
