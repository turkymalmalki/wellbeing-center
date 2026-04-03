import { useState } from "react";
const font = `'Noto Kufi Arabic','Tajawal',sans-serif`;
const t={bg:"#070a0d",card:"#0c1118",cardAlt:"#121a24",accent:"#06b6d4",accentDim:"#0891b2",accentGlow:"rgba(6,182,212,0.08)",green:"#22c55e",greenDim:"rgba(34,197,94,0.1)",orange:"#f59e0b",orangeDim:"rgba(245,158,11,0.1)",red:"#ef4444",redDim:"rgba(239,68,68,0.1)",purple:"#a78bfa",purpleDim:"rgba(167,139,250,0.1)",blue:"#3b82f6",blueDim:"rgba(59,130,246,0.1)",gold:"#eab308",text:"#e2e8f0",textDim:"#64748b",border:"#1e293b",inputBg:"#0f1520"};
const ICD10=[{code:"F32.0",en:"Mild depressive episode",ar:"نوبة اكتئاب خفيفة"},{code:"F32.1",en:"Moderate depressive episode",ar:"نوبة اكتئاب متوسطة"},{code:"F32.2",en:"Severe depressive episode",ar:"نوبة اكتئاب شديدة"},{code:"F33.1",en:"Recurrent depressive disorder, moderate",ar:"اضطراب اكتئابي متكرر"},{code:"F41.0",en:"Panic disorder",ar:"اضطراب الهلع"},{code:"F41.1",en:"Generalized anxiety disorder",ar:"اضطراب القلق العام"},{code:"F41.2",en:"Mixed anxiety and depressive disorder",ar:"اضطراب مختلط قلق واكتئاب"},{code:"F40.1",en:"Social phobia",ar:"الرهاب الاجتماعي"},{code:"F43.1",en:"PTSD",ar:"اضطراب ما بعد الصدمة"},{code:"F43.2",en:"Adjustment disorder",ar:"اضطراب التكيّف"},{code:"F42",en:"OCD",ar:"الوسواس القهري"},{code:"F60.3",en:"Borderline personality disorder",ar:"اضطراب الشخصية الحدية"},{code:"F90.0",en:"ADHD, inattentive",ar:"تشتت الانتباه"},{code:"F90.1",en:"ADHD, hyperactive",ar:"فرط الحركة"},{code:"F51.0",en:"Insomnia",ar:"الأرق"},{code:"Z63.0",en:"Relationship distress",ar:"مشاكل زوجية"},{code:"Z73.0",en:"Burnout",ar:"الاحتراق الوظيفي"},{code:"R45.8",en:"Other emotional symptoms",ar:"أعراض عاطفية أخرى"}];
const MSE={appearance:["مرتب ومهندم","مقبول","غير مهتم بالمظهر","متعب"],behavior:["متعاون","متحفظ","قلق","عدائي","منسحب","مضطرب حركياً"],speech:["طبيعي","بطيء","سريع","هادئ جداً","متردد"],mood:["طبيعي","حزين","قلق","غاضب","متقلب","لا مبالي"],affect:["متناسق","مسطح","محدود","متقلب","غير متناسق"],thought_process:["منظم","ظرفي","مشتت","متشعب","متسارع"],thought_content:["طبيعي","أفكار سلبية عن الذات","وسواسية","اضطهادية"],suicidal:["لا توجد أفكار انتحارية","أفكار سلبية عامة بدون خطة","أفكار انتحارية بدون خطة","أفكار مع خطة"],self_harm:["لا يوجد","سابق — توقف","حالي"],cognition:["سليم","ضعف تركيز","ضعف ذاكرة","تشوش"],insight:["جيد","جزئي","ضعيف"],judgment:["جيد","محدود","ضعيف"]};
const SESSION_TYPES=["تقييم أولي شامل","تقييم نفسي معمّق","جلسة متابعة (Progress Note)","جلسة أزمة","جلسة إغلاق","جلسة زوجية","جلسة أسرية","متابعة دوائية","تقييم مراهقين","إعادة تقييم"];
const APPROACHES=["CBT","DBT","EMDR","ACT","Psychodynamic","العلاج الأسري النسقي","العلاج الوجودي","العلاج بالتعرض","MI","Schema Therapy","أخرى"];
const MSE_LABELS={appearance:"المظهر",behavior:"السلوك",speech:"الكلام",mood:"المزاج",affect:"الوجدان",thought_process:"مسار التفكير",thought_content:"محتوى التفكير",suicidal:"الأفكار الانتحارية",self_harm:"إيذاء الذات",cognition:"الوظائف المعرفية",insight:"الاستبصار",judgment:"الحُكم"};

