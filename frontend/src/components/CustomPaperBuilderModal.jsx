import React, { useState, useEffect } from 'react';
import {
  X, Printer, FileCheck2, Check, BookOpen, Layers,
  ShieldCheck, CheckSquare, FileText, RotateCcw, Download,
  GraduationCap, Clock, Award
} from 'lucide-react';
import { catalogAPI, mcqAPI } from '../api/client';

/**
 * CustomPaperBuilderModal - Custom Mid-Term & Final University Paper Generator
 * Formats authentic examination papers for Pakistani universities (UHS, PU, FAST).
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */

// Sample University Curated Subjective SEQs (5 Marks each)
const SAMPLE_SEQS = {
  BSN: [
    { id: 1, title: 'Cardiac Conduction & Heart Sounds', prompt: 'Enumerate the anatomical sequence of the Cardiac Conduction System. Explain the physiological event responsible for the origin of Heart Sound S1 and S2.', marks: 5, rubric: '1.5 marks for pathway, 1.5 marks for S1/S2 mechanism, 2.0 marks for clinical correlation/diagram.' },
    { id: 2, title: 'Renal Countercurrent Multiplier', prompt: 'Describe the countercurrent multiplier mechanism in the Loop of Henle. Explain how medullary osmotic gradient is maintained.', marks: 5, rubric: '2.0 marks for descending/ascending limb permeability, 2.0 marks for vasa recta role, 1.0 mark for diagram.' },
    { id: 3, title: 'Action Potential Phases', prompt: 'Draw and label the Neuronal Action Potential curve. State the specific ionic conductances operating during Depolarization and Repolarization.', marks: 5, rubric: '2.0 marks for curve with values (-70mV, -55mV, +30mV), 2.0 marks for Na+/K+ channels, 1.0 mark for refractory periods.' },
    { id: 4, title: 'Classification of Epithelium', prompt: 'Classify epithelial tissues with distinct anatomical locations. Explain the specialized distension properties of Transitional Epithelium.', marks: 5, rubric: '2.5 marks for classification, 2.5 marks for transitional umbrella cell histology.' },
    { id: 5, title: 'Anaphylactic Shock Management', prompt: 'Outline the immediate bedside nursing care plan and emergency pharmacotherapy for acute anaphylactic shock.', marks: 5, rubric: '2.0 marks for Epinephrine dosage/route, 1.5 marks for airway & fluids, 1.5 marks for late-phase steroids.' }
  ],
  BSCS: [
    { id: 1, title: 'JK Flip-Flop Race-Around Condition', prompt: 'Define the Race-Around condition in level-triggered JK flip-flops. Detail how the Master-Slave JK architecture resolves this hazard.', marks: 5, rubric: '2.0 marks for condition explanation (tp > tpd, J=K=1), 2.0 marks for Master-Slave clock inversion, 1.0 mark for schematic.' },
    { id: 2, title: 'Instruction Pipeline Hazards', prompt: 'Differentiate between Structural, Data, and Control Hazards in a 5-stage RISC instruction pipeline. Explain how Data Forwarding minimizes stalls.', marks: 5, rubric: '3.0 marks for hazard types (1 mark each), 2.0 marks for data bypassing schematic.' },
    { id: 3, title: 'Process State Scheduling Lifecycle', prompt: 'Sketch the complete Process State Transition Diagram (New, Ready, Running, Waiting, Terminated). Describe the events triggering each transition.', marks: 5, rubric: '2.0 marks for state diagram, 3.0 marks for transition triggers and PCB handling.' },
    { id: 4, title: 'Karnaugh Map Minimization', prompt: 'Explain the difference between a Prime Implicant and an Essential Prime Implicant. Outline the algorithmic steps to derive minimal SOP form.', marks: 5, rubric: '2.5 marks for definitions, 2.5 marks for grouping rules and don\'t-care handling.' },
    { id: 5, title: 'OSI vs TCP/IP Encapsulation', prompt: 'Explain the protocol encapsulation and decapsulation process as data traverses from Layer 7 (Application) down to Layer 1 (Physical).', marks: 5, rubric: '2.0 marks for PDU names (Data, Segment, Packet, Frame, Bits), 3.0 marks for header/trailer additions.' }
  ]
};

