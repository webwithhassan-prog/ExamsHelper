import React, { useState } from 'react';
import {
  X, FileSpreadsheet, Sparkles, BookOpen, Award, CheckCircle2,
  HelpCircle, Copy, Save, RotateCcw, Loader2, Check, ArrowRight,
  ShieldCheck, MessageSquare, Layers, FileText
} from 'lucide-react';
import { aiAPI, gamificationAPI } from '../api/client';
import { soundSynth } from '../utils/audioSynth';

/**
 * HandoutConverterModal - Teacher Handout / Slide Paste Converter
 * Synthesizes raw lecture text into PrepVault 3-Step Easy Notes, Flashcards & MCQs.
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */

const SAMPLE_BSN = `Cardiac Cycle and Wiggers Diagram
- Ventricular systole begins with isovolumetric ventricular contraction.
- Mitral and tricuspid valves snap shut producing the first heart sound (S1).
- Left ventricular pressure rises steeply until it exceeds aortic diastolic pressure (80 mmHg).
- Aortic valve opens resulting in rapid ventricular ejection phase.
- Ventricular diastole begins with closure of aortic and pulmonary semilunar valves producing the second heart sound (S2).
- Isovolumetric relaxation follows where all four heart valves are temporarily closed.`;

const SAMPLE_CS = `Instruction Pipelining and Hazard Analysis
- Basic 5-stage RISC instruction pipeline: Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), Write Back (WB).
- Ideal throughput achieves 1 instruction per clock cycle with balanced stage latencies.
- Structural Hazards occur when hardware resources cannot support simultaneous execution.
- Data Hazards occur when an instruction depends on the result of a previous instruction still in the pipeline (RAW, WAR, WAW dependencies).
- Data forwarding or operand bypassing eliminates pipeline stalls by routing ALU output directly to the next stage inputs.
- Control Hazards occur due to conditional branches; resolved using dynamic branch prediction buffers.`;

