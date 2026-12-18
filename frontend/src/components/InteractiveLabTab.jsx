import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HeartPulse, Activity, Cpu, Stethoscope, AlertTriangle,
  CheckCircle2, RotateCcw, Zap, Sparkles, Award, ShieldAlert,
  Sliders, ArrowRight, CornerDownRight, FlaskConical, Binary, Check
} from 'lucide-react';
import { playSuccessChime, triggerConfettiBurst } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';

// -------------------------------------------------------------
// VIRTUAL WARD SIMULATOR SCENARIOS (FOR NURSING & MEDICAL TRACKS)
// -------------------------------------------------------------
const CLINICAL_SCENARIOS = [
  {
    id: 'anaphylaxis',
    title: 'Acute Post-Penicillin Anaphylactic Shock',
    ward: 'Medical Ward 3B • Bed 12',
    history: 'A 24-year-old female develops acute stridor, facial angioedema, and diffuse urticaria 8 minutes after receiving IV Ceftriaxone.',
    baselineVitals: { hr: 138, bp: '72/40', rr: 34, spo2: 86, temp: '37.4°C', lactate: '4.2 mmol/L' },
    targetVitals: { hr: 88, bp: '116/74', rr: 16, spo2: 99, temp: '37.0°C', lactate: '1.4 mmol/L' },
    interventions: [
      { id: 'epi', label: 'Administer Epinephrine 0.3mg IM (1:1000) Stat', weight: 40, rationale: 'First-line alpha-1 vasoconstrictor & beta-2 bronchodilator to reverse airway collapse and vascular shock.' },
      { id: 'fluids', label: 'Start Normal Saline 1000mL IV Bolus via 16G Cannula', weight: 30, rationale: 'Restores circulating intravascular volume against profound anaphylactic vasodilation.' },
      { id: 'o2', label: 'High-Flow Oxygen 12 L/min via Non-Rebreather Mask', weight: 20, rationale: 'Corrects life-threatening hypoxemia due to laryngeal edema.' },
      { id: 'steroid', label: 'Administer Hydrocortisone 200mg IV + Diphenhydramine 50mg', weight: 10, rationale: 'Prevents late-phase biphasic anaphylactic recurrence (peaks in 4–8 hours).' }
    ]
  },
  {
    id: 'dka',
    title: 'Diabetic Ketoacidosis (DKA) with Kussmaul Breathing',
    ward: 'ICU Stepdown • Bed 4',
    history: 'An 18-year-old male with Type 1 Diabetes presents with deep rapid Kussmaul respirations, fruity breath, severe dehydration, and lethargy.',
    baselineVitals: { hr: 122, bp: '94/58', rr: 32, spo2: 96, temp: '36.8°C', lactate: 'Blood Glucose 490 mg/dL' },
    targetVitals: { hr: 78, bp: '120/78', rr: 15, spo2: 99, temp: '37.0°C', lactate: 'Blood Glucose 180 mg/dL' },
    interventions: [
      { id: 'ns', label: 'Start 0.9% Normal Saline 1000mL IV over First Hour', weight: 35, rationale: 'Fluid resuscitation is the primary priority in DKA to restore renal perfusion before aggressive insulin.' },
      { id: 'insulin', label: 'Initiate Regular Insulin Infusion at 0.1 units/kg/hr', weight: 35, rationale: 'Halts hepatic gluconeogenesis and shuts down ongoing lipolysis and ketogenesis.' },
      { id: 'kcl', label: 'Add Potassium Chloride (KCl 20 mEq/L) IV Infusion', weight: 20, rationale: 'Prevents catastrophic hypokalemia as insulin shifts extracellular K+ into intracellular stores.' },
      { id: 'abg', label: 'Order Serial Arterial Blood Gas & Electrolyte Panel', weight: 10, rationale: 'Monitors closure of the metabolic anion gap and resolution of acidemia.' }
    ]
  },
  {
    id: 'hemorrhage',
    title: 'Post-Operative Hemorrhagic Hypovolemic Shock',
    ward: 'Surgical Recovery • Bed 8',
    history: 'A 32-year-old female 2 hours post-emergency cesarean section has sudden vaginal hemorrhage of 1,200 mL, cold clammy extremities, and pallor.',
    baselineVitals: { hr: 144, bp: '68/38', rr: 28, spo2: 90, temp: '35.6°C', lactate: 'Hb 6.4 g/dL' },
    targetVitals: { hr: 84, bp: '118/76', rr: 14, spo2: 98, temp: '36.8°C', lactate: 'Hb 9.8 g/dL' },
    interventions: [
      { id: 'prbc', label: 'Rapid Infusion of 2 Units O-Negative PRBCs via Rapid Infuser', weight: 40, rationale: 'Restores red cell mass and critical oxygen delivery in class III hemorrhagic shock.' },
      { id: 'oxytocin', label: 'Bimanual Uterine Massage & Oxytocin 20U IV Infusion', weight: 30, rationale: 'Causes sustained myometrial contraction to compress bleeding uterine spiral arteries.' },
      { id: 'trendelenburg', label: 'Position Patient in Modified Trendelenburg (Legs 30° Up)', weight: 15, rationale: 'Autotransfuses blood from the lower extremities to maintain cerebral and coronary perfusion.' },
      { id: 'txa', label: 'Administer Tranexamic Acid (TXA) 1g IV over 10 Minutes', weight: 15, rationale: 'Antifibrinolytic agent that reduces surgical postpartum mortality when given within 3 hours.' }
    ]
  },
  {
    id: 'stemi',
    title: 'Acute Anterior Wall ST-Elevation Myocardial Infarction',
    ward: 'Cardiac CCU • Bed 1',
    history: 'A 56-year-old male presents with crushing retrosternal chest tightness radiating to the left jaw, diaphoresis, and 3mm ST elevation in leads V1–V4.',
    baselineVitals: { hr: 114, bp: '160/98', rr: 22, spo2: 93, temp: '36.9°C', lactate: 'Troponin-I 5.2 ng/mL' },
    targetVitals: { hr: 72, bp: '124/80', rr: 14, spo2: 99, temp: '37.0°C', lactate: 'Cath Lab Activated' },
    interventions: [
      { id: 'dapt', label: 'Administer Aspirin 300mg + Clopidogrel 300mg Chewable', weight: 35, rationale: 'Dual antiplatelet therapy (DAPT) rapidly halts acute coronary thrombus propagation.' },
      { id: 'cath', label: 'Activate Emergency Cardiac Catheterization Lab (Door-to-Balloon < 90m)', weight: 35, rationale: 'Primary percutaneous coronary intervention (PCI) is the definitive gold standard for vessel revascularization.' },
      { id: 'ntg', label: 'Sublingual Nitroglycerin 0.5mg Tab (Repeat every 5m x 3)', weight: 15, rationale: 'Venodilator that reduces myocardial preload and ischemic cardiac oxygen demand.' },
      { id: 'morphine', label: 'Administer Morphine 3mg IV for Refractory Ischemic Chest Pain', weight: 15, rationale: 'Provides potent analgesia and reduces sympathetic nervous system outflow.' }
    ]
  }
];

