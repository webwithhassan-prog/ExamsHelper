import React, { useState, useEffect } from 'react';
import {
  X, Printer, ShieldCheck, Sparkles, BookOpen, StickyNote,
  AlertTriangle, CheckCircle2, Download, Bookmark, FileText
} from 'lucide-react';
import { mcqAPI } from '../api/client';

/**
 * ExamMorningSurvivalSheetModal - Personalized Exam-Hall Survival Sheet
 * Combines unit formulas, student sticky notes, and missed exam MCQs into an A4 printable sheet.
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */
export default function ExamMorningSurvivalSheetModal({ isOpen, onClose, unit }) {
  const [stickyNotes, setStickyNotes] = useState([]);
  const [mistakes, setMistakes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !unit) return;

    // 1. Load student's sticky notes from localStorage
    try {
      const stored = localStorage.getItem(`prepvault_sticky_notes_${unit.id}`);
      if (stored) {
        setStickyNotes(JSON.parse(stored));
      } else {
        setStickyNotes([]);
      }
    } catch {
      setStickyNotes([]);
    }

    // 2. Fetch student's mistake notebook items for this subject
    setLoading(true);
    mcqAPI.getMistakes()
      .then((res) => {
        const allMistakes = res.data || [];
        // Filter for this unit or subject
        const relevant = allMistakes.filter((m) => m.unit_id === unit.id || !m.unit_id);
        setMistakes(relevant.slice(0, 5));
      })
      .catch(() => {
        setMistakes([]);
      })
      .finally(() => setLoading(false));
  }, [isOpen, unit]);

  const handlePrint = () => {
    window.__prepvault_allow_print = true;
    window.print();
    setTimeout(() => {
      window.__prepvault_allow_print = false;
    }, 1500);
  };

  if (!isOpen || !unit) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-800/60 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Exam-Morning 1-Page Survival Sheet
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                High-yield formula synthesis + your pinned notes + missed question reminders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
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

        {/* Printable Sheet Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 font-sans text-slate-900 dark:text-slate-100 print:p-0 print:overflow-visible">
          {/* Header */}
          <div className="border-b-2 border-slate-900 dark:border-slate-700 pb-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                PrepVault PK • Quick Revision Sheet
              </span>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white mt-1">
                {unit.title}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Unit {unit.unit_number} • Subject: {unit.subject_name || unit.subject_code} • Reference: {unit.reference_textbook || 'Standard University Syllabus'}
              </p>
            </div>

            <div className="text-right hidden sm:block">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 uppercase">
                Last-Minute Exam Vault
              </span>
              <p className="text-[10px] font-mono text-slate-400 mt-1">
                Generated {new Date().toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>

          {/* Section 1: Golden Exam Takeaways */}
          {unit.executive_summary && (
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                <span>5 Must-Know Exam Takeaways &amp; Core Formula</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {unit.executive_summary.must_know_key_points?.map((point, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-full bg-brand-500 text-white font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed text-slate-800 dark:text-slate-200">{point}</span>
                  </div>
                ))}
              </div>

              {/* Core Formula Box */}
              {unit.executive_summary.core_formula && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-indigo-700 dark:text-indigo-300">
                      High-Yield Governing Formula / Clinical Rule:
                    </span>
                    <p className="font-mono font-bold text-indigo-950 dark:text-indigo-100">
                      {unit.executive_summary.core_formula}
                    </p>
                  </div>
                  {unit.executive_summary.mnemonic && (
                    <div className="text-right">
                      <span className="text-[10px] font-mono font-bold uppercase text-amber-700 dark:text-amber-300">
                        Memory Mnemonic:
                      </span>
                      <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                        "{unit.executive_summary.mnemonic}"
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Section 2: Student's Personal Sticky Notes */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-1.5">
              <StickyNote className="w-3.5 h-3.5 text-amber-500" />
              <span>Your Personal Revision Notes ({stickyNotes.length})</span>
            </h3>

            {stickyNotes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stickyNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 text-xs text-amber-950 dark:text-amber-100 space-y-1 shadow-2xs"
                  >
                    <p className="leading-relaxed font-sans">{note.text}</p>
                    <span className="text-[9px] font-mono text-amber-700 dark:text-amber-400 block">
                      Pinned {new Date(note.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No personal sticky notes pinned for this unit yet. (Tip: Use the Sticky Note tool in Reader mode while studying).
              </p>
            )}
          </div>

          {/* Section 3: High-Yield Pitfalls & Missed Questions Watchlist */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              <span>High-Yield Trap Watchlist (Common Student Pitfalls)</span>
            </h3>

            <div className="space-y-2 text-xs">
              {mistakes.length > 0 ? (
                mistakes.map((m, idx) => (
                  <div
                    key={m.id || idx}
                    className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-1"
                  >
                    <p className="font-bold text-rose-950 dark:text-rose-100 leading-snug">
                      {m.stem}
                    </p>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      <strong className="text-emerald-700 dark:text-emerald-400">Correct Option: </strong>
                      {m.correct_option} — {m.explanation}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">No recorded mistakes for this unit! </span>
                  Always remember: read the question stem carefully for negative qualifiers ("EXCEPT", "NOT", "LEAST likely").
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>PrepVault PK • Medical &amp; CS Academic Platform</span>
            <span>https://prepvault.pk</span>
          </div>
        </div>
      </div>
    </div>
  );
}
