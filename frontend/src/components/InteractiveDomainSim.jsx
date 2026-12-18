import React, { useState, useEffect } from 'react';
import {
  Activity, HeartPulse, Cpu, Zap, RotateCcw, CheckCircle2,
  AlertTriangle, ShieldCheck, Stethoscope, Sliders, ArrowRight,
  FlaskConical, Check, Play, ChevronRight, Binary, Award
} from 'lucide-react';
import { soundSynth } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';

/**
 * InteractiveDomainSim - Embedded inside Tab 3 of ReaderPage.jsx
 * 1. BSN Live Bedside ICU Patient Monitor (5 Scenarios, Animated Rhythm, Hemodynamic Response)
 * 2. BS CS Live Digital Logic & Flip-Flop Simulator (NAND/XOR, 4x1 MUX, Adders, JK/D/T Flip-Flops)
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */

// ----------------- BSN ICU SCENARIOS -----------------
const ICU_SCENARIOS = [
  {
    id: 'anaphylaxis',
    name: 'Anaphylactic Shock',
    tag: 'Post-Antibiotic Emergency',
    history: 'A 22-year-old female develops acute laryngeal stridor, extensive facial angioedema, and diffuse urticaria 7 minutes post IV Ceftriaxone.',
    baseline: { hr: 138, bp: '70/40', spo2: 84, rr: 34, ph: 7.28 },
    target: { hr: 82, bp: '118/76', spo2: 99, rr: 16, ph: 7.39 },
    ecgType: 'Sinus Tachycardia (138 bpm)',
    interventions: [
      { id: 'epi', name: 'IV/IM Epinephrine (0.3mg 1:1000)', rationale: 'First-line alpha-1 vasoconstriction & beta-2 bronchodilation to reverse airway obstruction and restore perfusion.' },
      { id: 'saline', name: 'Normal Saline Bolus (1000mL 0.9% IV)', rationale: 'Restores circulating intravascular volume against severe anaphylactic capillary leak and vasodilation.' },
      { id: 'o2', name: 'High-Flow O2 via Non-Rebreather (15L/min)', rationale: 'Immediately elevates arterial oxygen saturation to treat critical hypoxia from laryngeal edema.' },
      { id: 'hydrocort', name: 'Hydrocortisone 200mg + Diphenhydramine 50mg IV', rationale: 'Prevents late-phase biphasic anaphylaxis recurrence 4 to 8 hours post-exposure.' }
    ]
  },
  {
    id: 'septic',
    name: 'Septic Shock',
    tag: 'ICU Severe Sepsis Protocol',
    history: 'A 68-year-old male with pyelonephritis presents with warm flushed skin, bounding pulses, confusion, and serum lactate of 4.8 mmol/L.',
    baseline: { hr: 130, bp: '78/42', spo2: 91, rr: 30, ph: 7.22 },
    target: { hr: 86, bp: '115/72', spo2: 98, rr: 18, ph: 7.38 },
    ecgType: 'Severe Tachycardia with Wide Pulse Pressure',
    interventions: [
      { id: 'saline', name: 'Normal Saline Bolus (30mL/kg Crystalloid)', rationale: 'Immediate volume expansion within the first hour of sepsis bundle management.' },
      { id: 'antibiotics', name: 'Broad-Spectrum IV Antibiotics (Meropenem)', rationale: 'Rapid microbial clearance within 60 minutes of sepsis identification improves survival.' },
      { id: 'norepi', name: 'Norepinephrine IV Infusion (First-Choice Vasopressor)', rationale: 'Target mean arterial pressure (MAP) >= 65 mmHg when fluid bolus fails to restore perfusion.' },
      { id: 'o2', name: 'High-Flow O2 Therapy', rationale: 'Maintains tissue oxygen delivery under high metabolic hyperdynamic septic demand.' }
    ]
  },
  {
    id: 'hyperkalemia',
    name: 'Severe Hyperkalemia (K+ 7.4 mEq/L)',
    tag: 'Renal / End-Stage Electrolyte Crisis',
    history: 'A 54-year-old chronic hemodialysis patient missed 2 sessions, presenting with profound muscle weakness and palpitations.',
    baseline: { hr: 42, bp: '86/52', spo2: 95, rr: 20, ph: 7.18 },
    target: { hr: 74, bp: '122/78', spo2: 99, rr: 16, ph: 7.36 },
    ecgType: 'Tall Peaked T-Waves, Prolonged PR, Wide QRS',
    interventions: [
      { id: 'calcium', name: 'Calcium Gluconate 10% (10mL IV over 3 mins)', rationale: 'Membrane-stabilizing agent that immediately antagonizes cardiac toxicity without altering serum potassium level.' },
      { id: 'insulin_dex', name: 'Regular Insulin 10U + 50% Dextrose 50mL IV', rationale: 'Drives extracellular potassium into intracellular compartment via Na+/K+ ATPase stimulation.' },
      { id: 'bicarb', name: 'Sodium Bicarbonate (50 mEq IV Infusion)', rationale: 'Shifts potassium intracellularly by exchanging with hydrogen ions in severe metabolic acidosis.' },
      { id: 'albuterol', name: 'Nebulized Albuterol (Salbutamol 10–20mg)', rationale: 'Beta-2 agonist that additionally shifts potassium into hepatocytes and skeletal muscle cells.' }
    ]
  },
  {
    id: 'aspirin',
    name: 'Aspirin (Salicylate) Toxicity',
    tag: 'Clinical Toxicology Emergency',
    history: 'An 19-year-old student ingested 40 tablets of Aspirin 300mg, presenting with severe tinnitus, marked tachypnea, vomiting, and confusion.',
    baseline: { hr: 118, bp: '104/64', spo2: 96, rr: 36, ph: 7.49 },
    target: { hr: 80, bp: '120/75', spo2: 99, rr: 16, ph: 7.40 },
    ecgType: 'Sinus Tachycardia with Mixed Respiratory/Metabolic Acid-Base Disturbance',
    interventions: [
      { id: 'bicarb', name: 'Sodium Bicarbonate IV (Urine Alkalinization pH > 7.5)', rationale: 'Ion trapping: converts lipid-soluble salicylic acid into ionized salicylate which cannot cross blood-brain barrier and is eliminated in urine.' },
      { id: 'charcoal', name: 'Activated Charcoal (50g via Nasogastric Tube)', rationale: 'Adsorbs remaining unabsorbed salicylate in gastrointestinal tract if presenting early.' },
      { id: 'saline', name: 'Normal Saline Bolus + Potassium Supplementation', rationale: 'Restores volume and hypokalemia; potassium is essential because hypokalemia impairs urinary alkalinization.' },
      { id: 'o2', name: 'High-Flow O2 & ICU Observation', rationale: 'Supports non-cardiogenic pulmonary edema risk and metabolic acidosis compensation.' }
    ]
  },
  {
    id: 'bradycardia',
    name: 'Symptomatic Sinus Bradycardia',
    tag: 'ACLS Emergency Protocol',
    history: 'A 60-year-old male on high-dose beta-blockers presents with presyncope, diaphoresis, and profound dizziness.',
    baseline: { hr: 34, bp: '74/46', spo2: 93, rr: 14, ph: 7.36 },
    target: { hr: 72, bp: '116/74', spo2: 98, rr: 16, ph: 7.39 },
    ecgType: 'Severe Sinus Bradycardia (34 bpm)',
    interventions: [
      { id: 'atropine', name: 'Atropine 1mg IV Rapid Bolus (Stat)', rationale: 'First-line antimuscarinic that blocks vagal parasympathetic stimulation to accelerate SA node automaticity.' },
      { id: 'pacing', name: 'Transcutaneous Cardiac Pacing (TCP)', rationale: 'Definitive emergency external pacing for hemodynamically unstable bradycardia refractory to atropine.' },
      { id: 'saline', name: 'Normal Saline Bolus (500mL IV)', rationale: 'Maintains venous return and ventricular preload during low cardiac output state.' },
      { id: 'o2', name: 'High-Flow O2 Therapy', rationale: 'Prevents myocardial ischemia secondary to low coronary perfusion pressure.' }
    ]
  }
];