function calcScore(n){let s=0;if(n.sessionType)s+=10;if(n.mseCount>=8)s+=15;if(n.patientWords?.length>10)s+=10;if(n.subjective?.length>20)s+=15;if(n.objective?.length>20)s+=15;if(n.assessment?.length>20)s+=10;if(n.plan?.length>10)s+=10;if(n.nextWeek?.length>5)s+=10;if(n.riskDone)s+=5;return Math.min(s,100);}

const patients=[
  {id:"P-0001",name:"أحمد محمد العتيبي",age:32,gender:"ذكر",status:"نشط",risk:"منخفض",therapist:"تركي المالكي",sessions:12,approach:"CBT",
    diagnoses:[{code:"F41.1",en:"Generalized anxiety disorder",ar:"اضطراب القلق العام"}],
    intake:{complaint:"قلق مستمر وصعوبة في النوم",description:"أعاني من قلق يومي يؤثر على تركيزي في العمل. بدأ من 6 شهور بعد ترقية.",history:"لا",familyHx:"الأم — اكتئاب",sleep:"4-5 ساعات",appetite:"طبيعية",expectations:"أتعلم أتحكم بالقلق"},
    formulation:"أحمد يعاني من اضطراب القلق العام المرتبط بضغوط العمل بعد ترقية. العوامل المحافظة: أفكار كارثية + قلة النوم. نقاط القوة: دافعية عالية + دعم أسري.",
    goals:[{g:"تقليل أعراض القلق",o:["تعلم 3 تقنيات استرخاء خلال 4 أسابيع","تقليل GAD-7 من 15 إلى أقل من 10"]},{g:"تحسين النوم",o:["تطبيق Sleep Hygiene خلال أسبوعين","الوصول لـ 6+ ساعات"]},{g:"إدارة ضغوط العمل",o:["تحديد 3 محفزات","تطوير خطة إدارة ضغوط"]}],
    meds:[],emergency:{name:"سعد العتيبي",phone:"0559998877",relation:"أخ"}},
  {id:"P-0003",name:"نورة عبدالله الدوسري",age:35,gender:"أنثى",status:"نشط",risk:"عالي",therapist:"تركي المالكي",sessions:24,approach:"CBT",
    diagnoses:[{code:"F32.1",en:"Moderate depressive episode",ar:"نوبة اكتئاب متوسطة"},{code:"F43.2",en:"Adjustment disorder",ar:"اضطراب التكيّف"}],
    intake:{complaint:"صعوبة التعامل مع آثار الطلاق وضغوط الحضانة",description:"بعد الطلاق قبل سنة ونص أعاني من حزن شديد. المسؤولية عن 3 أطفال تزيد الضغط. أحياناً أشعر إني ما أقدر أكمل.",history:"اكتئاب 2024",familyHx:"لا",sleep:"3-4 ساعات متقطع",appetite:"ضعيفة",expectations:"أتعامل مع الوضع بدون ما أنهار"},
    formulation:"نورة تعاني من اكتئاب + اضطراب تكيّف مرتبط بالطلاق. العوامل المحافظة: عزلة + أفكار سلبية + قلة نوم. نقاط القوة: دافعية + ارتباط بأطفالها.",
    goals:[{g:"تقليل أعراض الاكتئاب",o:["تقليل PHQ-9 من 18 إلى <10","استعادة نشاط واحد ممتع"]},{g:"مهارات التأقلم",o:["روتين يومي ثابت","3 تقنيات لإدارة الأفكار السلبية"]},{g:"تعزيز الدعم",o:["تحديد 2-3 أشخاص داعمين","نشاط اجتماعي أسبوعي"]}],
    meds:[{name:"فلوكستين",dose:"20mg",by:"د. فهد الشهري",status:"مستمر",review:"2026-06-01"},{name:"كويتيابين",dose:"25mg",by:"د. فهد الشهري",status:"مستمر",review:"2026-06-01"}],
    emergency:{name:"عائشة الدوسري",phone:"0551234567",relation:"أم"}},
];