export default function HandoutConverterModal({ isOpen, onClose }) {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [domain, setDomain] = useState('medical'); // 'medical' | 'cs'
  const [loading, setLoading] = useState(false);
  const [convertedResult, setConvertedResult] = useState(null);
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' | 'flashcards' | 'mcqs'
  const [selectedMcqAnswers, setSelectedMcqAnswers] = useState({});
  const [revealedFlashcards, setRevealedFlashcards] = useState(new Set());
  const [isSaved, setIsSaved] = useState(false);

  const handleConvert = async () => {
    if (!rawText.trim() || loading) return;
    setLoading(true);
    soundSynth.init();

    try {
      const res = await aiAPI.convertHandout({
        title: title.trim() || (domain === 'cs' ? 'Computer Science Lecture Note' : 'Medical Lecture Handout'),
        raw_text: rawText.trim(),
        domain: domain
      });

      setConvertedResult(res.data);
      soundSynth.playSuccess();
      gamificationAPI.awardXP(30, 'handout_convert', 'Handout Synthesized').catch(() => {});
    } catch (err) {
      console.error('Failed to convert handout:', err);
      soundSynth.playError();
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToNotebook = () => {
    if (!convertedResult) return;
    try {
      const existing = JSON.parse(localStorage.getItem('prepvault_custom_handouts') || '[]');
      const newEntry = {
        id: Date.now(),
        title: convertedResult.title,
        domain,
        savedAt: new Date().toISOString(),
        data: convertedResult
      };
      localStorage.setItem('prepvault_custom_handouts', JSON.stringify([newEntry, ...existing]));
      setIsSaved(true);
      soundSynth.playSuccess();
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) {
      console.error('Failed to save handout:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
              <FileSpreadsheet className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Teacher Handout &amp; Slide Synthesizer
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400 text-slate-950 uppercase">
                  3-Step AI Notes
                </span>
              </div>
              <p className="text-xs text-indigo-100">
                Paste any teacher slides, PDF text, or syllabus notes to generate Roman Urdu analogies &amp; exam MCQs
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {!convertedResult ? (
            /* Input View */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Academic Domain:
                  </span>
                  <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setDomain('medical')}
                      className={`px-3 py-1 rounded-lg transition ${
                        domain === 'medical' ? 'bg-brand-500 text-white shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      BSN / Medical
                    </button>
                    <button
                      type="button"
                      onClick={() => setDomain('cs')}
                      className={`px-3 py-1 rounded-lg transition ${
                        domain === 'cs' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      BS CS / Engineering
                    </button>
                  </div>
                </div>

                {/* Quick Sample Fill Buttons */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400 font-mono text-[10px] uppercase font-bold">Sample:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setTitle('Cardiac Cycle & Wiggers Diagram');
                      setRawText(SAMPLE_BSN);
                      setDomain('medical');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-200 text-[11px]"
                  >
                    BSN Cardiology
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTitle('Instruction Pipelining & Hazards');
                      setRawText(SAMPLE_CS);
                      setDomain('cs');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-200 text-[11px]"
                  >
                    BS CS Pipelining
                  </button>
                </div>
              </div>

              {/* Title Input */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Lecture / Slide Topic Title:
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Week 4: Renal Tubular Clearance or Chapter 8: Cache Memory Mapping"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Raw Textarea */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Paste Teacher Handout Text or Slide Bullets:
                </label>
                <textarea
                  rows={9}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste raw text copied from PowerPoint slides, lecture handouts, or teacher WhatsApp notes here..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-brand-500 font-mono"
                />
              </div>

              {/* Action Button */}
              <div className="flex items-center justify-end pt-2">
                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={!rawText.trim() || loading}
                  className="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 shadow-xs active:scale-95"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Synthesizing Lecture Handout...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Convert to PrepVault 3-Step Notes &amp; MCQs</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Converted Result View */
            <div className="space-y-5">
              {/* Top Result Actions */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3 flex-wrap">
                <div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white">
                    {convertedResult.title}
                  </h4>
                  <span className="text-xs text-slate-500">
                    Structured 3-Step Synthesis • {domain === 'cs' ? 'BS CS Track' : 'BSN Track'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveToNotebook}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs ${
                      isSaved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{isSaved ? 'Saved to Vault' : 'Save Note'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setConvertedResult(null);
                      setRawText('');
                      setTitle('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Convert Another</span>
                  </button>
                </div>
              </div>

              {/* Segmented Sub-Tabs */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl text-xs">
                {[
                  { id: 'notes', label: '1. 3-Step Notes & Bullets', icon: BookOpen },
                  { id: 'flashcards', label: `2. Flashcards (${convertedResult.generated_flashcards.length})`, icon: Sparkles },
                  { id: 'mcqs', label: `3. Practice MCQs (${convertedResult.generated_mcqs.length})`, icon: ShieldCheck }
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`flex-1 py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
                        activeTab === t.id
                          ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: 3-STEP NOTES & BULLETS */}
              {activeTab === 'notes' && (
                <div className="space-y-5 text-xs sm:text-sm">
                  {/* 5 Executive Takeaways */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>5 Executive Takeaways from Lecture Text</span>
                    </span>
                    <ul className="space-y-1.5 list-disc list-inside text-slate-800 dark:text-slate-200 leading-relaxed">
                      {convertedResult.executive_takeaways.map((pt, i) => (
                        <li key={i}>{pt.replace(/\*\*/g, '')}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Easy English Synthesis */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-brand-500" />
                      <span>Step 1: Simple Idea (Easy English)</span>
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                      {convertedResult.easy_english_summary}
                    </p>
                  </div>

                  {/* Aasan Roman Urdu + Desi Analogy */}
                  <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-1.5">
                    <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Step 2: Aasan Roman Urdu + Desi Analogy</span>
                    </span>
                    <p className="text-indigo-900 dark:text-indigo-200 leading-relaxed font-sans">
                      {convertedResult.roman_urdu_analogy}
                    </p>
                  </div>

                  {/* What to write in exam sheet */}
                  <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2">
                    <span className="text-xs font-bold text-amber-950 dark:text-amber-100 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Step 3: What to Write in Exam Sheet (5-Mark Rubric)</span>
                    </span>
                    <div className="space-y-1.5 text-xs text-amber-950 dark:text-amber-200">
                      {convertedResult.exam_sheet_bullets.map((b, i) => (
                        <div key={i} className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-amber-200/60 dark:border-amber-800/40">
                          {b.replace(/\*\*/g, '')}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ACTIVE RECALL FLASHCARDS */}
              {activeTab === 'flashcards' && (
                <div className="space-y-3">
                  <span className="text-xs text-slate-500 block">
                    Click any flashcard to flip and reveal the examiner rationale.
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {convertedResult.generated_flashcards.map((fc, i) => {
                      const isRevealed = revealedFlashcards.has(i);
                      return (
                        <div
                          key={i}
                          onClick={() => {
                            const updated = new Set(revealedFlashcards);
                            if (isRevealed) updated.delete(i);
                            else updated.add(i);
                            setRevealedFlashcards(updated);
                          }}
                          className={`p-4 rounded-2xl border cursor-pointer select-none transition-all flex flex-col justify-between min-h-[140px] ${
                            isRevealed
                              ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-brand-500 shadow-2xs'
                          }`}
                        >
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                            {isRevealed ? 'Model Answer' : `Card ${i + 1} (Tap to Flip)`}
                          </span>

                          <div className="my-auto py-2 text-xs sm:text-sm font-semibold leading-relaxed">
                            {isRevealed ? fc.a : fc.q}
                          </div>

                          <span className="text-[10px] text-slate-400">
                            {isRevealed ? 'Click to show question' : 'Click to reveal answer'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: GENERATED PRACTICE MCQS */}
              {activeTab === 'mcqs' && (
                <div className="space-y-4">
                  {convertedResult.generated_mcqs.map((mcq, idx) => {
                    const selected = selectedMcqAnswers[idx];
                    const isAnswered = selected !== undefined;
                    const isCorrect = selected === mcq.correct_option;

                    return (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                          <span className="font-bold">QUESTION {idx + 1} OF {convertedResult.generated_mcqs.length}</span>
                          {isAnswered && (
                            <span className={`font-bold ${isCorrect ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {isCorrect ? 'CORRECT (+10 XP)' : 'INCORRECT'}
                            </span>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                          {mcq.stem}
                        </p>

                        <div className="space-y-1.5">
                          {mcq.options.map((opt, oIdx) => {
                            const letter = ['A', 'B', 'C', 'D'][oIdx];
                            const isChosen = selected === letter;
                            const isTarget = mcq.correct_option === letter;

                            let btnStyle = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300';
                            if (isAnswered) {
                              if (isTarget) btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-bold';
                              else if (isChosen) btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                            }

                            return (
                              <button
                                key={letter}
                                onClick={() => {
                                  if (!isAnswered) {
                                    setSelectedMcqAnswers({ ...selectedMcqAnswers, [idx]: letter });
                                    if (letter === mcq.correct_option) {
                                      soundSynth.playSuccess();
                                    } else {
                                      soundSynth.playError();
                                    }
                                  }
                                }}
                                className={`w-full p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${btnStyle}`}
                              >
                                <span className="w-5 h-5 rounded-full border flex items-center justify-center font-mono font-bold text-[10px] shrink-0">
                                  {letter}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                            <strong>Rationale: </strong>{mcq.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