export default function InteractiveDomainSim({ isMedical = true, subjectCode = 'ANAT-101' }) {
  // Global Mode Switch: 'icu_monitor' vs 'dld_sandbox'
  const isMedCode = isMedical || subjectCode.startsWith('ANAT') || subjectCode.startsWith('FON') || subjectCode.startsWith('MICR') || subjectCode.startsWith('PHARM');
  const [activeDomain, setActiveDomain] = useState(isMedCode ? 'icu_monitor' : 'dld_sandbox');

  // ----------------- BSN ICU STATE -----------------
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);
  const [appliedInterventions, setAppliedInterventions] = useState(new Set());
  const [patientStabilized, setPatientStabilized] = useState(false);

  const scenario = ICU_SCENARIOS[selectedScenarioIdx];

  const handleApplyIntervention = (item) => {
    if (appliedInterventions.has(item.id)) return;
    soundSynth.init();
    soundSynth.playSuccess();

    const updated = new Set(appliedInterventions);
    updated.add(item.id);
    setAppliedInterventions(updated);

    if (updated.size === scenario.interventions.length) {
      setPatientStabilized(true);
      soundSynth.playLevelUp();
      gamificationAPI.awardXP(40, 'virtual_ward_sim', `Stabilized ICU: ${scenario.name}`).catch(() => {});
    }
  };

  const handleResetScenario = (idx = selectedScenarioIdx) => {
    setSelectedScenarioIdx(idx);
    setAppliedInterventions(new Set());
    setPatientStabilized(false);
  };

  // Interpolate vitals based on ratio of applied interventions
  const ratio = appliedInterventions.size / scenario.interventions.length;
  const currentHr = Math.round(scenario.baseline.hr + (scenario.target.hr - scenario.baseline.hr) * ratio);
  const currentSpo2 = Math.round(scenario.baseline.spo2 + (scenario.target.spo2 - scenario.baseline.spo2) * ratio);
  const currentRr = Math.round(scenario.baseline.rr + (scenario.target.rr - scenario.baseline.rr) * ratio);
  const currentPh = (scenario.baseline.ph + (scenario.target.ph - scenario.baseline.ph) * ratio).toFixed(2);
  const currentBp = patientStabilized ? scenario.target.bp : (appliedInterventions.size > 1 ? '98/62' : scenario.baseline.bp);

  // ----------------- BS CS DLD SANDBOX STATE -----------------
  const [dldTool, setDldTool] = useState('gates'); // 'gates' | 'mux' | 'adder' | 'flipflops'

  // Gate Inputs
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);
  const [inC, setInC] = useState(1);

  // 4x1 MUX Inputs
  const [muxD, setMuxD] = useState([1, 0, 1, 1]); // D0, D1, D2, D3
  const [muxS1, setMuxS1] = useState(0);
  const [muxS0, setMuxS0] = useState(0);

  // Adder Inputs
  const [adderA, setAdderA] = useState(1);
  const [adderB, setAdderB] = useState(1);
  const [adderCin, setAdderCin] = useState(0);

  // Flip-Flop States
  const [ffType, setFfType] = useState('JK'); // 'JK' | 'D' | 'T'
  const [ffJ, setFfJ] = useState(1);
  const [ffK, setFfK] = useState(1);
  const [ffD, setFfD] = useState(1);
  const [ffT, setFfT] = useState(1);
  const [ffQ, setFfQ] = useState(0);
  const [clockPulseActive, setClockPulseActive] = useState(false);

  // Clock Pulse Trigger
  const triggerClockPulse = () => {
    soundSynth.init();
    soundSynth.playClick();
    setClockPulseActive(true);

    setTimeout(() => {
      setClockPulseActive(false);
      if (ffType === 'JK') {
        if (ffJ === 0 && ffK === 0) {
          // No change
        } else if (ffJ === 0 && ffK === 1) {
          setFfQ(0);
        } else if (ffJ === 1 && ffK === 0) {
          setFfQ(1);
        } else if (ffJ === 1 && ffK === 1) {
          // Toggle
          setFfQ((prev) => (prev === 1 ? 0 : 1));
        }
      } else if (ffType === 'D') {
        setFfQ(ffD);
      } else if (ffType === 'T') {
        setFfQ((prev) => (ffT === 1 ? (prev === 1 ? 0 : 1) : prev));
      }
    }, 150);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Domain Switcher */}
      <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Interactive Subject Simulator:
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveDomain('icu_monitor')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeDomain === 'icu_monitor'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>BSN Bedside ICU Monitor</span>
          </button>

          <button
            onClick={() => setActiveDomain('dld_sandbox')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeDomain === 'dld_sandbox'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>BS CS Logic Circuit Sandbox</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION 1: BSN LIVE BEDSIDE ICU PATIENT MONITOR          */}
      {/* ======================================================== */}
      {activeDomain === 'icu_monitor' && (
        <div className="space-y-5">
          {/* Scenario Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {ICU_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                onClick={() => handleResetScenario(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  selectedScenarioIdx === idx
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                <span>{sc.name}</span>
                {selectedScenarioIdx === idx && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                )}
              </button>
            ))}
          </div>

          {/* High-Fidelity ICU Bedside Monitor Screen */}
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-950 text-white border-2 border-slate-800 shadow-xl space-y-5 font-mono">
            {/* Top Monitor Status Bar */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="font-bold tracking-wider text-slate-300">BED 04 • ICU MONITOR</span>
                <span className="text-slate-500">|</span>
                <span className="text-amber-400 uppercase font-bold">{scenario.tag}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                  patientStabilized
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800 animate-pulse'
                }`}>
                  {patientStabilized ? 'PATIENT STABILIZED' : 'HEMODYNAMIC CRISIS'}
                </span>
                <button
                  onClick={() => handleResetScenario()}
                  className="text-slate-400 hover:text-white transition flex items-center gap-1 text-[11px]"
                  title="Reset Scenario"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Dynamic Animated ECG Waveform */}
            <div className="relative h-20 bg-slate-900/80 rounded-2xl border border-slate-800/80 overflow-hidden flex items-center p-3">
              <div className="absolute inset-0 bg-grid-slate-800/30"></div>
              {/* Animated SVG Rhythm Strip */}
              <svg className="w-full h-12 stroke-emerald-400 fill-none" preserveAspectRatio="none" viewBox="0 0 500 100">
                <path
                  d="M0,50 L50,50 L60,40 L70,55 L80,50 L100,50 L110,10 L120,90 L130,50 L150,50 L170,45 L180,50 L250,50 L260,40 L270,55 L280,50 L300,50 L310,10 L320,90 L330,50 L350,50 L370,45 L380,50 L450,50 L460,40 L470,55 L480,50 L500,50"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={patientStabilized ? 'stroke-emerald-400' : 'stroke-rose-400'}
                />
              </svg>
              <div className="absolute top-2 left-3 text-[10px] text-slate-400 uppercase font-sans">
                Lead II ECG Rhythm: <span className="text-white font-mono">{scenario.ecgType}</span>
              </div>
            </div>

            {/* Vitals Digital Readouts */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-sans">
              {/* HR */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 text-center">
                <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 block">
                  HR (bpm)
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-emerald-400 mt-1 block">
                  {currentHr}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Norm: 60–100</span>
              </div>

              {/* BP */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-rose-500/30 text-center">
                <span className="text-[10px] font-mono uppercase font-bold text-rose-400 block">
                  BP (mmHg)
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-rose-400 mt-1 block">
                  {currentBp}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">MAP &gt; 65</span>
              </div>

              {/* SpO2 */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 text-center">
                <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 block">
                  SpO2 (%)
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-cyan-400 mt-1 block">
                  {currentSpo2}%
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Norm: ≥ 95%</span>
              </div>

              {/* RR */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-blue-500/30 text-center">
                <span className="text-[10px] font-mono uppercase font-bold text-blue-400 block">
                  RR (/min)
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-blue-400 mt-1 block">
                  {currentRr}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Norm: 12–20</span>
              </div>

              {/* Arterial pH */}
              <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-slate-900/90 border border-amber-500/30 text-center">
                <span className="text-[10px] font-mono uppercase font-bold text-amber-400 block">
                  Arterial pH
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-amber-400 mt-1 block">
                  {currentPh}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Norm: 7.35–7.45</span>
              </div>
            </div>

            {/* Patient Clinical History */}
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 font-sans leading-relaxed">
              <span className="font-bold text-amber-300 font-mono uppercase text-[11px] block mb-0.5">
                Clinical Presentation &amp; Triage:
              </span>
              {scenario.history}
            </div>
          </div>

          {/* Bedside Nursing Intervention Actions */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Bedside Interventions &amp; Pharmacotherapy
                </h4>
                <p className="text-xs text-slate-500">
                  Select the clinical interventions to stabilize your patient's hemodynamics.
                </p>
              </div>

              <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                {appliedInterventions.size} of {scenario.interventions.length} Applied
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scenario.interventions.map((item, idx) => {
                const isApplied = appliedInterventions.has(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => handleApplyIntervention(item)}
                    disabled={isApplied}
                    className={`p-4 rounded-2xl border text-left transition flex items-start gap-3.5 ${
                      isApplied
                        ? 'border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-100'
                        : 'border-slate-200 dark:border-slate-800 hover:border-emerald-500 bg-white dark:bg-slate-900 hover:shadow-xs'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                      isApplied
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {isApplied ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-bold leading-snug">{item.name}</div>
                      {isApplied && (
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
                          <strong>Clinical Rationale:</strong> {item.rationale}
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

      {/* ======================================================== */}
      {/* SECTION 2: BS CS DIGITAL LOGIC & FLIP-FLOP SANDBOX      */}
      {/* ======================================================== */}
      {activeDomain === 'dld_sandbox' && (
        <div className="space-y-5">
          {/* Sub-tool Switcher */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl p-1 shadow-2xs">
            {[
              { id: 'gates', label: 'Universal NAND/XOR Gates' },
              { id: 'mux', label: '4x1 Multiplexer (MUX)' },
              { id: 'adder', label: 'Half & Full Adder' },
              { id: 'flipflops', label: 'Sequential Flip-Flops (JK / D / T)' }
            ].map((tool) => (
              <button
                key={tool.id}
                onClick={() => setDldTool(tool.id)}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  dldTool === tool.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tool.label}
              </button>
            ))}
          </div>

          {/* --- SUBTOOL 1: GATES --- */}
          {dldTool === 'gates' && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Live Logic Gate Evaluator with Wire States
                  </h4>
                  <p className="text-xs text-slate-500">
                    Toggle inputs A and B to observe real-time gate outputs and live truth-table highlighting.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-500">Inputs:</span>
                  <button
                    onClick={() => setInA((prev) => (prev === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs transition ${
                      inA === 1 ? 'bg-emerald-500 text-white ring-2 ring-emerald-300' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    A = {inA}
                  </button>
                  <button
                    onClick={() => setInB((prev) => (prev === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs transition ${
                      inB === 1 ? 'bg-emerald-500 text-white ring-2 ring-emerald-300' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    B = {inB}
                  </button>
                </div>
              </div>

              {/* Gate Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: 'AND', val: inA & inB, expr: 'A · B' },
                  { name: 'OR', val: inA | inB, expr: 'A + B' },
                  { name: 'NAND', val: (inA & inB) === 1 ? 0 : 1, expr: '(A · B)′' },
                  { name: 'NOR', val: (inA | inB) === 1 ? 0 : 1, expr: '(A + B)′' },
                  { name: 'XOR', val: inA ^ inB, expr: 'A ⊕ B' },
                  { name: 'XNOR', val: (inA ^ inB) === 1 ? 0 : 1, expr: '(A ⊕ B)′' },
                  { name: 'NOT A', val: inA === 1 ? 0 : 1, expr: 'A′' },
                  { name: 'NOT B', val: inB === 1 ? 0 : 1, expr: 'B′' }
                ].map((g) => (
                  <div
                    key={g.name}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-2 text-center"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span className="font-bold">{g.name}</span>
                      <span>{g.expr}</span>
                    </div>

                    <div className={`text-3xl font-mono font-black ${
                      g.val === 1 ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'
                    }`}>
                      {g.val}
                    </div>

                    <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                      Wire: {g.val === 1 ? 'HIGH (5V)' : 'LOW (0V)'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* --- SUBTOOL 2: 4x1 MULTIPLEXER --- */}
          {dldTool === 'mux' && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    4-to-1 Line Multiplexer (MUX)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Formula: Y = S1′S0′D0 + S1′S0D1 + S1S0′D2 + S1S0D3
                  </p>
                </div>

                {/* Select Lines */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-500">Select Lines:</span>
                  <button
                    onClick={() => setMuxS1((prev) => (prev === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs ${
                      muxS1 === 1 ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    S1 = {muxS1}
                  </button>
                  <button
                    onClick={() => setMuxS0((prev) => (prev === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs ${
                      muxS0 === 1 ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    S0 = {muxS0}
                  </button>
                </div>
              </div>

              {/* Data Lines & Output */}
              {(() => {
                const activeLine = (muxS1 << 1) | muxS0;
                const outputY = muxD[activeLine];

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                    {/* Inputs D0..D3 */}
                    <div className="space-y-2">
                      <span className="text-xs font-mono uppercase font-bold text-slate-500">
                        Data Inputs (Tap to Toggle):
                      </span>
                      {muxD.map((bit, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            const updated = [...muxD];
                            updated[idx] = updated[idx] === 1 ? 0 : 1;
                            setMuxD(updated);
                          }}
                          className={`w-full p-2.5 rounded-xl text-xs font-mono font-bold flex items-center justify-between border transition ${
                            idx === activeLine
                              ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span>D{idx}</span>
                          <span className={`px-2 py-0.5 rounded font-black ${
                            bit === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}>
                            {bit}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* MUX Chip Representation */}
                    <div className="p-6 rounded-2xl bg-indigo-900 text-white text-center space-y-2 border border-indigo-700 shadow-sm">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-300">
                        4x1 MUX IC 74153
                      </span>
                      <div className="text-xs font-mono font-bold text-indigo-200">
                        Active Channel: <span className="text-amber-400 font-black text-sm">D{activeLine}</span>
                      </div>
                      <div className="text-[11px] text-indigo-200 font-sans">
                        Routing input D{activeLine} straight to Output Y
                      </div>
                    </div>

                    {/* Output Y */}
                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-1">
                      <span className="text-xs font-mono uppercase font-bold text-slate-500">
                        Output Y
                      </span>
                      <div className={`text-4xl font-mono font-black ${
                        outputY === 1 ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'
                      }`}>
                        {outputY}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        Y = D{activeLine} = {outputY}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* --- SUBTOOL 3: ADDER --- */}
          {dldTool === 'adder' && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    1-Bit Full Adder
                  </h4>
                  <p className="text-xs text-slate-500">
                    Sum = A ⊕ B ⊕ Cin | Cout = AB + Cin(A ⊕ B)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAdderA((p) => (p === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs ${
                      adderA === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    A = {adderA}
                  </button>
                  <button
                    onClick={() => setAdderB((p) => (p === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs ${
                      adderB === 1 ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    B = {adderB}
                  </button>
                  <button
                    onClick={() => setAdderCin((p) => (p === 1 ? 0 : 1))}
                    className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs ${
                      adderCin === 1 ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Cin = {adderCin}
                  </button>
                </div>
              </div>

              {/* Adder Results */}
              {(() => {
                const sum = adderA ^ adderB ^ adderCin;
                const cout = (adderA & adderB) | (adderCin & (adderA ^ adderB));

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-center space-y-1">
                      <span className="text-xs font-mono uppercase font-bold text-emerald-800 dark:text-emerald-300">
                        Sum (S)
                      </span>
                      <div className="text-3xl font-mono font-black text-emerald-600 dark:text-emerald-400">
                        {sum}
                      </div>
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono">
                        {adderA} ⊕ {adderB} ⊕ {adderCin} = {sum}
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-center space-y-1">
                      <span className="text-xs font-mono uppercase font-bold text-indigo-800 dark:text-indigo-300">
                        Carry Out (Cout)
                      </span>
                      <div className="text-3xl font-mono font-black text-indigo-600 dark:text-indigo-400">
                        {cout}
                      </div>
                      <span className="text-[10px] text-indigo-700 dark:text-indigo-300 font-mono">
                        Next-stage carry propagation
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* --- SUBTOOL 4: SEQUENTIAL FLIP-FLOPS --- */}
          {dldTool === 'flipflops' && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Sequential Flip-Flop Simulator &amp; Clock Pulse
                  </h4>
                  <p className="text-xs text-slate-500">
                    Edge-triggered bistable multivibrators with state transitions Q(t) → Q(t+1).
                  </p>
                </div>

                {/* Flip-Flop Selector */}
                <div className="flex items-center gap-1.5">
                  {['JK', 'D', 'T'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setFfType(t)}
                      className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition ${
                        ffType === t
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {t} Flip-Flop
                    </button>
                  ))}
                </div>
              </div>

              {/* Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                {/* Inputs */}
                <div className="space-y-3">
                  <span className="text-xs font-mono uppercase font-bold text-slate-500">
                    Inputs:
                  </span>
                  {ffType === 'JK' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setFfJ((p) => (p === 1 ? 0 : 1))}
                        className={`flex-1 py-2 rounded-xl text-xs font-mono font-bold border ${
                          ffJ === 1 ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        J = {ffJ}
                      </button>
                      <button
                        onClick={() => setFfK((p) => (p === 1 ? 0 : 1))}
                        className={`flex-1 py-2 rounded-xl text-xs font-mono font-bold border ${
                          ffK === 1 ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        K = {ffK}
                      </button>
                    </div>
                  )}

                  {ffType === 'D' && (
                    <button
                      onClick={() => setFfD((p) => (p === 1 ? 0 : 1))}
                      className={`w-full py-2 rounded-xl text-xs font-mono font-bold border ${
                        ffD === 1 ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      D (Data) = {ffD}
                    </button>
                  )}

                  {ffType === 'T' && (
                    <button
                      onClick={() => setFfT((p) => (p === 1 ? 0 : 1))}
                      className={`w-full py-2 rounded-xl text-xs font-mono font-bold border ${
                        ffT === 1 ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      T (Toggle) = {ffT}
                    </button>
                  )}

                  {/* Big Clock Pulse Button */}
                  <button
                    onClick={triggerClockPulse}
                    className={`w-full py-3 rounded-2xl text-xs font-mono font-black flex items-center justify-center gap-2 transition shadow-md ${
                      clockPulseActive
                        ? 'bg-amber-400 text-slate-950 scale-98'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'
                    }`}
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    <span>Send Clock Pulse (↑ Edge)</span>
                  </button>
                </div>

                {/* State Readouts Q & Q' */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-3">
                  <span className="text-xs font-mono uppercase font-bold text-slate-500">
                    Outputs (Q &amp; Q′)
                  </span>

                  <div className="flex items-center justify-center gap-6">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 block">Q (Output)</span>
                      <span className={`text-3xl font-mono font-black ${
                        ffQ === 1 ? 'text-emerald-500' : 'text-slate-400'
                      }`}>
                        {ffQ}
                      </span>
                    </div>

                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-700"></div>

                    <div>
                      <span className="text-[10px] font-mono text-slate-400 block">Q′ (Inverted)</span>
                      <span className={`text-3xl font-mono font-black ${
                        ffQ === 0 ? 'text-emerald-500' : 'text-slate-400'
                      }`}>
                        {ffQ === 1 ? 0 : 1}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Next State Function Explainer */}
                <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-xs text-indigo-950 dark:text-indigo-200 space-y-1.5 font-mono">
                  <span className="font-bold flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" />
                    <span>Characteristic Equation:</span>
                  </span>
                  {ffType === 'JK' && (
                    <>
                      <div>Q(t+1) = J·Q′ + K′·Q</div>
                      <div className="text-[11px] text-indigo-800 dark:text-indigo-300 font-sans">
                        {ffJ === 1 && ffK === 1
                          ? 'J=1, K=1: Toggle Mode (Q flips on each clock edge).'
                          : ffJ === 1 && ffK === 0
                          ? 'J=1, K=0: Set Mode (Q forced to 1).'
                          : ffJ === 0 && ffK === 1
                          ? 'J=0, K=1: Reset Mode (Q forced to 0).'
                          : 'J=0, K=0: Memory / No-Change State.'}
                      </div>
                    </>
                  )}
                  {ffType === 'D' && (
                    <>
                      <div>Q(t+1) = D</div>
                      <div className="text-[11px] text-indigo-800 dark:text-indigo-300 font-sans">
                        Next state copies input D on the rising clock edge.
                      </div>
                    </>
                  )}
                  {ffType === 'T' && (
                    <>
                      <div>Q(t+1) = T ⊕ Q</div>
                      <div className="text-[11px] text-indigo-800 dark:text-indigo-300 font-sans">
                        When T=1, state toggles on each clock pulse.
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