const tasks=[
  {id:1,type:"📝",text:"ملاحظات جلسة أحمد (أمس) — لم تُكتب",urgent:true,pid:"P-0001",when:"اليوم"},
  {id:2,type:"✅",text:"نورة أكملت واجب (سجل الأفكار)",urgent:false,pid:"P-0003",when:"مراجعة"},
  {id:3,type:"💬",text:"رسالة من أحمد العتيبي",urgent:false,pid:"P-0001",when:"الرد"},
  {id:4,type:"💊",text:"مراجعة دواء نورة — يونيو",urgent:false,pid:"P-0003",when:"شهرين"},
  {id:5,type:"📊",text:"مراجعة خطة أحمد — الجلسة 6",urgent:true,pid:"P-0001",when:"القادمة"},
  {id:6,type:"⚠️",text:"نورة — خطورة عالية — تأكد من المتابعة",urgent:true,pid:"P-0003",when:"عاجل"},
];

export default function ClinicalFiles(){
  const [tab,setTab]=useState("tasks");
  const [sel,setSel]=useState(null);
  const [view,setView]=useState("overview");
  const [showNote,setShowNote]=useState(false);
  const [icdQ,setIcdQ]=useState("");
  const [mseSelections,setMseSelections]=useState({});
  const [noteForm,setNoteForm]=useState({sessionType:"",approach:"",patientWords:"",subjective:"",objective:"",assessment:"",plan:"",nextWeek:"",riskUpdate:"منخفض"});

  const mseCount=Object.keys(mseSelections).length;
  const noteScore=calcScore({...noteForm,mseCount,riskDone:true});
  const isProgress=noteForm.sessionType==="جلسة متابعة (Progress Note)";

  const mainTabs=[{id:"tasks",label:`المهام (${tasks.filter(x=>x.urgent).length})`,icon:"📋"},{id:"files",label:"الملفات",icon:"📁"}];
  const subTabs=[{id:"overview",label:"نظرة عامة"},{id:"intake",label:"Intake"},{id:"mse",label:"MSE"},{id:"diagnosis",label:"التشخيص"},{id:"plan",label:"الخطة"},{id:"notes",label:"الملاحظات"},{id:"meds",label:"الأدوية"}];

  return(
    <div style={{direction:"rtl",fontFamily:font,background:t.bg,color:t.text,minHeight:"100vh",padding:20}}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;700;800&display=swap" rel="stylesheet"/>

      {/* Header */}
      <div style={{maxWidth:1100,margin:"0 auto 20px",display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:42,height:42,borderRadius:12,background:`linear-gradient(135deg,${t.accent},${t.accentDim})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:800,color:"#fff"}}>W</div>
        <div><div style={{fontWeight:800,fontSize:17}}>ملفات المراجعين — النسخة الإكلينيكية</div><div style={{fontSize:11,color:t.textDim}}>مركز الرفاه</div></div>
      </div>

      {/* Tabs */}
      <div style={{maxWidth:1100,margin:"0 auto 20px",display:"flex",gap:4,background:t.card,borderRadius:14,padding:4,border:`1px solid ${t.border}`}}>
        {mainTabs.map(x=><button key={x.id} onClick={()=>{setTab(x.id);setSel(null);}} style={{padding:"10px 16px",borderRadius:10,border:"none",background:tab===x.id?t.accentGlow:"transparent",color:tab===x.id?t.accent:t.textDim,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:font,borderBottom:tab===x.id?`2px solid ${t.accent}`:"2px solid transparent"}}>{x.icon} {x.label}</button>)}
      </div>

      <div style={{maxWidth:1100,margin:"0 auto"}}>

        {/* TASKS */}
        {tab==="tasks"&&!sel&&(
          <div>
            <div style={{fontSize:14,fontWeight:700,marginBottom:16}}>📋 مهامك اليوم</div>
            {tasks.sort((a,b)=>(b.urgent?1:0)-(a.urgent?1:0)).map(tk=>(
              <div key={tk.id} onClick={()=>{const p=patients.find(x=>x.id===tk.pid);if(p){setSel(p);setView("overview");setTab("files");}}} style={{background:tk.urgent?t.redDim:t.card,border:`1px solid ${tk.urgent?t.red+"33":t.border}`,borderRadius:12,padding:"14px 16px",marginBottom:8,cursor:"pointer",display:"flex",alignItems:"center",gap:12}}>
                <span style={{fontSize:20}}>{tk.type}</span>
                <div style={{flex:1,fontSize:13,fontWeight:600,color:tk.urgent?t.red:t.text}}>{tk.text}</div>
                <span style={{padding:"3px 10px",borderRadius:6,fontSize:10,fontWeight:600,background:tk.urgent?t.red+"22":t.accentGlow,color:tk.urgent?t.red:t.accent}}>{tk.when}</span>
              </div>
            ))}
          </div>
        )}

        {/* FILES */}
        {tab==="files"&&!sel&&(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:10}}>
            {patients.map(p=>(
              <div key={p.id} onClick={()=>{setSel(p);setView("overview");}} style={{background:t.card,border:`1px solid ${t.border}`,borderRadius:14,padding:16,cursor:"pointer",borderRight:`4px solid ${p.risk==="عالي"?t.red:p.risk==="متوسط"?t.orange:t.green}`}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <div><div style={{fontWeight:700,fontSize:15}}>{p.name}</div><div style={{fontSize:11,color:t.textDim}}>{p.id} • {p.gender} • {p.age} سنة</div></div>
                  <span style={{padding:"3px 8px",borderRadius:6,fontSize:10,fontWeight:600,background:p.risk==="عالي"?t.redDim:t.greenDim,color:p.risk==="عالي"?t.red:t.green}}>{p.risk}</span>
                </div>
                <div style={{fontSize:12,color:t.textDim,lineHeight:2}}>
                  <div>التشخيص: {p.diagnoses[0]?.ar}</div>
                  <div>الجلسات: {p.sessions} • {p.approach}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PATIENT DETAIL */}
        {sel&&(
          <div>
            {/* Back */}
            <button onClick={()=>setSel(null)} style={{marginBottom:16,padding:"6px 14px",borderRadius:8,border:`1px solid ${t.border}`,background:"transparent",color:t.textDim,fontSize:12,cursor:"pointer",fontFamily:font}}>← رجوع</button>

            {/* Header */}
            <div style={{background:t.card,border:`1px solid ${t.border}`,borderRadius:16,padding:18,marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{fontSize:18,fontWeight:800}}>{sel.name}</div>
                  <div style={{fontSize:12,color:t.textDim}}>{sel.id} • {sel.gender} • {sel.age} سنة • {sel.therapist}</div>
                  <div style={{fontSize:12,color:t.accent,marginTop:4}}>{sel.diagnoses.map(d=>`${d.code} ${d.ar}`).join(" | ")}</div>
                </div>
                <span style={{padding:"4px 12px",borderRadius:8,fontSize:12,fontWeight:700,background:sel.risk==="عالي"?t.redDim:t.greenDim,color:sel.risk==="عالي"?t.red:t.green,height:"fit-content"}}>{sel.risk}</span>
              </div>
              <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                {subTabs.map(st=><button key={st.id} onClick={()=>{setView(st.id);setShowNote(false);}} style={{padding:"5px 12px",borderRadius:7,fontSize:11,fontWeight:600,border:`1px solid ${view===st.id?t.accent:t.border}`,background:view===st.id?t.accentGlow:"transparent",color:view===st.id?t.accent:t.textDim,cursor:"pointer",fontFamily:font}}>{st.label}</button>)}
              </div>
            </div>

            {/* OVERVIEW */}
            {view==="overview"&&(<div>
              <Label text="صياغة الحالة (Case Formulation)"/>
              <div style={{background:t.cardAlt,borderRadius:12,padding:16,fontSize:13,lineHeight:2.2,marginBottom:16,border:`1px solid ${t.border}`}}>{sel.formulation}</div>
              <Label text="وصف المراجع بكلماته"/>
              <div style={{background:t.cardAlt,borderRadius:12,padding:16,fontSize:13,lineHeight:2,marginBottom:16,fontStyle:"italic",borderRight:`3px solid ${t.accent}`,color:t.text}}>"{sel.intake.description}"</div>
              {sel.risk==="عالي"&&<div style={{background:t.redDim,border:`1px solid ${t.red}33`,borderRadius:12,padding:14,marginBottom:16}}><div style={{fontSize:13,fontWeight:700,color:t.red}}>⚠️ جهة اتصال الطوارئ</div><div style={{fontSize:13,marginTop:4}}>{sel.emergency.name} — {sel.emergency.phone} ({sel.emergency.relation})</div></div>}
            </div>)}

            {/* INTAKE */}
            {view==="intake"&&(<div>
              <Label text="بيانات Intake Form ✅"/>
              {[{l:"الشكوى الرئيسية",v:sel.intake.complaint},{l:"وصف المشكلة",v:sel.intake.description},{l:"تشخيصات سابقة",v:sel.intake.history},{l:"تاريخ عائلي",v:sel.intake.familyHx},{l:"نمط النوم",v:sel.intake.sleep},{l:"الشهية",v:sel.intake.appetite},{l:"التوقعات",v:sel.intake.expectations}].map((x,i)=>(
                <div key={i} style={{background:t.cardAlt,borderRadius:10,padding:"10px 14px",marginBottom:6}}>
                  <div style={{fontSize:10,color:t.accent,fontWeight:600}}>{x.l}</div>
                  <div style={{fontSize:13,lineHeight:1.8}}>{x.v}</div>
                </div>
              ))}
            </div>)}

            {/* MSE */}
            {view==="mse"&&(<div>
              <Label text="فحص الحالة الذهنية (Mental Status Exam)"/>
              <div style={{fontSize:12,color:t.textDim,marginBottom:14}}>اضغط على الوصف المناسب لكل بند</div>
              {Object.entries(MSE).map(([key,opts])=>{const danger=key==="suicidal"||key==="self_harm";return(
                <div key={key} style={{marginBottom:12,background:danger?t.redDim:t.cardAlt,borderRadius:10,padding:"10px 14px",border:danger?`1px solid ${t.red}22`:"none"}}>
                  <div style={{fontSize:11,fontWeight:700,color:danger?t.red:t.accent,marginBottom:6}}>{MSE_LABELS[key]}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                    {opts.map((opt,i)=>{const selected=mseSelections[key]===opt;return(
                      <button key={i} onClick={()=>setMseSelections({...mseSelections,[key]:opt})} style={{padding:"4px 10px",borderRadius:6,fontSize:11,border:`1px solid ${selected?t.accent:t.border}`,background:selected?t.accentGlow:t.bg,color:selected?t.accent:t.textDim,cursor:"pointer",fontFamily:font}}>{opt}</button>
                    );})}
                  </div>
                </div>
              );})}
            </div>)}

            {/* DIAGNOSIS */}
            {view==="diagnosis"&&(<div>
              <Label text="التشخيص — ICD-10"/>
              {sel.diagnoses.map((d,i)=>(
                <div key={i} style={{background:t.cardAlt,borderRadius:12,padding:14,marginBottom:8,borderRight:`3px solid ${t.accent}`}}>
                  <div style={{fontSize:16,fontWeight:800,color:t.accent}}>{d.code}</div>
                  <div style={{fontSize:14,fontWeight:600,marginTop:4}}>{d.en}</div>
                  <div style={{fontSize:13,color:t.textDim}}>{d.ar}</div>
                </div>
              ))}
              <div style={{marginTop:16}}>
                <div style={{fontSize:12,fontWeight:700,marginBottom:8}}>+ إضافة تشخيص</div>
                <input value={icdQ} onChange={e=>setIcdQ(e.target.value)} placeholder="ابحث بالكود أو الاسم..." style={{width:"100%",padding:"9px 12px",borderRadius:10,border:`1px solid ${t.border}`,background:t.inputBg,color:t.text,fontSize:13,fontFamily:font,outline:"none",boxSizing:"border-box",marginBottom:8}}/>
                {icdQ&&<div style={{maxHeight:200,overflowY:"auto"}}>{ICD10.filter(c=>c.code.toLowerCase().includes(icdQ.toLowerCase())||c.en.toLowerCase().includes(icdQ.toLowerCase())||c.ar.includes(icdQ)).map(c=>(
                  <div key={c.code} style={{padding:"8px 12px",borderRadius:8,marginBottom:4,background:t.bg,border:`1px solid ${t.border}`,cursor:"pointer",fontSize:12}}>
                    <span style={{color:t.accent,fontWeight:700}}>{c.code}</span> — {c.en}<div style={{color:t.textDim,fontSize:11}}>{c.ar}</div>
                  </div>
                ))}</div>}
              </div>
            </div>)}

            {/* PLAN */}
            {view==="plan"&&(<div>
              <Label text="الخطة العلاجية"/>
              <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
                {[{l:"المنهج",v:sel.approach},{l:"الجلسات",v:sel.sessions},{l:"المراجعة",v:"كل 6 جلسات"}].map((x,i)=>(
                  <div key={i} style={{background:t.cardAlt,borderRadius:8,padding:"6px 12px"}}><div style={{fontSize:9,color:t.textDim}}>{x.l}</div><div style={{fontSize:13,fontWeight:700,color:t.accent}}>{x.v}</div></div>
                ))}
              </div>
              {sel.goals.map((goal,gi)=>(
                <div key={gi} style={{background:t.cardAlt,borderRadius:14,padding:16,marginBottom:10,borderRight:`3px solid ${t.accent}`}}>
                  <div style={{fontSize:14,fontWeight:700,color:t.accent,marginBottom:8}}>الهدف {gi+1}: {goal.g}</div>
                  {goal.o.map((obj,oi)=>(
                    <div key={oi} style={{padding:"8px 12px",borderRadius:8,marginBottom:4,background:t.bg,fontSize:13,display:"flex",gap:8}}><span style={{color:t.textDim}}>○</span>{obj}</div>
                  ))}
                </div>
              ))}
            </div>)}

            {/* NOTES */}
            {view==="notes"&&(<div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <Label text="ملاحظات الجلسات"/>
                <button onClick={()=>setShowNote(!showNote)} style={{padding:"6px 14px",borderRadius:8,border:"none",background:t.accent,color:"#fff",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:font}}>+ ملاحظة جديدة</button>
              </div>

              {showNote&&(<div style={{background:t.cardAlt,border:`1px solid ${t.accent}33`,borderRadius:16,padding:20,marginBottom:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                  <div style={{fontSize:15,fontWeight:800}}>{isProgress?"📝 Progress Note":"📝 ملاحظة جلسة"}</div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{width:60,height:6,background:t.bg,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${noteScore}%`,background:noteScore>=90?t.green:noteScore>=70?t.accent:t.orange,borderRadius:3}}/></div>
                    <span style={{fontSize:11,fontWeight:700,color:noteScore>=90?t.green:noteScore>=70?t.accent:t.orange}}>{noteScore}%</span>
                  </div>
                </div>

                {/* Type */}
                <div style={{fontSize:11,color:t.textDim,fontWeight:600,marginBottom:4}}>نوع الجلسة *</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:14}}>{SESSION_TYPES.map(tp=><button key={tp} onClick={()=>setNoteForm({...noteForm,sessionType:tp})} style={{padding:"5px 10px",borderRadius:7,fontSize:10,fontWeight:600,border:`1px solid ${noteForm.sessionType===tp?t.accent:t.border}`,background:noteForm.sessionType===tp?t.accentGlow:"transparent",color:noteForm.sessionType===tp?t.accent:t.textDim,cursor:"pointer",fontFamily:font}}>{tp}</button>)}</div>

                {/* Approach */}
                <div style={{fontSize:11,color:t.textDim,fontWeight:600,marginBottom:4}}>المنهج</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:14}}>{APPROACHES.map(ap=><button key={ap} onClick={()=>setNoteForm({...noteForm,approach:ap})} style={{padding:"5px 10px",borderRadius:7,fontSize:10,fontWeight:600,border:`1px solid ${noteForm.approach===ap?t.purple:t.border}`,background:noteForm.approach===ap?t.purpleDim:"transparent",color:noteForm.approach===ap?t.purple:t.textDim,cursor:"pointer",fontFamily:font}}>{ap}</button>)}</div>

                {/* Patient words */}
                <div style={{fontSize:11,color:t.textDim,fontWeight:600,marginBottom:4}}>كيف يصف المراجع المشكلة بكلماته</div>
                <textarea value={noteForm.patientWords} onChange={e=>setNoteForm({...noteForm,patientWords:e.target.value})} placeholder="بكلمات المراجع الحرفية..." rows={2} style={{...inpS,fontStyle:"italic",marginBottom:14}}/>

                {/* SOAP / Progress */}
                {isProgress?<>
                  <TF label="التقدم منذ الجلسة السابقة" val={noteForm.subjective} set={v=>setNoteForm({...noteForm,subjective:v})}/>
                  <TF label="التدخلات المستخدمة اليوم" val={noteForm.objective} set={v=>setNoteForm({...noteForm,objective:v})}/>
                  <TF label="استجابة المراجع" val={noteForm.assessment} set={v=>setNoteForm({...noteForm,assessment:v})}/>
                </>:<>
                  <TF label="S — ما أفاد به المراجع" val={noteForm.subjective} set={v=>setNoteForm({...noteForm,subjective:v})}/>
                  <TF label="O — ملاحظات المختص" val={noteForm.objective} set={v=>setNoteForm({...noteForm,objective:v})}/>
                  <TF label="A — التقييم" val={noteForm.assessment} set={v=>setNoteForm({...noteForm,assessment:v})}/>
                </>}
                <TF label="P — الخطة والتوصيات" val={noteForm.plan} set={v=>setNoteForm({...noteForm,plan:v})}/>

                {/* Next week */}
                <div style={{fontSize:11,color:t.gold,fontWeight:600,marginBottom:4}}>📅 الأسبوع القادم</div>
                <textarea value={noteForm.nextWeek} onChange={e=>setNoteForm({...noteForm,nextWeek:e.target.value})} placeholder="في الجلسة القادمة سنعمل على..." rows={2} style={{...inpS,borderColor:t.gold+"44",marginBottom:14}}/>

                {/* Risk */}
                <div style={{fontSize:11,color:t.textDim,fontWeight:600,marginBottom:4}}>مستوى الخطورة</div>
                <div style={{display:"flex",gap:6,marginBottom:16}}>
                  {["منخفض","متوسط","عالي"].map(lv=><button key={lv} onClick={()=>setNoteForm({...noteForm,riskUpdate:lv})} style={{flex:1,padding:"8px",borderRadius:8,fontSize:12,fontWeight:600,border:`1px solid ${noteForm.riskUpdate===lv?(lv==="عالي"?t.red:lv==="متوسط"?t.orange:t.green):t.border}`,background:noteForm.riskUpdate===lv?(lv==="عالي"?t.redDim:lv==="متوسط"?t.orangeDim:t.greenDim):"transparent",color:noteForm.riskUpdate===lv?(lv==="عالي"?t.red:lv==="متوسط"?t.orange:t.green):t.textDim,cursor:"pointer",fontFamily:font}}>{lv}</button>)}
                </div>

                {/* Score */}
                {noteScore>=90&&<div style={{background:t.greenDim,borderRadius:10,padding:10,marginBottom:14,textAlign:"center",fontSize:12,color:t.green}}>⭐ عمل ممتاز! الملاحظة مكتملة</div>}

                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>setShowNote(false)} style={{flex:1,padding:"10px",borderRadius:10,border:"none",background:t.accent,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:font}}>حفظ</button>
                  <button onClick={()=>setShowNote(false)} style={{padding:"10px 16px",borderRadius:10,border:`1px solid ${t.border}`,background:"transparent",color:t.textDim,fontSize:13,cursor:"pointer",fontFamily:font}}>إلغاء</button>
                </div>
              </div>)}

              {!showNote&&<div style={{textAlign:"center",padding:30,color:t.textDim}}>اضغط + لإضافة ملاحظة</div>}
            </div>)}

            {/* MEDS */}
            {view==="meds"&&(<div>
              <Label text="الأدوية النفسية 💊"/>
              {sel.meds.length===0?<div style={{textAlign:"center",padding:30,color:t.textDim}}>لا أدوية</div>:
              sel.meds.map((m,i)=>(
                <div key={i} style={{background:t.cardAlt,borderRadius:12,padding:14,marginBottom:8,borderRight:`3px solid ${t.green}`}}>
                  <div style={{fontWeight:700,fontSize:14}}>{m.name} — {m.dose}</div>
                  <div style={{fontSize:12,color:t.textDim,lineHeight:2,marginTop:4}}>
                    <div>الطبيب: {m.by}</div>
                    <div style={{color:t.orange,fontWeight:600}}>المراجعة: {m.review}</div>
                  </div>
                </div>
              ))}
            </div>)}
          </div>
        )}
      </div>

      <style>{`*{scrollbar-width:thin;scrollbar-color:${t.accentDim} transparent;}*::-webkit-scrollbar{width:4px;height:4px;}*::-webkit-scrollbar-thumb{background:${t.accentDim};border-radius:4px;}`}</style>
    </div>
  );
}

function Label({text}){return<div style={{fontSize:13,fontWeight:700,marginBottom:10,marginTop:16,color:"#e2e8f0",borderBottom:"1px solid #1e293b",paddingBottom:6}}>{text}</div>;}
function TF({label,val,set}){return<><div style={{fontSize:11,color:"#64748b",fontWeight:600,marginBottom:4}}>{label}</div><textarea value={val} onChange={e=>set(e.target.value)} rows={2} style={{...inpS,marginBottom:10}}/></>;}
const inpS={width:"100%",padding:"9px 12px",borderRadius:10,border:"1px solid #1e293b",background:"#0f1520",color:"#e2e8f0",fontSize:13,fontFamily:`'Noto Kufi Arabic','Tajawal',sans-serif`,outline:"none",direction:"rtl",boxSizing:"border-box",resize:"vertical"};
