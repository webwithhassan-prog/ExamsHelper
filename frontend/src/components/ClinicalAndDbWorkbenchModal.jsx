import React, { useState } from 'react';
import {
  X, Database, Stethoscope, Printer, CheckCircle2,
  AlertCircle, ShieldCheck, ArrowRight, Table, Layers,
  Sparkles, FileText, Download, RotateCcw, ChevronRight
} from 'lucide-react';

/**
 * ClinicalAndDbWorkbenchModal
 * 1. BSN: Hospital NANDA-I 6-Column Care Plan Builder (ADPIE)
 * 2. BS CS: Database Normalization (1NF -> 2NF -> 3NF -> BCNF) Interactive Decomposer
 *
 * ZERO-EMOJI COMPLIANT: Exclusively uses lucide-react SVG icons.
 */

// ==================== BSN NANDA-I CARE PLANS ====================
const NANDA_CARE_PLANS = [
  {
    id: 'chf',
    condition: 'Congestive Heart Failure (Acute Decompensated)',
    subjective: '"I cannot catch my breath when lying flat in bed, and my ankles are very swollen."',
    objective: 'Orthopnea (requires 3 pillows), Bilateral 3+ pitting pedal edema, Bibasilar coarse crackles, JVD 5cm above sternal angle, BNP 1,450 pg/mL, EF 32%.',
    diagnosis: 'Decreased Cardiac Output related to impaired myocardial contractility as evidenced by ejection fraction 32%, bibasilar crackles, and peripheral edema.',
    outcomes: 'Patient will maintain adequate cardiac output evidenced by: SBP 100-130 mmHg, clear bilateral lung fields, urine output >=30 mL/hr, and reduction in pedal edema to 1+ within 48 hours.',
    interventions: [
      '1. Place patient in High-Fowler position (60-90 degrees) with legs dependent.',
      '2. Administer IV Furosemide (Lasix) as ordered; monitor strict intake and output (I&O).',
      '3. Administer supplemental low-flow O2 via nasal cannula to maintain SpO2 >= 92%.',
      '4. Restrict dietary sodium to <2 g/day and fluid intake to 1.5 L/24hr.',
      '5. Monitor serum potassium and magnesium levels daily before diuretic re-dosing.',
    ],
    rationale: [
      '1. High-Fowler position lowers venous return (preload) and reduces pulmonary vascular congestion.',
      '2. Loop diuretics inhibit Na+/2Cl-/K+ cotransport in thick ascending limb, promoting diuresis and unloading the left ventricle.',
      '3. Supplemental oxygen increases alveolar-capillary oxygen gradient to relieve myocardial ischemia.',
      '4. Sodium restriction prevents extracellular water retention; fluid limits prevent intravascular hypervolemia.',
      '5. Furosemide causes potassium wasting, predisposing the myocardium to lethal ventricular arrhythmias.',
    ],
    evaluation: 'Lung crackles diminished to faint bibasilar bases; patient successfully tolerated sleeping with 1 pillow; urine output averaged 65 mL/hr; lost 2.4 kg fluid weight in 24 hours. Goal met.',
  },
  {
    id: 'pneumonia',
    condition: 'Community-Acquired Pneumonia / COPD Exacerbation',
    subjective: '"My chest hurts when I take a deep breath, and I am coughing up thick greenish sputum."',
    objective: 'Temp 38.9°C (102°F), RR 28/min, SpO2 88% on room air, Dullness to percussion in right lower lobe, Bronchial breath sounds with inspiratory crackles.',
    diagnosis: 'Ineffective Airway Clearance related to retained tracheobronchial secretions and bronchospasm as evidenced by thick sputum, tachypnea, and adventitious breath sounds.',
    outcomes: 'Patient will demonstrate effective coughing and maintain airway patency with SpO2 >= 92% and expectorate thinning secretions within 24 hours.',
    interventions: [
      '1. Encourage active diaphragmatic breathing and Huff coughing technique every 2 hours.',
      '2. Initiate nebulization therapy with Salbutamol + Ipratropium bromide as prescribed.',
      '3. Encourage fluid intake up to 2.5 to 3.0 liters per day unless contraindicated.',
      '4. Obtain sputum culture prior to starting empiric IV broad-spectrum antibiotics (Ceftriaxone + Azithromycin).',
      '5. Perform chest physiotherapy and postural drainage to affected right lower lobe.',
    ],
    rationale: [
      '1. Huff coughing creates controlled expiratory pressure to mobilize mucus without exhausting the patient.',
      '2. Beta-2 agonists relax smooth muscle; anticholinergics decrease vagal bronchial secretions.',
      '3. Adequate hydration liquefies tenacious mucus plugs, easing mucociliary clearance.',
      '4. Pre-antibiotic sputum collection ensures accurate microbiological identification and prevents false-negative cultures.',
      '5. Gravity-assisted drainage promotes movement of alveolar exudates toward major bronchi.',
    ],
    evaluation: 'SpO2 improved to 94% on 2L nasal cannula; patient cleared secretions with productive cough; lung fields in RLL show improved aeration. Goal partially met; continuing treatment.',
  },
  {
    id: 'post_op_pain',
    condition: 'Post-Operative Acute Pain (Exploratory Laparotomy)',
    subjective: '"My surgical incision feels like it is on fire whenever I move or cough (Pain 9/10)."',
    objective: 'Facial grimacing, guarding of abdomen, shallow rapid respirations (RR 24/min), BP 155/92 mmHg, HR 108 bpm, refusing incentive spirometry.',
    diagnosis: 'Acute Pain related to surgical tissue trauma and incision reflex spasm as evidenced by self-reported pain score 9/10, guarding, and tachypnea.',
    outcomes: 'Patient will report pain reduction to <=3/10 on visual analogue scale within 30 minutes of analgesic administration, enabling active deep breathing and splinted coughing.',
    interventions: [
      '1. Assess pain location, characteristics, and numeric rating (0-10) before and 30 min after analgesia.',
      '2. Administer prescribed IV Morphine / Tramadol; check sedation score and RR prior to dose.',
      '3. Teach and demonstrate surgical incision splinting with a pillow during coughing or turning.',
      '4. Implement non-pharmacological comfort measures (guided imagery, calm repositioning).',
      '5. Encourage early mobilization out of bed to chair once pain is stabilized.',
    ],
    rationale: [
      '1. Pain is a subjective vital sign; structured reassessment verifies analgesic efficacy and safety.',
      '2. Opioids bind central mu-receptors to attenuate pain perception; monitoring RR prevents fatal respiratory depression.',
      '3. Splinting supports the abdominal musculature, reducing incision tension and pain during cough.',
      '4. Non-pharmacologic methods reduce anxiety, decreasing sympathetic nervous system catecholamine surge.',
      '5. Early ambulation stimulates peristalsis (preventing paralytic ileus) and prevents DVT/PE.',
    ],
    evaluation: 'Pain score decreased to 2/10 at 45 minutes; patient splinted abdomen successfully and completed 10 repetitions of incentive spirometry without severe distress. Goal met.',
  },
  {
    id: 'dka',
    condition: 'Diabetic Ketoacidosis (DKA)',
    subjective: '"I have been vomiting non-stop, I am extremely thirsty, and I feel lightheaded."',
    objective: 'Blood Glucose 540 mg/dL, Arterial pH 7.15, HCO3- 10 mEq/L, Anion gap 24, Kussmaul breathing (RR 32/min, deep), Fruity acetone breath odor, K+ 5.8 mEq/L.',
    diagnosis: 'Deficient Fluid Volume and Metabolic Acidosis related to osmotic diuresis and insulin deficiency as evidenced by severe hyperglycemia, ketonemia, and high anion gap.',
    outcomes: 'Patient will restore fluid volume and normalize blood glucose (<200 mg/dL) with resolution of ketoacidosis (pH > 7.30, HCO3- >= 18) without hypokalemic complications.',
    interventions: [
      '1. Rapid IV fluid resuscitation with 0.9% Normal Saline (1-1.5 L/hr during hour 1).',
      '2. Initiate continuous low-dose IV Regular Insulin infusion (0.1 units/kg/hr) AFTER initial fluid bolus.',
      '3. Check hourly bedside blood glucose and 2-4 hourly venous electrolytes (K+, Na+).',
      '4. Add Dextrose (5% Dextrose with 0.45% Saline) once blood glucose drops to 200-250 mg/dL.',
      '5. Add potassium chloride to IV fluids once serum K+ falls below 5.0 mEq/L with documented urine output.',
    ],
    rationale: [
      '1. Fluid resuscitation restores effective intravascular circulating volume and renal perfusion.',
      '2. Insulin arrests lipolysis and ketogenesis; starting insulin without fluid can trigger hypovolemic shock.',
      '3. Rapid glucose reduction (>100 mg/dL/hr) can cause cerebral edema due to intracellular hyperosmolarity.',
      '4. Adding dextrose prevents hypoglycemia while allowing continued insulin infusion to clear ketoacids.',
      '5. Insulin drives potassium into cells, precipitating life-threatening hypokalemia and cardiac arrest if unsupplemented.',
    ],
    evaluation: 'Blood glucose down to 195 mg/dL; anion gap closed to 11; pH normalized to 7.34; K+ maintained safely at 4.2 mEq/L. Switched to subcutaneous insulin. Goal met.',
  },
];

