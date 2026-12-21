/* CDIP Top 250: read a definition, type the term.
   Two hundred and fifty terms for the AHIMA CDIP exam, 40 to 60 per exam domain. Each list below is in rank order within its domain
   (most worth knowing first); the overall 1 to 250 ranking interleaves the domains by their share of the exam.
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
"Excludes1|Excludes 1;excludes one|The instructional note meaning \"not coded here\": the two conditions cannot be reported together.",
"NEC|not elsewhere classifiable|The abbreviation meaning the documentation is specific but the classification has no specific code; a query will not help.",
"NOS|not otherwise specified;unspecified|The abbreviation meaning the documentation itself lacks detail, the same as “unspecified”; a query may help.",
"Excludes2|Excludes 2;excludes two|The instructional note meaning “not included here”: both conditions may be reported if the patient has both.",
"Code first|code first note|The instructional note telling the coder to sequence the underlying condition before its manifestation.",
"Combination code|combination codes|One code that captures two diagnoses, or a diagnosis with its manifestation or complication; its parts are not coded separately.",
"Sequela|late effect;sequelae|A residual condition that remains after the acute phase of an illness or injury has ended; no time limit applies.",
"Signs and symptoms|symptoms;symptom codes;sign and symptom;symptom|Findings such as chest pain or fever, coded only when no definitive diagnosis is established, and never when routinely part of a confirmed disease.",
"MDC|Major Diagnostic Category;major diagnostic categories|One of 25 groups, mostly by body system, that the principal diagnosis sorts a case into near the start of grouper logic.",
"Grouper|DRG grouper;grouper software|The software that turns the codes for a stay into a single DRG.",
"Pre-MDC|pre-MDC DRGs|The first grouper check: transplant, tracheostomy and ECMO cases are assigned here regardless of principal diagnosis.",
"CC exclusion list|CC exclusions;CC exclusion;exclusion list|The rule that ignores a secondary diagnosis as a CC when it is too closely related to the principal diagnosis.",
"Surgical hierarchy||The grouper rule that, when several operating room procedures are done, the most resource-intensive one sets the DRG.",
"Base rate|hospital base rate;blended rate|The hospital-specific dollar amount, adjusted for wage index, that a DRG's weight is multiplied by to give payment.",
"IPPS|Inpatient Prospective Payment System|Medicare's system that pays acute hospitals a fixed, pre-set amount per discharge by MS-DRG.",
"OPPS|Outpatient Prospective Payment System|Medicare's system that pays for hospital clinic and same-day services by APC.",
"APC|Ambulatory Payment Classification;ambulatory payment classifications|The hospital outpatient payment group, driven by CPT and HCPCS codes rather than by diagnoses.",
"SOI|Severity of Illness|The APR-DRG scale, 1 to 4, for the extent of physiologic decompensation or organ loss; used for payment and resource use.",
"ROM|Risk of Mortality|The APR-DRG scale, 1 to 4, for the likelihood of dying; used to adjust death-rate comparisons.",
"RAF|Risk Adjustment Factor;RAF score;risk score|The HCC score for a patient: a demographic score plus disease scores, predicting next year's cost.",
"MEAT|monitored evaluated assessed treated|The four-letter test that a note shows a condition was actually addressed; needed for a diagnosis to count toward an HCC.",
"Root operation|root operations|The third character of an ICD-10-PCS code: the objective of the procedure, chosen by the coder from what was documented.",
"Excision||The PCS root operation for cutting out a portion of a body part.",
"Resection||The PCS root operation for cutting out all of a body part.",
"Excisional debridement||Debridement in which tissue is surgically cut away; it affects the DRG, and the note must give the depth and the instrument. “Sharp” alone is not enough.",
"Adverse effect|adverse drug effect;adverse reaction;adverse drug reaction|A reaction to the correct drug, properly given and taken; the nature of the reaction is sequenced first, then the drug T-code.",
"Poisoning||Harm from the wrong drug, dose, route or person, or from a drug taken with alcohol; the T-code is sequenced first.",
"Underdosing||Taking less of a medication than prescribed; the condition is sequenced first, then the T-code and a noncompliance Z-code.",
"Severe sepsis||Systemic infection with acute organ dysfunction, reported with R65.20 or R65.21; that code is never principal.",
"Transfer policy|post-acute transfer policy;transfer rule;PACT|The Medicare rule paying a per diem instead of the full DRG when a patient leaves before the GMLOS for another hospital or post-acute care.",
"Official Guidelines|Official Guidelines for Coding and Reporting;coding guidelines;ICD-10-CM official guidelines|The yearly rule book for applying ICD-10 codes. HIPAA requires following it; it ranks below the code book's own instructions and above Coding Clinic."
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
"HRRP|Hospital Readmissions Reduction Program;readmissions reduction program|The Medicare program that penalizes hospitals for excess risk-adjusted 30-day returns to hospital.",
"Legible|legibility|The documentation criterion that fails when an entry cannot be read.",
"Complete|completeness|The documentation criterion that fails when something is missing, such as an abnormal result that no note addresses.",
"Clear|clarity|The documentation criterion meaning unambiguous: the entry can be understood in only one way.",
"Timely|timeliness|The documentation criterion that fails when care is recorded long after it happened.",
"Executive sponsor|executive buy-in;executive support;executive sponsorship;administrative support|The senior leader whose backing gives the CDI program resources and authority; won by showing effects on quality, compliance and finance together.",
"Query policy|query policies;query policy and procedure|The written facility rule covering when and when not to query, acceptable formats, required content, who may ask whom, and response time frames.",
"Authentication|authenticated;authenticate|Signing, dating and timing an entry so its author is verified; required of a provider's answer to a query.",
"Chief medical officer|CMO|The top rung of the typical escalation ladder, reached only after the physician advisor and the department chair.",
"Preceptor|preceptorship|The experienced CDI professional who guides a new hire through orientation.",
"Competency assessment|competencies;competency;competency assessments|Regular checking of CDI staff against defined skills; part of staff development.",
"Inter-rater reliability|IRR;interrater reliability|Checking whether different reviewers reach the same conclusion on the same record.",
"Kirkpatrick model|Kirkpatrick;Kirkpatrick levels;Kirkpatrick's four levels|The four levels for evaluating training: reaction, learning, behavior, results.",
"Root cause analysis|RCA|Finding the underlying reason for a documentation gap before choosing an intervention.",
"Fishbone diagram|fishbone;Ishikawa diagram;cause and effect diagram|The branching chart that sorts the possible causes of a problem into categories.",
"SMART goals|SMART;SMART goal|Targets that are specific, measurable, achievable, relevant and time-bound.",
"Change management||Leading people through a new process: explain why, involve those affected early, use champions, show quick wins.",
"Tip sheet|tip sheets;pocket card;pocket cards;tip card|A one-page quick reference for providers at the point of care.",
"One-on-one education|one on one;one-on-one;individual education|The teaching method with the highest impact for a single provider's documentation pattern.",
"Grand rounds||The lecture-style teaching method best for broad awareness across the medical staff.",
"New provider orientation|orientation;provider orientation;new physician orientation;onboarding|The point at which documentation expectations are set early, when a clinician joins the staff.",
"CCDS|Certified Clinical Documentation Specialist|The ACDIS credential for CDI professionals; the counterpart of AHIMA's CDIP.",
"ACDIS|Association of Clinical Documentation Integrity Specialists|The professional association that co-authors the compliant query practice brief with AHIMA.",
"Program maturity|maturity;CDI program maturity|A CDI program's progression from Medicare CC/MCC capture, to all payers and severity, to clinical validation, denial prevention and outpatient work.",
"Outpatient CDI|ambulatory CDI|Documentation integrity work in clinics and physician practices, centered on HCC capture and medical necessity.",
"HAC Reduction Program|HACRP;hospital-acquired condition reduction program|The Medicare program that cuts payment 1% for the worst-performing quarter of hospitals on preventable harms.",
"IQR|Inpatient Quality Reporting;hospital inpatient quality reporting|The Medicare pay-for-reporting program: hospitals submit quality data or take a payment reduction.",
"Provider profiling|physician profiling;physician profile;provider profile|Severity-adjusted performance data on an individual clinician; showing how documentation improves it is the most persuasive message for physicians.",
"Continuity of care||The patient-care reason documentation matters: the next clinician relies on the record.",
"Cross-training|cross train|Nurses learning coding rules and coders learning clinical context, so a blended CDI team covers each other's gaps.",
"Quality department|quality;quality team;quality management|The partner that gives CDI its PSI, HAC and mortality case lists and receives accurate POA status and severity in return."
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
"Initial review|first review;initial CDI review|The first CDI look at a record, usually 24 to 48 hours after admission, when a working DRG is assigned and query opportunities are noted.",
"Follow-up review|re-review;follow-up reviews;subsequent review|A repeat CDI look every one to two days until discharge: new results, whether queries were answered, and an updated working DRG.",
"History and physical|H&P;H and P;history & physical|The admission document giving the reason for admission, comorbidities and plan; due within 24 hours and before surgery.",
"Discharge summary||The document holding the final diagnostic statement; it must agree with the rest of the record and be finished within 30 days.",
"MAR|Medication Administration Record|The list of drugs actually given; a clue to a diagnosis nobody wrote down.",
"Progress notes|progress note|The daily entries showing evolving diagnoses and response to treatment; where the answer to a concurrent query is usually written.",
"Operative report|op report;operative note;operative reports|The document stating what was actually done in surgery, including complications and depth of debridement; due immediately afterward.",
"Provider|qualified provider;treating provider;licensed provider|The physician or other qualified practitioner legally accountable for establishing the diagnosis; codes rest on this person's documentation.",
"Valid response|valid query response|Any reply to a query that clarifies, picks an option, says “other”, says it cannot be determined, or disagrees.",
"Prior encounter information|prior encounter;previous encounter information;prior encounters|Facts from an earlier stay; they may be cited in a query when clinically pertinent, but codes are never assigned from them alone.",
"Query template|templates;query templates;template|A pre-built query form; acceptable when compliant and filled with case-specific indicators.",
"Clinical definitions|facility clinical definitions;standard clinical criteria;facility-wide clinical definitions;clinical criteria|Standard criteria the medical staff adopts for high-risk diagnoses such as sepsis and malnutrition; they cut queries and strengthen appeals.",
"Coding validation|DRG validation;coding validation review|Checking that the codes are correct for what is documented, using guidelines and Coding Clinic; done by coders.",
"SIRS|Systemic Inflammatory Response Syndrome;SIRS criteria|Two or more of: abnormal temperature, heart rate over 90, respiratory rate over 20, abnormal white count. With infection it meets Sepsis-2.",
"SOFA|Sequential Organ Failure Assessment;SOFA score|The organ-dysfunction score whose rise of 2 or more, with infection, defines Sepsis-3.",
"Septic shock||Sepsis needing vasopressors, with lactate above 2 despite fluids.",
"Urosepsis||A nonspecific term with no code: query whether the patient has sepsis due to a UTI, or a UTI only.",
"Bacteremia||A positive blood culture; it is not sepsis.",
"Acute respiratory failure|respiratory failure;acute hypoxic respiratory failure;ARF|pO2 under 60, SpO2 under 91% on room air, or pCO2 over 50 with pH under 7.35, plus signs of distress. Typically an MCC; oxygen need alone is weak support.",
"ATN|Acute Tubular Necrosis|Intrinsic kidney damage that does not correct quickly with fluids; typically an MCC where unspecified AKI is a CC.",
"Acute kidney injury|AKI|A sudden drop in renal function measured against a known baseline creatinine; “renal insufficiency” is too vague and needs a query.",
"Malnutrition||Diagnosed from two or more of low intake, weight loss, fat loss, muscle loss, fluid accumulation, weak grip. The dietitian's note is only an indicator; severity must be documented.",
"ASPEN|ASPEN criteria;American Society for Parenteral and Enteral Nutrition|The 2012 criteria requiring two or more of six findings to diagnose malnutrition.",
"GLIM|GLIM criteria;Global Leadership Initiative on Malnutrition|The 2018 malnutrition criteria: at least one phenotypic finding plus one etiologic finding.",
"Encephalopathy||Diffuse brain dysfunction from a systemic cause, with acute fluctuating mental status that clears as the cause is treated; frequently denied.",
"Acute blood loss anemia|ABLA;blood loss anemia|A hemoglobin drop with bleeding or surgery that needs monitoring or transfusion; typically a CC. “Postoperative anemia” is too vague.",
"Type 2 MI|type 2 myocardial infarction;type II MI;T2MI|A heart attack from supply-demand mismatch (anemia, tachyarrhythmia, hypotension) rather than plaque rupture.",
"Demand ischemia||Supply-demand mismatch in the heart without infarction; a different code and weight from a type 2 MI.",
"Pressure ulcer|pressure injury;decubitus ulcer;pressure ulcers|A skin wound whose stage may be taken from nursing notes but whose diagnosis must come from the provider; needs site, stage and POA status.",
"Unstageable|unstageable pressure ulcer|Describes a skin wound whose base is hidden by slough or eschar; not the same as unspecified.",
"BMI|Body Mass Index|A value codable from a nurse's or dietitian's note, but only once the provider documents a related diagnosis such as obesity.",
"Functional quadriplegia||Complete immobility from severe disability without spinal cord injury.",
"Heart failure|CHF;congestive heart failure|The diagnosis that needs both type (systolic, diastolic, combined) and acuity documented; “decompensated” means acute.",
"Shock||Hypotension unresponsive to fluids, with vasopressors, raised lactate and end-organ hypoperfusion; query for it when pressors are running.",
"Aspiration pneumonia||A higher-weighted lung infection suggested by a swallow study or anaerobic coverage; the provider must name the type, coders cannot infer it.",
"Morbid obesity|severe obesity;class 3 obesity|BMI of 40 or more, or 35 or more with a comorbidity.",
"Bill hold|bill-hold;bill hold period;bill-hold window|The window after discharge, before the claim is sent, in which a retrospective query must be answered.",
"CDI worksheet|worksheet;CDI software;review worksheet|Where a CDI professional records each review's findings: working DRG, POA notes and query opportunities.",
"Non-leading|nonleading;neutral wording;neutral|The required wording quality of a query: no suggestion of a preferred answer.",
"Abnormal findings|abnormal finding;abnormal lab;abnormal results;abnormal lab values|Lab, imaging or pathology results outside the normal range; not coded unless the provider indicates clinical significance.",
"Disagreement|provider disagreement;disagrees;disagree|A provider's “no” to a query: accepted as a valid response and never a reason to ask again."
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
"Baseline|baseline measurement;baseline data|Performance measured before a change is made; without it improvement cannot be shown.",
"Overturn rate|appeal success rate;appeal overturn rate;overturn|Appeals won divided by appeals filed.",
"ALOS|Arithmetic Mean Length of Stay;average length of stay;AMLOS|Total inpatient days divided by discharges; the simple average, always a little above the geometric one.",
"Mean|average;arithmetic mean|The sum of the values divided by how many there are; pulled toward extreme values.",
"Median||The middle value when sorted; it resists extreme values, so it suits length of stay and charges.",
"Mode||The most frequent value in a set.",
"Range||The highest value minus the lowest.",
"Standard deviation|SD;std dev|The typical distance of values from the average.",
"Percentile|percentiles|The value below which a given percent of observations fall.",
"Run chart|line chart;line graph;run charts|The display for a trend over time.",
"Control chart|control charts;SPC chart|The display, with upper and lower limits, for judging whether a process is stable.",
"Pareto chart|Pareto;Pareto diagram|Bars in descending order with a cumulative line, showing the vital few causes.",
"Bar chart|bar graph|The display for comparing categories.",
"ROI|Return on Investment|Benefit minus cost, divided by cost.",
"Scatter diagram|scatter plot;scatterplot;scatter chart|The display for the relationship between two variables.",
"Histogram||The display for the distribution of one variable.",
"Special cause variation|special cause;special-cause variation|A point outside the limits, or a sustained shift: a signal to investigate, unlike normal built-in noise.",
"Random sample|random sampling;simple random sample|The audit selection in which every record has an equal chance, giving an unbiased estimate.",
"Stratified sample|stratified sampling;stratified random sample|The audit selection drawn at random within groups, such as by CDI professional or by provider.",
"Focused sample|targeted sample;focused audit;targeted audit;focused review|An audit selection chosen for known risk; its results cannot be generalized to all records.",
"MedPAR|Medicare Provider Analysis and Review|The national file of Medicare inpatient claims, used for external comparison."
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
"Stark Law|Stark;physician self-referral law|The strict-liability law banning physician self-referral for designated services where a financial relationship exists.",
"Anti-Kickback Statute|AKS;anti-kickback;anti kickback law|The criminal and civil law against paying or receiving anything of value to induce referrals.",
"Fraud||Knowing, intentional deception to obtain payment.",
"Abuse||Practices inconsistent with sound medical or business practice that cause improper payment; no intent is required.",
"Reckless disregard||One of three meanings of “knowingly” under the False Claims Act, alongside actual knowledge and deliberate ignorance.",
"60-day rule|sixty day rule;overpayment rule|The requirement to report and return an identified overpayment within about two months.",
"Exclusion|OIG exclusion;LEIE|The OIG penalty that bars a person or entity from federal health programs.",
"Corporate Integrity Agreement|CIA|A settlement obligation imposed by the OIG, typically for five years, requiring training, independent audits and reporting.",
"Compliance officer|chief compliance officer;compliance officer and committee|The person, with a committee, required by the second of the OIG's seven elements to run the program.",
"Corrective action|corrective action plan;CAP|The seventh OIG element: prompt response to a detected problem. In CDI terms: rewrite, rebill, re-educate, re-audit.",
"Hotline|compliance hotline;open lines of communication|The usual tool for the OIG element requiring a way to report concerns without retaliation.",
"HIPAA|Health Insurance Portability and Accountability Act|The privacy and security law that also names the national code sets and requires following the official guidelines.",
"Minimum necessary|minimum necessary standard;minimum necessary rule|The privacy standard of accessing and using only what the task requires.",
"Legal health record|legal medical record;LHR|The official business record of care that is released on request; the facility defines its contents, which may or may not include queries.",
"Late entry|late entries|Documentation of something omitted at the time, labelled as such with the current date and time.",
"Amendment|correction;amendments|A change that fixes an error in the record while leaving the original visible.",
"Conditions of Participation|CoP;CoPs;Medicare conditions of participation|The federal rules (42 CFR 482.24) requiring hospital records to be accurate, promptly completed, authenticated and retained.",
"CERT|Comprehensive Error Rate Testing|The program that audits a random sample of claims to measure the national improper payment rate; it does not target fraud.",
"UPIC|Unified Program Integrity Contractor|The contractor that investigates suspected fraud in Medicare and Medicaid and refers cases to the OIG.",
"RADV|Risk Adjustment Data Validation|The audit of the diagnoses behind HCC risk scores.",
"TPE|Targeted Probe and Educate|The MAC review program that samples a provider's claims and then teaches before reviewing again.",
"Redetermination||The first level of Medicare appeal, decided by the MAC and filed within 120 days.",
"Reconsideration||The second level of Medicare appeal, decided by a Qualified Independent Contractor and filed within 180 days.",
"Administrative Law Judge|ALJ;ALJ hearing|Who hears the third level of a Medicare appeal.",
"Medical necessity denial|level of care denial;medical necessity/level of care denial|A payer deciding the stay should have been outpatient or observation; defended with the documented expectation and risk.",
"DRG validation denial|coding denial;coding validation denial;DRG denial|A payer disputing a code or its sequence; defended with guidelines and Coding Clinic.",
"Conflict of interest||What a bonus tied to MCC capture or DRG shifts creates for a CDI professional.",
"Misrepresentation||What removing a documented, valid complication to improve a safety score amounts to; the ethical standards require refusing.",
"Rebill|rebilling;re-bill;rebilling policy|Submitting a corrected claim after a post-bill change; required whether payment rises or falls.",
"Audit trail|audit log;audit logs|The retrievable record of software prompts and responses, or of who opened a record and when.",
"IPPS Final Rule|final rule|The yearly Medicare regulation published around August 1 and effective October 1, bringing new MS-DRG weights and CC/MCC changes."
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
var SETS=[{id:"all",ic:"All",name:"All "+ALL.length+" terms",keys:ALL}].concat(DOMS.map(function(d){return {id:"d"+d.n,ic:"D"+d.n,name:d.short,keys:d.keys,dom:d};}));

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
    h("div",{class:"cmeta"},h("span",{class:"cdom d"+t.dom.n,text:"Domain "+t.dom.n+" · "+t.dom.short}),h("span",{class:"crank",text:"Rank "+t.rank+" of "+ALL.length})),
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
    h("div",{class:"wtile"},h("b",{text:tried+" / "+ALL.length}),"terms tried"),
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
        h("span",{class:"wmc",text:b.t+" of "+d.keys.length+" tried"+(b.ms?" · "+b.ms+" missed":"")})));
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