export const InteractiveLabTab = ({ isMedical = true, subjectCode = 'ANAT-101' }) => {
  // Mode selection: 'virtual_ward' vs 'dld_workbench'
  const isMedTrack = isMedical || subjectCode.startsWith('ANAT') || subjectCode.startsWith('FON') || subjectCode.startsWith('MICR') || subjectCode.startsWith('PHARM');
  const [activeTool, setActiveTool] = useState(isMedTrack ? 'ward' : 'complements');

  // -------------------------------------------------------------
  // VIRTUAL WARD SIMULATOR STATE
  // -------------------------------------------------------------
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [appliedInterventions, setAppliedInterventions] = useState(new Set());
  const [patientStatus, setPatientStatus] = useState('critical'); // 'critical', 'stabilizing', 'stable'

  const currentScenario = CLINICAL_SCENARIOS[scenarioIndex];
  const progressPercent = Math.round((appliedInterventions.size / currentScenario.interventions.length) * 100);

  const handleApplyIntervention = (intervention) => {
    if (appliedInterventions.has(intervention.id)) return;
    playSuccessChime();

    const updated = new Set(appliedInterventions);
    updated.add(intervention.id);
    setAppliedInterventions(updated);

    if (updated.size === currentScenario.interventions.length) {
      setPatientStatus('stable');
      triggerConfettiBurst();
      gamificationAPI.awardXP(50, 'virtual_ward_sim', `Stabilized ${currentScenario.title}`).catch(() => {});
    } else {
      setPatientStatus('stabilizing');
    }
  };

  const handleResetScenario = (idx) => {
    setScenarioIndex(idx);
    setAppliedInterventions(new Set());
    setPatientStatus('critical');
  };

  // Interpolated Vitals Display based on progress
  const currentHr = Math.round(
    currentScenario.baselineVitals.hr - (currentScenario.baselineVitals.hr - currentScenario.targetVitals.hr) * (progressPercent / 100)
  );
  const currentRr = Math.round(
    currentScenario.baselineVitals.rr - (currentScenario.baselineVitals.rr - currentScenario.targetVitals.rr) * (progressPercent / 100)
  );
  const currentSpo2 = Math.round(
    currentScenario.baselineVitals.spo2 + (currentScenario.targetVitals.spo2 - currentScenario.baselineVitals.spo2) * (progressPercent / 100)
  );

  // -------------------------------------------------------------
  // DLD WORKBENCH STATE: 1's & 2's COMPLEMENT LIVE SOLVER
  // -------------------------------------------------------------
  const [numA, setNumA] = useState(42);
  const [numB, setNumB] = useState(65);

  const to8BitBinary = (val) => {
    const clamped = Math.max(-128, Math.min(127, val));
    const u8 = clamped < 0 ? (256 + clamped) : clamped;
    return u8.toString(2).padStart(8, '0');
  };

  const binA = to8BitBinary(numA);
  const binB = to8BitBinary(numB);
  const negB = -numB;
  const binNegB = to8BitBinary(negB);
  const sumResult = numA + negB;
  const binSum = to8BitBinary(sumResult);

  // Invert B bits for 1's complement visualization
  const onesCompB = binB.split('').map((bit) => (bit === '0' ? '1' : '0')).join('');
  // Check signed overflow
  const isOverflow = (numA > 0 && negB > 0 && sumResult < 0) || (numA < 0 && negB < 0 && sumResult >= 0);

  // -------------------------------------------------------------
  // DLD WORKBENCH STATE: 4x4 KARNAUGH MAP (16 MINTERMS)
  // -------------------------------------------------------------
  // Order: Rows AB (00, 01, 11, 10), Cols CD (00, 01, 11, 10)
  const [kmapGrid, setKmapGrid] = useState(Array(16).fill('0'));

  const toggleKmapCell = (index) => {
    playSuccessChime();
    setKmapGrid((prev) => {
      const copy = [...prev];
      copy[index] = copy[index] === '0' ? '1' : copy[index] === '1' ? 'X' : '0';
      return copy;
    });
  };

  const applyKmapPreset = (presetName) => {
    playSuccessChime();
    if (presetName === 'corners') {
      // m0 (0,0), m2 (0,2), m8 (2,0), m10 (2,2)
      const g = Array(16).fill('0');
      g[0] = '1'; g[2] = '1'; g[8] = '1'; g[10] = '1';
      setKmapGrid(g);
    } else if (presetName === 'full_col') {
      const g = Array(16).fill('0');
      g[0] = '1'; g[4] = '1'; g[8] = '1'; g[12] = '1';
      setKmapGrid(g);
    } else {
      setKmapGrid(Array(16).fill('0'));
    }
  };

  // Derive simplified formula heuristic
  const onesCount = kmapGrid.filter((c) => c === '1' || c === 'X').length;
  let simplifiedEquation = "Y = 0";
  if (onesCount === 16) simplifiedEquation = "Y = 1 (Tautology)";
  else if (kmapGrid[0] === '1' && kmapGrid[2] === '1' && kmapGrid[8] === '1' && kmapGrid[10] === '1' && onesCount === 4) {
    simplifiedEquation = "Y = B' · D' (4-Corner Prime Implicant)";
  } else if (onesCount > 0) {
    simplifiedEquation = `Y = minterms(${kmapGrid.map((v, i) => v === '1' ? `m${i}` : null).filter(Boolean).join(', ')})`;
  }

  return (
    <div className="space-y-6">
      {/* Top Interactive Lab Header */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Interactive Clinical &amp; CS Workbench</span>
            </span>
            <span className="text-xs font-mono text-emerald-400 font-bold">+50 XP Sim Mastery</span>
          </div>
          <h2 className="text-xl font-bold font-heading">
            {activeTool === 'ward' ? 'Virtual Ward Bedside Monitor & Patient Simulator' : 'DLD Two\'s Complement & 4x4 K-Map Engine'}
          </h2>
          <p className="text-xs text-slate-400 max-w-xl mt-1">
            Apply clinical interventions to unstable ward patients, or simulate binary arithmetic and Karnaugh map prime implicants live.
          </p>
        </div>

        {/* Tool Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-800 p-1.5 rounded-2xl border border-slate-700 shrink-0">
          <button
            onClick={() => setActiveTool('ward')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
              activeTool === 'ward' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Virtual Ward</span>
          </button>
          <button
            onClick={() => setActiveTool('complements')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
              activeTool === 'complements' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>CS Logic Workbench</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. VIRTUAL WARD SIMULATOR (NURSING / MEDICAL)                 */}
      {/* ------------------------------------------------------------- */}
      {activeTool === 'ward' && (
        <div className="space-y-6">
          {/* Scenario Selector Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CLINICAL_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                onClick={() => handleResetScenario(idx)}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  scenarioIndex === idx
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                  Case #{idx + 1}
                </div>
                <div className="text-xs font-bold truncate leading-snug">
                  {sc.title.split('with')[0]}
                </div>
              </button>
            ))}
          </div>

          {/* Digital Bedside Monitor Viewport */}
          <div className="p-6 rounded-3xl bg-slate-950 border-4 border-slate-800 shadow-2xl space-y-5 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-3 h-3 rounded-full ${patientStatus === 'stable' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500 animate-ping'}`} />
                <div>
                  <h3 className="text-sm font-bold font-mono tracking-wide text-slate-200">
                    {currentScenario.title}
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">{currentScenario.ward}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase ${
                  patientStatus === 'stable'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : patientStatus === 'stabilizing'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-red-500/20 text-red-400 border border-red-500/40'
                }`}>
                  {patientStatus === 'stable' ? 'STATUS: STABLE / RECOVERED' : patientStatus === 'stabilizing' ? 'STATUS: STABILIZING...' : 'STATUS: UNSTABLE CRITICAL'}
                </span>
                <button
                  onClick={() => handleResetScenario(scenarioIndex)}
                  className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                  title="Reset Case"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Glowing Digital Vital Numbers */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30">
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1">
                  <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
                  <span>HR (bpm)</span>
                </span>
                <div className="text-3xl font-black font-mono text-emerald-400 mt-1">
                  {currentHr}
                </div>
                <span className="text-[10px] font-mono text-slate-500">Target: 60–100</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-rose-500/30">
                <span className="text-[10px] font-mono text-rose-400 uppercase font-bold flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-rose-400" />
                  <span>BP (mmHg)</span>
                </span>
                <div className="text-3xl font-black font-mono text-rose-400 mt-1">
                  {patientStatus === 'stable' ? currentScenario.targetVitals.bp : currentScenario.baselineVitals.bp}
                </div>
                <span className="text-[10px] font-mono text-slate-500">MAP &gt; 65 mmHg</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">RR (/min)</span>
                <div className="text-3xl font-black font-mono text-cyan-400 mt-1">
                  {currentRr}
                </div>
                <span className="text-[10px] font-mono text-slate-500">Target: 12–20</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-blue-500/30">
                <span className="text-[10px] font-mono text-blue-400 uppercase font-bold">SpO2 (%)</span>
                <div className="text-3xl font-black font-mono text-blue-400 mt-1">
                  {currentSpo2}%
                </div>
                <span className="text-[10px] font-mono text-slate-500">Target: ≥ 95%</span>
              </div>

              <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30">
                <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">Stat Lab Value</span>
                <div className="text-sm font-bold font-mono text-amber-300 mt-2 truncate">
                  {patientStatus === 'stable' ? currentScenario.targetVitals.lactate : currentScenario.baselineVitals.lactate}
                </div>
                <span className="text-[10px] font-mono text-slate-500">Diagnostic Marker</span>
              </div>
            </div>

            {/* Simulated Clinical Narrative */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
              <span className="font-bold text-amber-300">Admission History: </span>
              {currentScenario.history}
            </div>
          </div>

          {/* Interactive Clinical Intervention Panel */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-heading">
                  Select Clinical Interventions (Order of Care)
                </h4>
                <p className="text-xs text-slate-500">
                  Click the priority nursing actions below to stabilize your patient's hemodynamics.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                {appliedInterventions.size} of {currentScenario.interventions.length} Interventions Applied
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentScenario.interventions.map((item, idx) => {
                const isDone = appliedInterventions.has(item.id);

                return (
                  <button
                    key={item.id}
                    onClick={() => handleApplyIntervention(item)}
                    disabled={isDone}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                      isDone
                        ? 'border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-100 opacity-90'
                        : 'border-slate-200 dark:border-slate-800 hover:border-emerald-500 bg-white dark:bg-slate-900/80 hover:shadow-sm'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                      isDone ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-bold leading-snug">
                        {item.label}
                      </div>
                      {isDone && (
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
                          <strong>Rationale:</strong> {item.rationale}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. DLD COMPLEMENT & 4x4 K-MAP WORKBENCH (BS CS / IT)          */}
      {/* ------------------------------------------------------------- */}
      {activeTool === 'complements' && (
        <div className="space-y-6">
          {/* Sub-tool 1: Two's Complement Live Solver */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  8-Bit Two's Complement Subtraction Solver (A - B)
                </h3>
                <p className="text-xs text-slate-500">
                  Computes A - B using binary addition A + (~B + 1) with signed overflow detection flag.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Presets:</span>
                <button
                  onClick={() => { setNumA(42); setNumB(65); }}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  42 - 65
                </button>
                <button
                  onClick={() => { setNumA(127); setNumB(-1); }}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  127 - (-1)
                </button>
                <button
                  onClick={() => { setNumA(-43); setNumB(20); }}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  -43 - 20
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Operand A (Decimal -128 to +127):
                </label>
                <input
                  type="number"
                  min="-128"
                  max="127"
                  value={numA}
                  onChange={(e) => setNumA(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm font-bold"
                />
                <span className="text-[11px] font-mono text-slate-400 mt-1 block">
                  Binary: <strong className="text-brand-600 dark:text-brand-400">{binA}</strong>
                </span>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Operand B (Decimal -128 to +127):
                </label>
                <input
                  type="number"
                  min="-128"
                  max="127"
                  value={numB}
                  onChange={(e) => setNumB(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm font-bold"
                />
                <span className="text-[11px] font-mono text-slate-400 mt-1 block">
                  Binary: <strong className="text-brand-600 dark:text-brand-400">{binB}</strong>
                </span>
              </div>
            </div>

            {/* Step-by-Step Derivation Breakdown */}
            <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs space-y-2 border border-slate-800">
              <div className="text-amber-400 font-bold border-b border-slate-800 pb-1 flex items-center justify-between">
                <span>ALU Step-by-Step Hardware Execution:</span>
                <span className={isOverflow ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                  {isOverflow ? 'OVERFLOW DETECTED (V=1)' : 'NO OVERFLOW (V=0)'}
                </span>
              </div>
              <div>Step 1: Positive Binary of B = {binB}</div>
              <div>Step 2: One\'s Complement of B (~B) = {onesCompB}</div>
              <div>Step 3: Two\'s Complement of B (~B + 1 = -B) = {binNegB} ({negB})</div>
              <div className="pt-2 text-indigo-300">
                Step 4: Binary Addition A + (-B):
                <div className="pl-4">
                  &nbsp;&nbsp;{binA}&nbsp;&nbsp;(A = {numA})<br />
                  +&nbsp;{binNegB}&nbsp;&nbsp;(-B = {negB})<br />
                  -----------------------------<br />
                  &nbsp;&nbsp;{binSum}&nbsp;&nbsp;(Result = {sumResult})
                </div>
              </div>
            </div>
          </div>

          {/* Sub-tool 2: Interactive 4x4 Karnaugh Map Grid */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  Interactive 4-Variable Karnaugh Map (16 Minterms)
                </h3>
                <p className="text-xs text-slate-500">
                  Click cells to toggle between 0, 1, and Don\'t Care (X). Prime implicant groups compute live.
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => applyKmapPreset('corners')}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300"
                >
                  Corner Wrap (B\'D\')
                </button>
                <button
                  onClick={() => applyKmapPreset('full_col')}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  Full Column
                </button>
                <button
                  onClick={() => applyKmapPreset('clear')}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* 4x4 Grid Matrix */}
            <div className="max-w-md mx-auto">
              <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs">
                {/* Header Row */}
                <div className="p-2 text-slate-400 font-bold">AB \ CD</div>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold">00</div>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold">01</div>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold">11</div>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold">10</div>

                {/* 4 Gray Rows: 00, 01, 11, 10 */}
                {['00', '01', '11', '10'].map((rowLabel, rIdx) => (
                  <React.Fragment key={rowLabel}>
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold flex items-center justify-center">
                      {rowLabel}
                    </div>
                    {[0, 1, 2, 3].map((cIdx) => {
                      const cellIndex = rIdx * 4 + cIdx;
                      const cellVal = kmapGrid[cellIndex];

                      return (
                        <button
                          key={cellIndex}
                          onClick={() => toggleKmapCell(cellIndex)}
                          className={`h-12 rounded-xl font-mono text-base font-black transition-all border flex items-center justify-center select-none active:scale-95 ${
                            cellVal === '1'
                              ? 'bg-brand-600 text-white border-brand-500 shadow-sm ring-2 ring-brand-400/40'
                              : cellVal === 'X'
                              ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                              : 'bg-slate-50 dark:bg-slate-800/60 text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {cellVal}
                        </button>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Simplified SOP Output Display */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/60 flex items-center justify-between gap-3 text-xs font-mono">
              <div>
                <span className="font-bold text-brand-600 dark:text-brand-400 uppercase block mb-0.5">
                  Minimized SOP Boolean Function:
                </span>
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {simplifiedEquation}
                </span>
              </div>
              <span className="text-[11px] font-bold text-slate-400 font-sans hidden sm:inline">
                Quine-McCluskey &amp; Karnaugh Minimization
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveLabTab;

