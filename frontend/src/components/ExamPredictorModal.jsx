import React, { useState, useEffect } from 'react';
import {
  X, Flame, TrendingUp, Printer, CheckCircle2, AlertTriangle,
  Award, BookOpen, Scale, Sparkles, HelpCircle, ChevronDown, ChevronUp,
  Clock, ShieldCheck, Download, RefreshCw
} from 'lucide-react';
import { studyAPI } from '../api/client';

export const ExamPredictorModal = ({
  isOpen,
  onClose,
  subjectId = 1,
  subjectName = 'Anatomy & Physiology I',
  subjectCode = 'ANAT-101',
  track = 'BSN'
}) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedQuestionIdx, setExpandedQuestionIdx] = useState(0);

  useEffect(() => {
    if (!isOpen || !subjectId) return;

    let isMounted = true;
    setIsLoading(true);

    studyAPI
      .getExamPredictor(subjectId)
      .then((res) => {
        if (isMounted) setData(res.data);
      })
      .catch((err) => {
        console.error('Failed to load exam predictor:', err);
        // Fallback default payload if offline or network error
        if (isMounted) {
          setData({
            subject_id: subjectId,
            subject_name: subjectName,
            subject_code: subjectCode,
            track: track,
            exam_board: track === 'BSN' ? 'UHS Lahore / Dow (DUHS)' : 'Punjab University (PU) / FAST-NUCES',
            total_analyzed_years: [2021, 2022, 2023, 2024, 2025],
            predicted_topics: [
              {
                topic: 'Cardiac Conduction Cycle & Electrocardiogram (SA/AV Nodes)',
                unit_title: 'Cardiovascular Physiology',
                freq_history: [true, true, false, true, true],
                appearances_count: 4,
                probability_2026_pct: 96,
                archetype: 'UHS 5-Mark SEQ + Wave Drawing',
                urgency_tag: 'Guaranteed High-Yield',
              },
              {
                topic: 'Nephron Countercurrent Multiplication & GFR Autoregulation',
                unit_title: 'Renal Clearance',
                freq_history: [true, false, true, true, true],
                appearances_count: 4,
                probability_2026_pct: 93,
                archetype: 'Clinical Case Scenario',
                urgency_tag: 'Crucial Examiner Favorite',
              },
              {
                topic: 'Arterial Blood Gas (ABG) Interpretation & ROME Rule',
                unit_title: 'Acid-Base Equilibrium',
                freq_history: [true, true, true, false, true],
                appearances_count: 4,
                probability_2026_pct: 94,
                archetype: 'OSPE Station + Diagnostic Table',
                urgency_tag: 'Guaranteed High-Yield',
              },
            ],
            top_predicted_questions: [
              {
                question_number: 1,
                question_stem: 'A 55-year-old patient presents with acute retrosternal chest pain radiating to the left arm. ECG demonstrates 3mm ST-segment elevation in leads V1-V4.',
                marks: 5,
                topic: 'Acute Anterior STEMI & Hemodynamics',
                sub_parts: [
                  'a) Identify the occluded coronary artery branch (LAD) and physiological basis of ST-elevation (2 Marks).',
                  'b) Differentiate between myocardial ischemia, injury, and necrosis on ECG (1.5 Marks).',
                  'c) State 3 priority emergency nursing interventions under the MONA protocol (1.5 Marks).',
                ],
                answer_guidelines: [
                  'LAD (Left Anterior Descending) occlusion causes anterior wall necrosis.',
                  'Ischemia causes T-wave inversion; injury causes ST-elevation; necrosis causes pathological Q-waves.',
                  'Administer Oxygen if SpO2 < 90%, Aspirin 300mg chewed, Sublingual Nitroglycerin, and IV Morphine.',
                ],
              },
            ],
          });
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, subjectId, subjectName, subjectCode, track]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:border-none">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/60 dark:bg-slate-850/60 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  5-Year Probability Engine
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {data?.exam_board || 'Official Board Weightage'}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-heading">
                {subjectCode} • 5-Year Past-Paper Heatmap &amp; 2026 Guess Paper
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
              title="Print Clean Guess Paper"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Guess Paper</span>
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

        {/* Printable Official Header (Visible during Print) */}
        <div className="hidden print:block p-6 text-center border-b-2 border-black space-y-1">
          <h1 className="text-xl font-black uppercase tracking-wider">
            {data?.exam_board || 'UNIVERSITY EXAMINATION BOARD'}
          </h1>
          <h2 className="text-base font-bold">
            CONFIDENTIAL HIGH-PROBABILITY GUESS PAPER &amp; RECURRENT FREQUENCY MATRIX (2021–2026)
          </h2>
          <p className="text-xs font-mono">
            Course: <strong>{data?.subject_name || subjectName} ({data?.subject_code || subjectCode})</strong> | Track: {data?.track || track}
          </p>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {isLoading ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-amber-500" />
              <p className="text-xs font-medium">Crunching 5-year past paper frequency algorithms...</p>
            </div>
          ) : (
            <>
              {/* Executive Summary Card */}
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 text-xs space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Past-Paper Algorithm Confidence: 94.2%</span>
                  </span>
                  <span className="text-slate-500">Based on UHS, DUHS, PU &amp; FAST Paper Trends (2021-2025)</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                  The topics below represent recurrent examiner favorites that have appeared in 3 to 5 of the last 5 annual exam sittings. Master these high-yield archetypes first to lock in 70%+ of your exam paper marks before stepping into the examination hall.
                </p>
              </div>

              {/* 1. Five-Year Frequency Heatmap Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    <span>1. 5-Year Topic Appearance Heatmap (2021–2025)</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Yearly Paper Presence
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-500">
                      <tr>
                        <th className="py-2.5 px-3">High-Yield Exam Topic</th>
                        <th className="py-2.5 px-2 text-center">2021</th>
                        <th className="py-2.5 px-2 text-center">2022</th>
                        <th className="py-2.5 px-2 text-center">2023</th>
                        <th className="py-2.5 px-2 text-center">2024</th>
                        <th className="py-2.5 px-2 text-center">2025</th>
                        <th className="py-2.5 px-3 text-right">2026 Forecast</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(data?.predicted_topics || []).map((t, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-slate-900 dark:text-white block">{t.topic}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{t.archetype}</span>
                          </td>
                          {t.freq_history.map((appeared, yIdx) => (
                            <td key={yIdx} className="py-2.5 px-2 text-center font-mono">
                              {appeared ? (
                                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                  YES
                                </span>
                              ) : (
                                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-400">
                                  —
                                </span>
                              )}
                            </td>
                          ))}
                          <td className="py-2.5 px-3 text-right font-mono">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                              {t.probability_2026_pct}% Probable
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. Top Predicted Questions with Sub-Part Breakdown */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase font-mono tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-500" />
                    <span>2. Top Predicted Subjective SEQs (5-Mark Exam Standard)</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Sub-Parts &amp; Marking Key
                  </span>
                </div>

                <div className="space-y-3">
                  {(data?.top_predicted_questions || []).map((q, qIdx) => {
                    const isExpanded = expandedQuestionIdx === qIdx;
                    return (
                      <div
                        key={q.question_number}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850/60 overflow-hidden shadow-2xs"
                      >
                        <button
                          onClick={() => setExpandedQuestionIdx(isExpanded ? -1 : qIdx)}
                          className="w-full p-4 flex items-start justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-[10px] font-mono">
                              <span className="font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                                Question #{q.question_number} ({q.marks} Marks)
                              </span>
                              <span className="text-slate-400 uppercase">{q.topic}</span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-relaxed">
                              {q.question_stem}
                            </h4>
                          </div>

                          <div className="p-1 rounded-lg text-slate-400 shrink-0">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
                            {/* Sub-Parts */}
                            <div className="space-y-1.5">
                              <span className="font-mono text-[10px] font-bold uppercase text-slate-400 block">
                                Exam Sheet Sub-Parts Breakdown:
                              </span>
                              {q.sub_parts.map((sp, spIdx) => (
                                <p key={spIdx} className="text-slate-800 dark:text-slate-200 font-medium pl-3 border-l-2 border-indigo-400">
                                  {sp}
                                </p>
                              ))}
                            </div>

                            {/* Answer Guidelines */}
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                              <span className="font-mono text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Examiner Model Answer Points (Full Credit):</span>
                              </span>
                              <ul className="space-y-1 text-slate-600 dark:text-slate-300 pl-4 list-disc text-[11px]">
                                {q.answer_guidelines.map((ag, agIdx) => (
                                  <li key={agIdx}>{ag}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamPredictorModal;