// ==================== BS CS NORMALIZATION STAGES ====================
const NORMALIZATION_DEMO = {
  relationName: 'UNNORMALIZED_STUDENT_ENROLLMENT',
  unnormalized: {
    columns: ['StudentID', 'StudentName', 'Campus', 'CourseList (Repeating)', 'InstructorInfo (Composite)', 'Grade'],
    rows: [
      ['CS-101', 'Bilal Ahmed', 'FAST Lahore', 'CS101, CS201, CS301', 'Dr. Ali (Room 302, ali@fast.edu)', 'A, B+, A-'],
      ['CS-102', 'Fatima Noor', 'PU CIT', 'CS101, CS105', 'Dr. Usman (Room 105, usman@pu.edu)', 'A, A'],
    ],
    issues: 'Contains multi-valued repeating groups (CourseList) and composite attributes (InstructorInfo). Violates atomicity of 1NF.',
  },
  oneNF: {
    title: 'First Normal Form (1NF) Schema',
    rule: 'Every attribute must contain strictly atomic (indivisible) values with no repeating groups.',
    columns: ['StudentID (PK)', 'CourseCode (PK)', 'StudentName', 'Campus', 'InstructorID', 'InstructorName', 'InstructorRoom', 'Grade'],
    rows: [
      ['CS-101', 'CS-101', 'Bilal Ahmed', 'FAST Lahore', 'INST-1', 'Dr. Ali', 'Room 302', 'A'],
      ['CS-101', 'CS-201', 'Bilal Ahmed', 'FAST Lahore', 'INST-2', 'Dr. Tariq', 'Room 204', 'B+'],
      ['CS-101', 'CS-301', 'Bilal Ahmed', 'FAST Lahore', 'INST-1', 'Dr. Ali', 'Room 302', 'A-'],
      ['CS-102', 'CS-101', 'Fatima Noor', 'PU CIT', 'INST-1', 'Dr. Ali', 'Room 302', 'A'],
      ['CS-102', 'CS-105', 'Fatima Noor', 'PU CIT', 'INST-3', 'Dr. Usman', 'Room 105', 'A'],
    ],
    candidateKey: '(StudentID, CourseCode)',
    violation: 'VIOLATES 2NF: StudentName and Campus depend ONLY on StudentID (Partial Dependency).',
  },
  twoNF: {
    title: 'Second Normal Form (2NF) Decomposition',
    rule: 'Must be in 1NF AND every non-prime attribute must be fully functionally dependent on the entire primary key (No Partial Dependencies).',
    tables: [
      {
        name: 'STUDENT (Decomposed 2NF)',
        columns: ['StudentID (PK)', 'StudentName', 'Campus'],
        rows: [
          ['CS-101', 'Bilal Ahmed', 'FAST Lahore'],
          ['CS-102', 'Fatima Noor', 'PU CIT'],
        ],
        dependency: 'StudentID -> (StudentName, Campus)',
      },
      {
        name: 'COURSE_ENROLLMENT (Decomposed 2NF)',
        columns: ['StudentID (FK)', 'CourseCode (PK)', 'InstructorID', 'InstructorName', 'InstructorRoom', 'Grade'],
        rows: [
          ['CS-101', 'CS-101', 'INST-1', 'Dr. Ali', 'Room 302', 'A'],
          ['CS-101', 'CS-201', 'INST-2', 'Dr. Tariq', 'Room 204', 'B+'],
          ['CS-101', 'CS-301', 'INST-1', 'Dr. Ali', 'Room 302', 'A-'],
          ['CS-102', 'CS-101', 'INST-1', 'Dr. Ali', 'Room 302', 'A'],
        ],
        dependency: '(StudentID, CourseCode) -> (Grade, InstructorID)',
      },
    ],
    violation: 'VIOLATES 3NF: In COURSE_ENROLLMENT, InstructorID -> (InstructorName, InstructorRoom) is a Transitive Dependency.',
  },
  threeNF: {
    title: 'Third Normal Form (3NF) & BCNF Decomposition',
    rule: 'Must be in 2NF AND no non-prime attribute is transitively dependent on the primary key (For every FD X -> Y, X is a superkey).',
    tables: [
      {
        name: 'STUDENT (3NF/BCNF)',
        columns: ['StudentID (PK)', 'StudentName', 'Campus'],
        rows: [
          ['CS-101', 'Bilal Ahmed', 'FAST Lahore'],
          ['CS-102', 'Fatima Noor', 'PU CIT'],
        ],
      },
      {
        name: 'INSTRUCTOR (3NF/BCNF)',
        columns: ['InstructorID (PK)', 'InstructorName', 'InstructorRoom'],
        rows: [
          ['INST-1', 'Dr. Ali', 'Room 302'],
          ['INST-2', 'Dr. Tariq', 'Room 204'],
          ['INST-3', 'Dr. Usman', 'Room 105'],
        ],
      },
      {
        name: 'ENROLLMENT_GRADE (3NF/BCNF)',
        columns: ['StudentID (FK)', 'CourseCode (FK)', 'InstructorID (FK)', 'Grade'],
        rows: [
          ['CS-101', 'CS-101', 'INST-1', 'A'],
          ['CS-101', 'CS-201', 'INST-2', 'B+'],
          ['CS-101', 'CS-301', 'INST-1', 'A-'],
          ['CS-102', 'CS-101', 'INST-1', 'A'],
        ],
      },
    ],
    guarantee: 'Lossless-Join Guarantee + Dependency Preservation Confirmed (Zero Redundancy, Zero Anomalies).',
  },
};

