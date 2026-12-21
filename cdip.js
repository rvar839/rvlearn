/* CDIP Top 100: read a definition, type the term.
   One hundred terms for the AHIMA CDIP exam, twenty per exam domain. Each list below is in rank order within its domain
   (most worth knowing first); the overall 1 to 100 ranking interleaves the domains by their share of the exam.
   History and the round in progress are kept in this browser's local storage (cd-stats, cd-run). */
(function(){
"use strict";

/* Domains: number, short name, full name, share of the exam (AHIMA range), weight used for the overall ranking. */
var DOMS=[
  {n:1,short:"Clinical Coding",name:"Clinical Coding Practice",share:"15–18%",w:.165},
  {n:2,short:"Education & Leadership",name:"Education & Leadership Development",share:"21–26%",w:.235},
  {n:3,short:"Record Review",name:"Record Review & Document Clarification",share:"27–33%",w:.30},
  {n:4,short:"Metrics & Statistics",name:"CDI Metrics & Statistics",share:"8–11%",w:.095},
  {n:5,short:"Compliance",name:"Compliance",share:"18–23%",w:.205}
];
/* term | other accepted answers (separated by ;) | definition. The definition never uses the term itself. */
var TERMS={
1:[
"Principal diagnosis|PDx;principal dx|The condition established after study to be chiefly responsible for occasioning the admission. It decides the DRG family.",
"MCC|Major Complication or Comorbidity;Major CC;major complication/comorbidity|A secondary diagnosis at the highest severity level. One is enough to put an MS-DRG in its top-paying tier.",
"MS-DRG|Medicare Severity Diagnosis Related Group;Medicare Severity DRG;MSDRG|Medicare's inpatient payment group: one per stay, assigned by a grouper from the principal diagnosis, procedures and severity tier.",
"CC|Complication or Comorbidity;complication/comorbidity|A secondary diagnosis that raises severity one step: it moves an MS-DRG to the middle tier, below the major level.",
"Secondary diagnosis|secondary diagnoses;other diagnosis;other diagnoses;additional diagnosis;additional diagnoses|A coexisting or later condition, reportable only if it was evaluated, treated, tested, extended the stay or increased nursing care.",
"POA indicator|POA;present on admission;present on admission indicator|The Y, N, U or W flag on each inpatient diagnosis showing whether it existed when the admission order was written.",
"Uncertain diagnosis|uncertain diagnoses;probable diagnosis;possible diagnosis;suspected diagnosis|A diagnosis still worded \"probable\", \"suspected\" or \"possible\" at discharge. Inpatient: coded as if confirmed. Outpatient: not coded.",
"Working DRG||The provisional DRG a CDI specialist assigns during the stay and updates at each review. It gives the expected length of stay and is not the one billed.",
"Coding Clinic|AHA Coding Clinic|The AHA's quarterly publication of official ICD-10 coding advice; the tiebreaker when CDI and coding disagree.",
"Cooperating Parties|four cooperating parties;the cooperating parties|The four organizations (AHA, AHIMA, CMS, NCHS) that approve the Official Guidelines for Coding and Reporting.",
"UHDDS|Uniform Hospital Discharge Data Set|The federal data set whose definitions of principal diagnosis, other diagnoses and principal procedure apply to inpatient stays only.",
"Relative weight|RW;DRG weight;DRG relative weight|The number on each DRG showing its resource intensity, where 1.0 is average; multiplied by the hospital base rate it gives the payment.",
"With convention|with;the with convention|The Alphabetic Index rule that presumes two conditions are related (diabetes and CKD) even when the provider did not link them, so no query is needed.",
"Complication of care|complication;complications of care;surgical complication|A condition caused by medical or surgical treatment. The provider must document the cause-and-effect link; occurring after surgery is not enough.",
"HAC|Hospital-Acquired Condition;hospital acquired conditions;HACs|A reasonably preventable harm, such as a stage 3 pressure ulcer, that cannot count as a CC or MCC for payment if it was not present on admission.",
"APR-DRG|All Patient Refined DRG;APRDRG;all patient refined diagnosis related group|The 3M grouping system, used by many Medicaid plans, that scores every case 1 to 4 for severity of illness and for risk of mortality.",
"HCC|Hierarchical Condition Category;hierarchical condition categories;HCCs|A diagnosis group used to set a Medicare Advantage risk score. Chronic conditions must be recaptured every calendar year or they drop off.",
"ICD-10-PCS|PCS;ICD10PCS;procedure coding system|The inpatient procedure code set: seven characters, each position with a fixed meaning, the third being the root operation.",
"Principal procedure||The procedure performed for definitive treatment, not for diagnosis or exploration; if several qualify, the one most related to the principal diagnosis.",
"Excludes1|Excludes 1;excludes one|The instructional note meaning \"not coded here\": the two conditions cannot be reported together."
],
2:[
"CDI|Clinical Documentation Integrity;clinical documentation improvement|The work of making the health record tell the patient's true, complete clinical story so the codes built from it are accurate. Payment is a by-product.",
"Physician advisor|physician champion;physician advisor/champion|A respected physician who promotes the program to peers and is the first escalation step when a provider ignores or disputes a query.",
"Escalation policy|escalation;chain of command;escalation process|The written ladder for an unanswered or disputed query: provider, then physician advisor, then department chair, then chief medical officer.",
"AHIMA practice briefs|practice brief;practice briefs;AHIMA practice brief|AHIMA's published statements of best practice. The exam expects facility CDI policies to be based on them.",
"Provider education|physician education;education|The fix for a recurring pattern: brief, specialty-specific teaching that uses the physician's own cases and query data.",
"Needs assessment|educational needs assessment;needs analysis|Finding the measured gap, from query trends, audits, denials and PEPPER, before choosing a teaching topic.",
"Reliable|reliability|The documentation criterion that fails when a treatment has no matching diagnosis, such as a transfusion with no anemia documented.",
"Precise|precision|The documentation criterion that fails when a note is vague, such as \"chest pain\" with no cause given.",
"Consistent|consistency|The documentation criterion that fails when two notes contradict each other.",
"Andragogy|adult learning;adult learning principles;adult learning theory|Malcolm Knowles's term for how grown-ups learn: they need to know why, bring experience, and want problem-centered, immediately relevant teaching.",
"Multidisciplinary collaboration|collaboration;interdisciplinary collaboration;multidisciplinary team|CDI working toward shared goals with coding, physicians, nursing, case management, quality, compliance and finance.",
"PDSA|Plan-Do-Study-Act;PDSA cycle;plan do study act cycle|The four-step improvement cycle: design a small change, try it, compare the results with the baseline, then adopt, adapt or abandon.",
"Steering committee|CDI steering committee|The cross-functional oversight group that sets CDI goals, reviews metrics, approves policies and sustains executive support.",
"Medical necessity||The requirement that a service be reasonable and needed to diagnose or treat this patient in this setting; without it a correctly coded claim is still denied.",
"Risk adjustment|risk adjusted;risk-adjustment|Statistically accounting for how sick patients were, using coded comorbidities, so that outcomes and payments can be compared fairly.",
"PSI|Patient Safety Indicator;patient safety indicators;PSIs|An AHRQ measure that flags potentially preventable complications from coded data; number 90 is the composite used in payment programs.",
"Case management|utilization review;UR;case manager;utilization management;case management/utilization review|The team that manages level of care, length of stay and discharge planning; CDI gives it the working DRG and GMLOS.",
"Value-Based Purchasing|VBP;hospital value-based purchasing;value based purchasing program|The Medicare program that adjusts hospital payment up or down on quality, safety, patient experience and efficiency.",
"Mission statement|mission;CDI mission statement|The written declaration of why the CDI program exists. Best practice centers it on accurate documentation; framing it around revenue is a compliance risk.",
"HRRP|Hospital Readmissions Reduction Program;readmissions reduction program|The Medicare program that penalizes hospitals for excess risk-adjusted 30-day returns to hospital."
],
3:[
"Query|provider query;physician query;queries|A communication to a provider asking them to clarify documentation in the health record. It asks; it never tells.",
"Clinical indicators|clinical indicator;indicators|The patient's own evidence (signs, symptoms, labs, imaging, medications, treatments) that every query must cite.",
"Leading query|leading;leading queries|A query that steers the provider to a particular answer: it offers one option, names an unsupported diagnosis, or mentions payment.",
"Compliant Query Practice brief|Guidelines for Achieving a Compliant Query Practice;compliant query practice;query practice brief;compliant query practice guidelines;compliant query brief|The joint AHIMA and ACDIS document (2013, updated 2022) that sets the industry standard for writing queries in every setting and for every payer.",
"Open-ended query|open ended;open-ended queries|The query format that lets the provider answer in their own words; lowest risk of leading.",
"Multiple-choice query|multiple choice;multiple-choice queries|The query format that lists clinically supported options and must include \"other\" and \"unable to determine\".",
"Yes/No query|yes no;yes or no query;yes/no queries|The query format allowed for POA status, cause and effect, conflicts, or specifying a documented diagnosis, but never to introduce a new diagnosis.",
"Clinical validation|clinical validation review|Checking whether a diagnosis the provider documented is actually supported by the patient's evidence; done by clinicians, not coders.",
"Concurrent review|concurrent;concurrent reviews|Reviewing the record while the patient is still in the hospital, when the provider remembers the case and can fix the record.",
"Attending physician|attending;the attending;attending provider|The provider to query when two providers' documentation conflicts, because they hold final responsibility for the patient's care.",
"Specificity|acuity;acuity and specificity;specificity and acuity|How exactly a diagnosis states its type, stage, cause, side and whether it is acute or chronic; the most common reason to query.",
"Linkage|cause and effect;causal relationship;cause and effect relationship|Provider wording such as \"due to\" or \"secondary to\" that connects two conditions. Coders cannot assume it unless the classification presumes it.",
"Retrospective query|retrospective;retrospective queries;pre-bill query;post-discharge query|A query sent after discharge but before the bill drops; the answer goes in an addendum.",
"Post-bill query|post bill;post-bill queries|A query sent after the claim was submitted, usually triggered by an audit or denial; it must follow rebilling policy.",
"Case prioritization|prioritization;case selection|Deciding which records to review first: symptom principal diagnoses, DRGs with no or one CC/MCC, long stays, mortalities.",
"Verbal query|verbal;verbal queries|A query asked in person or by phone; held to the same non-leading standard and documented per policy.",
"Unable to determine|clinically unable to determine;clinically undetermined;undetermined|The answer option, alongside \"other\", that a multiple-choice query must offer so the provider can respond freely; it counts as a valid response.",
"Sepsis-3|sepsis3;sepsis three|The 2016 definition: infection plus organ dysfunction, shown by a SOFA score rise of 2 or more. Payers often use it to deny.",
"KDIGO|KDIGO criteria|The criteria for acute kidney injury: creatinine up 0.3 mg/dL within 48 hours, or to 1.5 times baseline within 7 days.",
"Initial review|first review;initial CDI review|The first CDI look at a record, usually 24 to 48 hours after admission, when a working DRG is assigned and query opportunities are noted."
],
4:[
"Query rate||Queries issued divided by cases reviewed. Too high suggests over-querying; too low suggests missed opportunities.",
"Response rate|query response rate;provider response rate;physician response rate|Queries answered divided by queries issued. It measures provider engagement; programs aim for 90% or more.",
"Agreement rate|query agreement rate;agree rate;physician agreement rate|Queries agreed divided by queries answered. Near 100% is a warning sign for leading queries.",
"Review rate|coverage rate;review coverage rate;CDI review rate|Cases CDI looked at divided by cases eligible; how much of the population the program reaches.",
"Case Mix Index|CMI|Sum of DRG relative weights divided by number of discharges; the average acuity of a hospital's patients.",
"CC/MCC capture rate|capture rate;CC capture rate;MCC capture rate|Discharges with a complication or comorbidity, major or not, divided by total discharges. Far above peers invites audit; far below suggests under-documentation.",
"PEPPER|Program for Evaluating Payment Patterns Electronic Report|The free CMS report comparing a hospital's Medicare billing with its state, MAC jurisdiction and the nation in audit-prone target areas.",
"Outlier|PEPPER outlier;outliers|A hospital at or above the 80th percentile, or at or below the 20th, in a target area: a reason to audit, not proof of error.",
"Benchmarking|benchmark;benchmarks|Comparing results against a reference point: internally with your own history, or externally with like-for-like peer hospitals.",
"KPI|Key Performance Indicator;key performance indicators;KPIs|A metric tied directly to a program goal; the few of these shown together make up the dashboard.",
"Dashboard|CDI dashboard|One view of the program's few key metrics, trended over time for a defined audience.",
"Turnaround time|query turnaround time;TAT;response time|Average time from sending a query to receiving the provider's answer; 24 to 48 hours is a common concurrent target.",
"Productivity|CDI productivity|New and follow-up reviews completed per CDI professional per day; a staffing tool, not a quality measure.",
"Financial impact|DRG shift;financial impact of CDI|Change in relative weight from a clarification, multiplied by the hospital base rate. Never the only measure of success, and never tied to individual pay.",
"O/E ratio|observed to expected;observed to expected ratio;O/E;OE ratio;observed to expected mortality;O/E mortality|Actual outcomes divided by risk-adjusted predicted outcomes. Below 1.0 is better than predicted; documentation changes only the denominator.",
"GMLOS|Geometric Mean Length of Stay|The typical stay for a DRG with extreme cases dampened; published by CMS and used in the transfer payment policy.",
"Query audit|audit;query audits;CDI audit|A sampled check of queries for clinical indicators, non-leading wording, correct format and a documented answer.",
"DRG match rate|match rate;CDI coder match rate;CDI-coder DRG match rate|Cases where CDI's working DRG equals the coder's final DRG, divided by cases reconciled.",
"Denial rate||Claims refused by the payer divided by claims billed; its patterns show which diagnoses need stronger clinical validation.",
"Baseline|baseline measurement;baseline data|Performance measured before a change is made; without it improvement cannot be shown."
],
5:[
"False Claims Act|FCA;Lincoln Law|The 1863 federal law against knowingly submitting untrue bills to the government: triple damages plus a penalty for each one.",
"Ethical Standards for CDI Professionals|AHIMA ethical standards;ethical standards;CDI ethical standards;AHIMA ethical standards for CDI professionals;ethical standards for clinical documentation integrity professionals|AHIMA's code of conduct for anyone doing CDI work: support accurate records, query compliantly, refuse to misrepresent, report unethical practice.",
"Standards of Ethical Coding|AHIMA standards of ethical coding;ethical coding standards|AHIMA's code of conduct for anyone who assigns or influences codes: report only what the documentation supports, never to affect payment.",
"Non-compliant query|noncompliant query;non compliant;non-compliant queries|A query that leads, lacks clinical indicators, or mentions payment or quality scores; it must be corrected and used for staff education.",
"Second-level review|second level;secondary review;2nd level review|An extra pre-bill check by a senior CDI specialist or physician advisor, triggered by deaths, PSI or HAC cases, DRG mismatches or a single CC/MCC.",
"Upcoding|DRG creep;up-coding;upcoding/DRG creep|Reporting codes that show more severity or higher payment than the documentation supports; the main compliance risk for CDI.",
"OIG|Office of Inspector General;Office of the Inspector General|The HHS office that fights fraud, waste and abuse; it issues compliance guidance and can exclude providers from Medicare.",
"Clinical validation denial||A payer removing a documented diagnosis as clinically unsupported; appealed using the indicators in the record.",
"RAC|Recovery Audit Contractor;recovery auditor;recovery audit contractors|The contractor that reviews claims after payment for overpayments and underpayments and is paid a contingency fee on what it recovers.",
"Qui tam|whistleblower;qui tam provision;relator;whistleblower provision|The False Claims Act provision letting a private person sue on the government's behalf and share in the recovery.",
"MAC|Medicare Administrative Contractor|The regional contractor that processes a hospital's Medicare claims and decides the first level of appeal (redetermination).",
"Query retention|retention;retention policy;query retention policy|The policy stating whether queries are part of the legal health record or kept as business records; either way they stay retrievable for audit.",
"Copy-paste|cloning;copy and paste;cloned documentation;copy forward;cloned notes;copy/paste|Carrying text forward from an earlier note or another patient; it risks outdated information and billing for work not done.",
"Two-Midnight Rule|two midnight;2 midnight rule;two midnights rule|Medicare's benchmark for inpatient status: appropriate when the physician expects necessary hospital care to cross 12 a.m. twice and documents why.",
"Addendum|addenda;addendum to the record|New information added to an existing record entry, dated, timed and signed; where a query answer given after discharge goes.",
"CAC|Computer-Assisted Coding;computer assisted coding|Software that proposes codes from documentation; the coder accepts, edits or rejects and stays accountable.",
"NLP|Natural Language Processing|Software that reads free text to find clinical concepts, used to prioritize cases and suggest queries; a qualified human must validate its output.",
"QIO|Quality Improvement Organization;BFCC-QIO;quality improvement organizations|The CMS contractor for quality of care; it handles beneficiary complaints, discharge appeals and short-stay reviews. Formerly called a PRO.",
"OIG Work Plan|Work Plan;the work plan|The continuously updated publication listing what the federal health inspector general intends to audit.",
"Stark Law|Stark;physician self-referral law|The strict-liability law banning physician self-referral for designated services where a financial relationship exists."
]};

var LS_STATS="cd-stats",LS_RUN="cd-run",LS_SET="cd-set",LS_ORD="cd-order",AGAIN=4;
function norm(v){
  v=String(v==null?"":v).toLowerCase();
  if(v.normalize)v=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  v=v.replace(/&/g," and ").replace(/[.'’`"“”]/g,"").replace(/[-–—,\/()]/g," ").replace(/\s+/g," ").trim();
  return v.replace(/^(the|a|an) /,"");
}
var T={},ALL=[];
DOMS.forEach(function(d){
  d.keys=[];
  TERMS[d.n].forEach(function(row,i){
    var f=row.split("|"),t={key:f[0],name:f[0],dom:d,dr:i+1,def:f[2],acc:{},score:(i+1)/d.w};
    t.acc[norm(f[0])]=1;t.acc[norm(f[0]).replace(/ /g,"")]=1;
    (f[1]?f[1].split(";"):[]).forEach(function(a){t.acc[norm(a)]=1;});
    var words=f[0].split(/\s+/).length,letters=f[0].replace(/[^A-Za-z0-9]/g,"").length;
    t.hint=/^[A-Z0-9\/-]+$/.test(f[0])?"an abbreviation, "+letters+(/\d/.test(f[0])?" characters":" letters"):words===1?"one word":words+" words";
    T[t.key]=t;d.keys.push(t.key);ALL.push(t.key);
  });
});
ALL.sort(function(a,b){return T[a].score-T[b].score||T[b].dom.w-T[a].dom.w;});
ALL.forEach(function(k,i){T[k].rank=i+1;});
var SETS=[{id:"all",ic:"All",name:"All 100 terms",keys:ALL}].concat(DOMS.map(function(d){return {id:"d"+d.n,ic:"D"+d.n,name:d.short,keys:d.keys,dom:d};}));

function h(tag,attrs){
  var el=document.createElement(tag),i,k;
  if(attrs)for(k in attrs){
    if(k==="text")el.textContent=attrs[k];
    else if(k.slice(0,2)==="on")el.addEventListener(k.slice(2),attrs[k]);
    else if(attrs[k]!=null&&attrs[k]!==false)el.setAttribute(k,attrs[k]);
  }
  for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;el.appendChild(typeof c==="string"?document.createTextNode(c):c);}
  return el;
}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function count(o){return Object.keys(o).length;}

/* ---------- history and rounds (the same rules as World Countries) ---------- */
var stats={},runs={},set=SETS[0],view="play",phase="ask",typed="",last=null,clearArm=false,mixed=false;
try{
  var raw=JSON.parse(localStorage.getItem(LS_STATS)||"{}");
  Object.keys(raw||{}).forEach(function(k){
    var s=raw[k];
    if(T[k]&&s&&typeof s.h==="string"&&/^[01]{1,12}$/.test(s.h)&&isFinite(s.t)&&isFinite(s.m))stats[k]={h:s.h,t:+s.t,m:+s.m,w:typeof s.w==="string"?s.w.slice(0,40):""};
  });
}catch(e){}
try{
  var rr=JSON.parse(localStorage.getItem(LS_RUN)||"{}");
  SETS.forEach(function(st){
    var r=rr&&rr[st.id];if(!r||!Array.isArray(r.q)||!Array.isArray(r.d)||!Array.isArray(r.m))return;
    var ok={},out={queue:[],done:{},missed:{},start:+r.s||0,end:+r.e||0};
    st.keys.forEach(function(k){ok[k]=1;});
    r.d.forEach(function(k){if(ok[k]===1){out.done[k]=1;ok[k]=2;}});
    r.q.forEach(function(k){if(ok[k]===1){out.queue.push(k);ok[k]=2;}});
    r.m.forEach(function(k){if(ok[k])out.missed[k]=1;});
    st.keys.forEach(function(k){if(ok[k]===1)out.queue.push(k);});
    if(!out.queue.length&&!out.end)out.end=Date.now();
    runs[st.id]=out;
  });
}catch(e){}
try{var sv=localStorage.getItem(LS_SET);SETS.forEach(function(st){if(st.id===sv)set=st;});mixed=localStorage.getItem(LS_ORD)==="mixed";}catch(e){}
function saveStats(){try{localStorage.setItem(LS_STATS,JSON.stringify(stats));}catch(e){}}
function saveRuns(){
  var o={};
  Object.keys(runs).forEach(function(k){var r=runs[k];o[k]={q:r.queue,d:Object.keys(r.done),m:Object.keys(r.missed),s:r.start,e:r.end};});
  try{localStorage.setItem(LS_RUN,JSON.stringify(o));}catch(e){}
}
function fresh(){return {queue:mixed?shuffle(set.keys):set.keys.slice(),done:{},missed:{},start:0,end:0};}
function run(){return runs[set.id]||(runs[set.id]=fresh());}
function record(k,ok,wrong){
  var s=stats[k]||{h:"",t:0,m:0,w:""};
  stats[k]={h:(s.h+(ok?"1":"0")).slice(-12),t:s.t+1,m:s.m+(ok?0:1),w:ok?s.w:(wrong||"").slice(0,40)};
  saveStats();
}
function submit(val){
  var r=run(),k=r.queue[0];if(!k)return;
  var ok=!!T[k].acc[norm(val)];
  if(!r.start)r.start=Date.now();
  if(phase==="fix"){
    if(!ok)return false;
    r.queue.shift();r.queue.splice(Math.min(r.queue.length,AGAIN),0,k);
    phase="ask";typed="";last=null;saveRuns();render();return true;
  }
  var first=!r.missed[k];
  if(ok){
    if(first)record(k,true);
    r.done[k]=1;r.queue.shift();last={key:k};
    if(!r.queue.length)r.end=Date.now();
  }else{
    if(first)record(k,false,val);
    r.missed[k]=1;phase="fix";typed=String(val||"").trim().slice(0,60);last=null;
  }
  saveRuns();render();return true;
}
function restart(){runs[set.id]=fresh();phase="ask";typed="";last=null;saveRuns();render();}
function setSet(st){if(st===set&&view==="play")return;set=st;view="play";phase="ask";typed="";last=null;clearArm=false;try{localStorage.setItem(LS_SET,st.id);}catch(e){}render();}
function showStats(){view="stats";clearArm=false;render();}
function clearStats(){if(!clearArm){clearArm=true;render();return;}clearArm=false;stats={};saveStats();render();}
/* Ranked or shuffled order. Switching re-orders what is left of the round; a card you are correcting stays where it is. */
function toggleOrder(){
  mixed=!mixed;try{localStorage.setItem(LS_ORD,mixed?"mixed":"ranked");}catch(e){}
  var r=run(),head=phase==="fix"?r.queue.slice(0,1):[],rest=r.queue.slice(head.length),pos={};
  set.keys.forEach(function(k,i){pos[k]=i;});
  r.queue=head.concat(mixed?shuffle(rest):rest.sort(function(a,b){return pos[a]-pos[b];}));
  saveRuns();render();
}

/* ---------- screens ---------- */
var navEl=null,mainEl=null,isOpen=false;
function bar(name,stat){return h("div",{class:"bar"},h("div",{class:"name",text:name}),h("div",{class:"stat",text:stat}));}
function renderNav(){
  navEl.textContent="";
  SETS.forEach(function(st){
    var r=runs[st.id],d=r?count(r.done):0;
    navEl.appendChild(h("button",{class:"cat",type:"button","aria-pressed":st===set&&view==="play"?"true":"false",onclick:function(){setSet(st);}},
      h("span",{class:"ic",text:st.ic}),h("span",{class:"nm",text:st.name}),h("span",{class:"pr",text:d+" / "+st.keys.length})));
  });
  navEl.appendChild(h("button",{class:"cat an",type:"button","aria-pressed":view==="stats"?"true":"false",onclick:showStats},
    h("span",{class:"hm","aria-hidden":"true"}),h("span",{class:"nm",text:"Analytics"})));
  var on=navEl.querySelector('[aria-pressed="true"]');if(on&&on.scrollIntoView)on.scrollIntoView({block:"nearest",inline:"nearest"});
}
function render(){
  if(!isOpen)return;
  renderNav();
  var m=mainEl;m.textContent="";
  if(view==="stats"){renderStats(m);return;}
  var r=run(),total=set.keys.length,done=count(r.done),miss=count(r.missed),k=r.queue[0];
  m.appendChild(bar("CDIP · "+set.name,done+" / "+total+" done"+(miss?" · "+miss+" missed":"")));
  var mb=h("i");mb.style.width=(100*done/total)+"%";
  m.appendChild(h("div",{class:"smeter",role:"img","aria-label":done+" of "+total+" done"},mb));
  if(!k){
    var again=set.keys.filter(function(x){return r.missed[x];}),secs=Math.max(1,Math.round((r.end-r.start)/1000));
    m.appendChild(h("div",{class:"wdone"},
      h("div",{class:"prompt",text:"All "+total+" done!"}),
      h("div",{class:"answer",text:(total-again.length)+" on the first try"}),
      r.start?h("div",{class:"hint",text:secs>=60?Math.floor(secs/60)+" min "+(secs%60)+" s":secs+" s"}):null,
      again.length?h("div",{class:"wagain"},h("b",{text:"Needed another go: "}),again.join(" · ")):null));
    m.appendChild(h("div",{class:"actions one"},h("button",{class:"big yes",type:"button",text:"Go again",onclick:restart})));
    return;
  }
  var t=T[k],fix=phase==="fix";
  m.appendChild(fix?h("div",{class:"wfb bad",role:"status"},h("span",{class:"wans",text:t.name}),
      h("span",{class:"wsub",text:(typed?"You typed “"+typed+"”. ":"")+"Type the term to carry on."})):
    h("div",{class:"wfb"+(last?" ok":""),role:"status"},last?h("span",{class:"wok",text:"✓ "+T[last.key].name}):null,
      h("span",{class:"wsub",text:r.missed[k]?"Back again. Which term is this?":"Which term is this?"})));
  m.appendChild(h("div",{class:"ccard"},
    h("div",{class:"cmeta"},h("span",{class:"cdom d"+t.dom.n,text:"Domain "+t.dom.n+" · "+t.dom.short}),h("span",{class:"crank",text:"Rank "+t.rank+" of 100"})),
    h("div",{class:"cdef",text:t.def}),
    h("div",{class:"chint",text:"The answer is "+t.hint+"."})));
  var inp=h("input",{class:"win",id:"cdin",type:"text",autocomplete:"off",autocorrect:"off",autocapitalize:"off",spellcheck:"false",enterkeyhint:"go",
    "aria-label":fix?"Type "+t.name:"The term",placeholder:fix?"Type "+t.name:"Type the term"});
  inp.addEventListener("input",function(){
    inp.classList.remove("shake");
    if(!fix)return;
    var v=norm(inp.value),good=!v||Object.keys(t.acc).some(function(a){return a.indexOf(v)===0;});
    inp.classList.toggle("off",!good);inp.classList.toggle("on",!!t.acc[v]);
  });
  m.appendChild(h("form",{class:"wform",onsubmit:function(ev){
    ev.preventDefault();
    if(!inp.value.trim())return;
    if(submit(inp.value)===false){inp.classList.remove("shake");void inp.offsetWidth;inp.classList.add("shake");}
  }},inp,h("button",{class:"big yes wgo",type:"submit",text:fix?"Continue":"Check"})));
  m.appendChild(h("div",{class:"under"},
    fix?null:h("button",{class:"quiet",type:"button",text:"Show the answer",onclick:function(){submit("");}}),
    h("button",{class:"quiet",type:"button",text:mixed?"Order: shuffled":"Order: ranked",title:"Switch between ranked and shuffled order",onclick:toggleOrder}),
    (done||miss)?h("button",{class:"quiet",type:"button",text:"Restart round",onclick:restart}):null));
  try{inp.focus({preventScroll:true});}catch(err){inp.focus();}
}

/* ---------- analytics, split by the five exam domains ---------- */
var HEAT=[[239,107,110],[242,154,74],[242,210,75],[165,214,92],[47,178,106]];
function heat(p){
  var x=Math.max(0,Math.min(1,p))*4,i=Math.min(3,Math.floor(x)),f=x-i,a=HEAT[i],b=HEAT[i+1];
  return "rgb("+[0,1,2].map(function(n){return Math.round(a[n]+(b[n]-a[n])*f);}).join(",")+")";
}
function known(k){var s=stats[k];return s?(s.h.split("1").length-1)/s.h.length:null;}
function renderStats(m){
  m.appendChild(bar("CDIP · Analytics","How well you know each term"));
  var page=h("div",{class:"lhpage"}),tried=0,asked=0,missed=0,rows=[];
  ALL.forEach(function(k){var s=stats[k];if(!s)return;tried++;asked+=s.t;missed+=s.m;if(s.m)rows.push([k,s]);});
  page.appendChild(h("div",{class:"wtiles"},
    h("div",{class:"wtile"},h("b",{text:tried+" / 100"}),"terms tried"),
    h("div",{class:"wtile"},h("b",{text:asked?Math.round(100*(asked-missed)/asked)+"%":"–"}),"right first time"),
    h("div",{class:"wtile"},h("b",{text:String(missed)}),"misses in all")));
  page.appendChild(h("div",{class:"lhscale"},
    h("div",{class:"lhbar",role:"img","aria-label":"Colour scale: red is rarely known, yellow about half the time, green well known"}),
    h("div",{class:"lhends"},h("span",{text:"Rarely right"}),h("span",{text:"About half"}),h("span",{text:"Known well"})),
    h("div",{class:"lhnone"},h("i"),"Not tried yet")));
  /* One block per domain, weakest first among those tried, so the top of the page is where to study next. */
  var blocks=DOMS.map(function(d){
    var t=0,a=0,ms=0;
    d.keys.forEach(function(k){var s=stats[k];if(s){t++;a+=s.t;ms+=s.m;}});
    return {d:d,t:t,a:a,ms:ms,p:a?(a-ms)/a:null};
  });
  blocks.sort(function(x,y){return (x.p===null?2:x.p)-(y.p===null?2:y.p)||x.d.n-y.d.n;});
  blocks.forEach(function(b){
    var d=b.d,bi=h("i");bi.style.width=(b.p===null?0:100*b.p)+"%";if(b.p!==null)bi.style.background=heat(b.p);
    var sec=h("section",{class:"cdsec"},
      h("div",{class:"cdhead"},h("h2",{class:"lhh",text:"Domain "+d.n+" · "+d.name}),h("span",{class:"cdshare",text:d.share+" of the exam"})),
      h("div",{class:"wrr"},h("span",{class:"wrn",text:b.p===null?"Not tried yet":Math.round(100*b.p)+"% right first time"}),h("span",{class:"wmb","aria-hidden":"true"},bi),
        h("span",{class:"wmc",text:b.t+" of 20 tried"+(b.ms?" · "+b.ms+" missed":"")})));
    var grid=h("div",{class:"cdgrid"});
    d.keys.forEach(function(k){
      var s=stats[k],p=known(k);
      grid.appendChild(h("div",{class:"cdt"+(s?"":" none"),style:s?"background:"+heat(p):null,title:T[k].def,
        "aria-label":k+(s?": missed "+s.m+" of "+s.t:": not tried yet")},
        h("span",{class:"cdn",text:k}),h("span",{class:"cdp",text:s?(s.t-s.m)+" / "+s.t:"–"})));
    });
    sec.appendChild(grid);page.appendChild(sec);
  });
  page.appendChild(h("h2",{class:"lhh",text:"Most often missed"}));
  rows.sort(function(a,b){return b[1].m-a[1].m||b[1].m/b[1].t-a[1].m/a[1].t||T[a[0]].rank-T[b[0]].rank;});
  if(!rows.length)page.appendChild(h("div",{class:"lhnote",text:tried?"No misses so far.":"Nothing yet. Answer a few terms and they show up here."}));
  else{
    var list=h("ol",{class:"wmiss"}),top=rows[0][1].m;
    rows.slice(0,20).forEach(function(rw){
      var s=rw[1],bi=h("i");bi.style.width=Math.max(4,100*s.m/top)+"%";bi.style.background=heat(known(rw[0]));
      list.appendChild(h("li",null,
        h("span",{class:"wmn"},rw[0],h("small",{text:" D"+T[rw[0]].dom.n+(s.w?" · you typed “"+s.w+"”":"")})),
        h("span",{class:"wmb","aria-hidden":"true"},bi),
        h("span",{class:"wmc",text:"missed "+s.m+" of "+s.t})));
    });
    page.appendChild(list);
    if(rows.length>20)page.appendChild(h("div",{class:"lhnote",text:"And "+(rows.length-20)+" more with at least one miss."}));
  }
  page.appendChild(h("div",{class:"lhnote",text:"Only the first answer to a term in a round is counted. Tile colour uses the last 12 rounds the term came up in; the count on each tile is right first time out of times asked. Domains are listed weakest first."}));
  if(count(stats))page.appendChild(h("div",{class:"under"},h("button",{class:"quiet",type:"button",text:clearArm?"Tap again to erase all history":"Clear history",onclick:clearStats})));
  m.appendChild(page);
}

function onKey(ev){
  if(!isOpen||ev.metaKey||ev.ctrlKey||ev.altKey)return;
  if(ev.key==="Escape"&&view==="stats"){ev.preventDefault();view="play";render();}
}
function onViewport(){
  var vv=window.visualViewport,shell=document.querySelector(".shell");if(!vv||!shell)return;
  var kb=isOpen&&vv.height<window.innerHeight-90;
  shell.style.height=kb?Math.round(vv.height)+"px":"";
  if(kb)window.scrollTo(0,0);
}
window.CDIP={
  open:function(nav,main){
    navEl=nav;mainEl=main;
    if(!isOpen){
      isOpen=true;document.addEventListener("keydown",onKey);
      if(window.visualViewport)window.visualViewport.addEventListener("resize",onViewport);
    }
    render();
  },
  close:function(){
    if(!isOpen)return;
    isOpen=false;document.removeEventListener("keydown",onKey);
    if(window.visualViewport)window.visualViewport.removeEventListener("resize",onViewport);
    var shell=document.querySelector(".shell");if(shell)shell.style.height="";
  },
  /* For checking by hand in the console: CDIP.list() gives every term in overall rank order. */
  list:function(){return ALL.map(function(k){var t=T[k];return {rank:t.rank,term:k,domain:t.dom.n,definition:t.def,accepts:Object.keys(t.acc)};});}
};
})();