export default function CustomPaperBuilderModal({ isOpen, onClose, initialSubjectId = null }) {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || '');
  const [subjectUnits, setSubjectUnits] = useState([]);
  const [selectedUnitIds, setSelectedUnitIds] = useState(new Set());
  
  // Paper Configurations
  const [universityHeader, setUniversityHeader] = useState('UHS'); // 'UHS' | 'PU' | 'FAST'
  const [examType, setExamType] = useState('Mid-Term Examination'); // 'Mid-Term Examination' | 'Annual Professional Final Examination'
  const [mcqCount, setMcqCount] = useState(10); // 10 | 15 | 25
  const [seqCount, setSeqCount] = useState(2); // 2 | 3 | 5
  const [paperMode, setPaperMode] = useState('blank'); // 'blank' | 'solved'

  // Generated Paper Content
  const [paperMcqs, setPaperMcqs] = useState([]);
  const [paperSeqs, setPaperSeqs] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    catalogAPI.getSubjects({})
      .then((res) => {
        const subs = Array.isArray(res.data) ? res.data : [];
        setSubjects(subs);
        if (!selectedSubjectId && subs.length > 0) {
          setSelectedSubjectId(subs[0].id.toString());
        }
      })
      .catch(() => {});
  }, []);

  // Update units when subject changes
  useEffect(() => {
    if (!selectedSubjectId) return;
    const sub = subjects.find((s) => s.id.toString() === selectedSubjectId.toString());
    if (sub && sub.units) {
      setSubjectUnits(sub.units);
      // Select first 3 units by default for mid-term
      setSelectedUnitIds(new Set(sub.units.slice(0, 3).map((u) => u.id)));
    } else {
      setSubjectUnits([]);
      setSelectedUnitIds(new Set());
    }
  }, [selectedSubjectId, subjects]);

  // Generate Paper
  const handleGeneratePaper = async () => {
    setIsGenerating(true);
    try {
      const sub = subjects.find((s) => s.id.toString() === selectedSubjectId.toString());
      const isCs = sub?.code?.startsWith('CS') || sub?.code?.startsWith('EE');
      
      // Fetch MCQs for subject
      const mcqRes = await mcqAPI.getQuestions({
        subject_id: Number(selectedSubjectId),
        limit: mcqCount
      });
      const fetchedMcqs = Array.isArray(mcqRes.data) ? mcqRes.data.slice(0, mcqCount) : [];
      setPaperMcqs(fetchedMcqs);

      // Select SEQs
      const pool = isCs ? SAMPLE_SEQS.BSCS : SAMPLE_SEQS.BSN;
      setPaperSeqs(pool.slice(0, seqCount));
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  // Initial generation when modal opens
  useEffect(() => {
    if (isOpen && selectedSubjectId) {
      handleGeneratePaper();
    }
  }, [isOpen, selectedSubjectId, mcqCount, seqCount]);

  const handlePrint = () => {
    window.__prepvault_allow_print = true;
    window.print();
    setTimeout(() => {
      window.__prepvault_allow_print = false;
    }, 1500);
  };

  const selectedSub = subjects.find((s) => s.id.toString() === selectedSubjectId.toString());
  const totalMarks = (paperMcqs.length * 1) + (paperSeqs.length * 5);
  const timeAllowedMins = Math.round(paperMcqs.length * 1.5 + paperSeqs.length * 12);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-5xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-800/60 print:hidden flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Custom University Examination Paper Generator
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Assemble authentic Mid-Term and Final examination papers with printable A4 formatting
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Blank vs Solved Key */}
            <div className="flex items-center bg-slate-200 dark:bg-slate-700 p-0.5 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setPaperMode('blank')}
                className={`px-3 py-1 rounded-lg transition ${
                  paperMode === 'blank' ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Student Paper (Blank)
              </button>
              <button
                type="button"
                onClick={() => setPaperMode('solved')}
                className={`px-3 py-1 rounded-lg transition ${
                  paperMode === 'solved' ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Examiner Marking Key
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Print A4 Paper</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Configuration Bar (Hidden in Print) */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 print:hidden grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          {/* Subject */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Subject:</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code}: {s.name}</option>
              ))}
            </select>
          </div>

          {/* University Preset */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Board Header:</label>
            <select
              value={universityHeader}
              onChange={(e) => setUniversityHeader(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            >
              <option value="UHS">UHS Lahore (COMPASS Scheme)</option>
              <option value="PU">University of the Punjab (OBE)</option>
              <option value="FAST">FAST-NUCES Examination Board</option>
            </select>
          </div>

          {/* Exam Type */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Exam Term:</label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            >
              <option value="Mid-Term Examination">Mid-Term Examination</option>
              <option value="Annual Professional Final Examination">Annual Professional Final</option>
            </select>
          </div>

          {/* Counts */}
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Question Structure:</label>
            <div className="flex items-center gap-2">
              <select
                value={mcqCount}
                onChange={(e) => setMcqCount(Number(e.target.value))}
                className="w-1/2 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold font-mono"
              >
                <option value={10}>10 MCQs</option>
                <option value={15}>15 MCQs</option>
                <option value={25}>25 MCQs</option>
              </select>
              <select
                value={seqCount}
                onChange={(e) => setSeqCount(Number(e.target.value))}
                className="w-1/2 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold font-mono"
              >
                <option value={2}>2 SEQs</option>
                <option value={3}>3 SEQs</option>
                <option value={5}>5 SEQs</option>
              </select>
            </div>
          </div>
        </div>

        {/* Printable Examination Paper Sheet */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-6 flex-1 font-serif text-slate-900 dark:text-slate-100 print:p-0 print:overflow-visible print:text-black">
          {/* Authentic Examination Header */}
          <div className="border-b-2 border-slate-900 pb-4 space-y-2 text-center">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider">
              {universityHeader === 'UHS' && 'University of Health Sciences (UHS) Lahore'}
              {universityHeader === 'PU' && 'University of the Punjab, Lahore — Department of Computer Science'}
              {universityHeader === 'FAST' && 'National University of Computer & Emerging Sciences (FAST-NUCES)'}
            </h2>

            <div className="text-xs sm:text-sm font-semibold uppercase tracking-wide">
              {examType} • Session 2026–2027
            </div>

            <div className="text-sm sm:text-base font-bold">
              Course: {selectedSub?.name} ({selectedSub?.code})
            </div>

            {/* Time & Marks Strip */}
            <div className="pt-2 flex items-center justify-between text-xs font-mono font-bold border-t border-slate-300 mt-2">
              <span>Time Allowed: {timeAllowedMins} Minutes</span>
              <span>Total Marks: {totalMarks}</span>
            </div>

            {/* Candidate Info Box for Student Copy */}
            {paperMode === 'blank' && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono text-left p-2 border border-slate-400 rounded">
                <div>Candidate Name: _________________</div>
                <div>Roll No: [ ___ - ___ - ___ ]</div>
                <div>Invigilator Sign: _______________</div>
              </div>
            )}
          </div>

          {/* SECTION I: OBJECTIVE TYPE (MCQs) */}
          <div className="space-y-4">
            <div className="border-b border-slate-400 pb-1 flex items-center justify-between font-sans">
              <span className="font-bold text-xs uppercase tracking-wider">
                Section I: Objective Examination ({paperMcqs.length} Marks — 1 Mark Each)
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Attempt all questions. Each item has one best answer.
              </span>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              {paperMcqs.map((q, idx) => (
                <div key={q.id || idx} className="space-y-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start gap-2">
                    <span className="font-bold font-mono">Q{idx + 1}.</span>
                    <span className="font-medium leading-relaxed">{q.stem}</span>
                  </div>

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-6 font-sans text-xs">
                    {[
                      { letter: 'A', text: q.option_a },
                      { letter: 'B', text: q.option_b },
                      { letter: 'C', text: q.option_c },
                      { letter: 'D', text: q.option_d }
                    ].map((opt) => {
                      const isCorrect = paperMode === 'solved' && q.correct_option === opt.letter;
                      return (
                        <div
                          key={opt.letter}
                          className={`p-1.5 rounded flex items-center gap-2 ${
                            isCorrect ? 'bg-emerald-100 dark:bg-emerald-950 font-bold text-emerald-900 dark:text-emerald-200' : ''
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full border border-slate-400 flex items-center justify-center font-mono text-[10px]">
                            {opt.letter}
                          </span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Solved Explanation Box */}
                  {paperMode === 'solved' && (
                    <div className="ml-6 p-2 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] font-sans text-slate-700 dark:text-slate-300">
                      <strong>Marking Key: </strong>Option {q.correct_option} — {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* SECTION II: SUBJECTIVE TYPE (SEQs) */}
          <div className="space-y-5 pt-4">
            <div className="border-b border-slate-400 pb-1 flex items-center justify-between font-sans">
              <span className="font-bold text-xs uppercase tracking-wider">
                Section II: Short Essay Questions (SEQs) ({paperSeqs.length * 5} Marks — 5 Marks Each)
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Write concise answers with labeled diagrams where applicable.
              </span>
            </div>

            <div className="space-y-6">
              {paperSeqs.map((seq, idx) => (
                <div key={seq.id || idx} className="space-y-2">
                  <div className="flex items-start justify-between gap-3 text-xs sm:text-sm">
                    <div className="flex items-start gap-2">
                      <span className="font-bold font-mono">Q{paperMcqs.length + idx + 1}.</span>
                      <span className="font-semibold leading-relaxed">{seq.prompt}</span>
                    </div>
                    <span className="font-mono font-bold text-xs shrink-0">[ {seq.marks} Marks ]</span>
                  </div>

                  {/* Blank writing lines in student copy */}
                  {paperMode === 'blank' ? (
                    <div className="space-y-3 pt-2">
                      <div className="border-b border-dashed border-slate-300 h-6"></div>
                      <div className="border-b border-dashed border-slate-300 h-6"></div>
                      <div className="border-b border-dashed border-slate-300 h-6"></div>
                    </div>
                  ) : (
                    /* Solved Key & Rubric in Examiner copy */
                    <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs font-sans text-indigo-950 dark:text-indigo-200 space-y-1">
                      <span className="font-bold block text-indigo-700 dark:text-indigo-300 font-mono text-[10px] uppercase">
                        Examiner Scoring Rubric:
                      </span>
                      <p>{seq.rubric}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-400 pt-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>Prepared via PrepVault PK • Accredited University Blueprint</span>
            <span>Page 1 of 1 — END OF QUESTION PAPER</span>
          </div>
        </div>
      </div>
    </div>
  );
}