export const ClinicalAndDbWorkbenchModal = ({ isOpen, onClose, defaultMode = 'nursing' }) => {
  const [activeTab, setActiveTab] = useState(defaultMode); // 'nursing' or 'dbms'

  // BSN State
  const [selectedPlan, setSelectedPlan] = useState(NANDA_CARE_PLANS[0]);

  // BS CS State
  const [activeNormalStage, setActiveNormalStage] = useState('oneNF'); // 'unnormalized', 'oneNF', 'twoNF', 'threeNF'

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:border-none">
        {/* Modal Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/60 dark:bg-slate-850/60 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              {activeTab === 'nursing' ? <Stethoscope className="w-5 h-5 text-rose-500" /> : <Database className="w-5 h-5 text-indigo-500" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  Academic Workbench
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {activeTab === 'nursing' ? 'Hospital ADPIE Standard' : 'Relational Decomposition Engine'}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-heading">
                {activeTab === 'nursing'
                  ? 'Hospital NANDA-I Care Plan Builder (6-Column Clinical Table)'
                  : 'Database Normalization Interactive Decomposer (1NF -> 2NF -> 3NF -> BCNF)'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Format</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="px-5 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 flex items-center gap-2 print:hidden">
          <button
            onClick={() => setActiveTab('nursing')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'nursing'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>BSN NANDA-I Care Plans</span>
          </button>

          <button
            onClick={() => setActiveTab('dbms')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'dbms'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>BS CS Database Normalization (1NF to BCNF)</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* ==================== BSN NANDA-I ADPIE CARE PLAN ==================== */}
          {activeTab === 'nursing' && (
            <div className="space-y-5">
              {/* Clinical Condition Selector Pills */}
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 print:hidden">
                {NANDA_CARE_PLANS.map((cp) => (
                  <button
                    key={cp.id}
                    onClick={() => setSelectedPlan(cp)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border shrink-0 ${
                      selectedPlan.id === cp.id
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cp.condition.split('(')[0].trim()}
                  </button>
                ))}
              </div>

              {/* Patient Banner */}
              <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-xs space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase text-rose-600 dark:text-rose-400 block">
                  Hospital Ward Patient Scenario:
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedPlan.condition}
                </h3>
              </div>

              {/* 6-Column UHS Clinical Rotation Care Plan */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="py-3 px-3 w-1/6">1. Assessment (ADPIE)</th>
                      <th className="py-3 px-3 w-1/6">2. NANDA-I Diagnosis</th>
                      <th className="py-3 px-3 w-1/6">3. NOC Expected Outcomes</th>
                      <th className="py-3 px-3 w-1/4">4. NIC Interventions</th>
                      <th className="py-3 px-3 w-1/4">5. Scientific Rationale</th>
                      <th className="py-3 px-3 w-1/6">6. Evaluation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 align-top">
                    <tr>
                      <td className="p-3 space-y-2">
                        <div>
                          <strong className="text-[10px] text-slate-400 font-mono uppercase block">Subjective:</strong>
                          <p className="italic text-slate-700 dark:text-slate-300">{selectedPlan.subjective}</p>
                        </div>
                        <div>
                          <strong className="text-[10px] text-slate-400 font-mono uppercase block">Objective:</strong>
                          <p className="text-slate-800 dark:text-slate-200 font-medium">{selectedPlan.objective}</p>
                        </div>
                      </td>

                      <td className="p-3 text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                        {selectedPlan.diagnosis}
                      </td>

                      <td className="p-3 text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed">
                        {selectedPlan.outcomes}
                      </td>

                      <td className="p-3 text-slate-700 dark:text-slate-300 space-y-1.5">
                        {selectedPlan.interventions.map((intv, idx) => (
                          <p key={idx} className="leading-relaxed">
                            {intv}
                          </p>
                        ))}
                      </td>

                      <td className="p-3 text-indigo-900 dark:text-indigo-200 space-y-1.5 text-[11px]">
                        {selectedPlan.rationale.map((rat, idx) => (
                          <p key={idx} className="leading-relaxed">
                            {rat}
                          </p>
                        ))}
                      </td>

                      <td className="p-3 text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                        {selectedPlan.evaluation}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== BS CS DATABASE NORMALIZATION ==================== */}
          {activeTab === 'dbms' && (
            <div className="space-y-5">
              {/* Stepper Tabs: Unnormalized -> 1NF -> 2NF -> 3NF/BCNF */}
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                {[
                  { id: 'unnormalized', label: 'Unnormalized (Repeating Groups)' },
                  { id: 'oneNF', label: '1NF (Atomic Attributes)' },
                  { id: 'twoNF', label: '2NF (Eliminate Partial FDs)' },
                  { id: 'threeNF', label: '3NF & BCNF (Eliminate Transitive FDs)' },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setActiveNormalStage(st.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border shrink-0 ${
                      activeNormalStage === st.id
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Stage Detail Card */}
              {activeNormalStage === 'unnormalized' && (
                <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-xs space-y-3">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-rose-700 dark:text-rose-400">UNNORMALIZED RELATION (0NF)</span>
                    <span className="text-slate-500">Violates First Normal Form</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{NORMALIZATION_DEMO.unnormalized.issues}</p>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-slate-900">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          {NORMALIZATION_DEMO.unnormalized.columns.map((c, idx) => (
                            <th key={idx} className="p-2.5">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {NORMALIZATION_DEMO.unnormalized.rows.map((r, rIdx) => (
                          <tr key={rIdx}>
                            {r.map((cell, cIdx) => (
                              <td key={cIdx} className="p-2.5 text-slate-800 dark:text-slate-200">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeNormalStage === 'oneNF' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs space-y-1">
                    <span className="font-bold text-amber-800 dark:text-amber-300 font-mono text-[10px] uppercase">
                      {NORMALIZATION_DEMO.oneNF.title}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300">{NORMALIZATION_DEMO.oneNF.rule}</p>
                    <p className="text-rose-600 dark:text-rose-400 font-bold font-mono text-[11px] pt-1">
                      {NORMALIZATION_DEMO.oneNF.violation}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-slate-900">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          {NORMALIZATION_DEMO.oneNF.columns.map((c, idx) => (
                            <th key={idx} className="p-2.5">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {NORMALIZATION_DEMO.oneNF.rows.map((r, rIdx) => (
                          <tr key={rIdx}>
                            {r.map((cell, cIdx) => (
                              <td key={cIdx} className="p-2.5 text-slate-800 dark:text-slate-200">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeNormalStage === 'twoNF' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40 text-xs space-y-1">
                    <span className="font-bold text-indigo-800 dark:text-indigo-300 font-mono text-[10px] uppercase">
                      {NORMALIZATION_DEMO.twoNF.title}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300">{NORMALIZATION_DEMO.twoNF.rule}</p>
                    <p className="text-rose-600 dark:text-rose-400 font-bold font-mono text-[11px] pt-1">
                      {NORMALIZATION_DEMO.twoNF.violation}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                    {NORMALIZATION_DEMO.twoNF.tables.map((t, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">{t.name}</span>
                          <span className="text-[10px] text-slate-400">{t.dependency}</span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-[10px]">
                            <thead className="bg-slate-50 dark:bg-slate-800">
                              <tr>
                                {t.columns.map((c, cIdx) => (
                                  <th key={cIdx} className="p-1.5">{c}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {t.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cellIdx) => (
                                    <td key={cellIdx} className="p-1.5 text-slate-800 dark:text-slate-200">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeNormalStage === 'threeNF' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-xs space-y-1">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300 font-mono text-[10px] uppercase">
                      {NORMALIZATION_DEMO.threeNF.title}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300">{NORMALIZATION_DEMO.threeNF.rule}</p>
                    <p className="text-emerald-600 dark:text-emerald-400 font-bold font-mono text-[11px] pt-1">
                      {NORMALIZATION_DEMO.threeNF.guarantee}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                    {NORMALIZATION_DEMO.threeNF.tables.map((t, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-[11px] block">{t.name}</span>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-[10px]">
                            <thead className="bg-slate-50 dark:bg-slate-800">
                              <tr>
                                {t.columns.map((c, cIdx) => (
                                  <th key={cIdx} className="p-1.5">{c}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                              {t.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cellIdx) => (
                                    <td key={cellIdx} className="p-1.5 text-slate-800 dark:text-slate-200">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicalAndDbWorkbenchModal;
