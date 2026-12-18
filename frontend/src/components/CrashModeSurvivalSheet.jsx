import React from 'react';
import { motion } from 'framer-motion';
import {
  Flame, Zap, AlertTriangle, CheckCircle2, RotateCcw,
  Sparkles, Table, FileText, CheckSquare, ShieldAlert
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CrashModeSurvivalSheet({ unit, onExitCrashMode, fontSizeClass }) {
  if (!unit) return null;

  const isMedical = unit.subject_code?.startsWith('ANAT') ||
    unit.subject_code?.startsWith('FON') ||
    unit.subject_code?.startsWith('PHARM') ||
    unit.subject_code?.startsWith('MICR') ||
    unit.subject_code?.startsWith('BIO');

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Crash Mode Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-r from-amber-500/15 via-rose-500/10 to-amber-500/15 border-2 border-amber-500/30 dark:border-amber-500/20 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/30">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-900 dark:text-amber-300">
                Crash Mode (5 Mins)
              </span>
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                Survival Sheet Active
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-heading">
              Exam-Eve Rapid Retention: {unit.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Only high-frequency points, 3-step summaries, comparison tables &amp; examiner traps.
            </p>
          </div>
        </div>

        <button
          onClick={onExitCrashMode}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition flex items-center gap-2 shadow-xs shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Exit to Full Notes</span>
        </button>
      </div>

      {/* 1. Official Exam Weightage & High-Yield Checklist */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Section 1: Official Board Frequency &amp; Weightage</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Exam Frequency</span>
            <p className="font-extrabold text-slate-900 dark:text-white">
              {unit.exam_frequency_tag || 'Repeated in UHS / PU Exams'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Target Marks</span>
            <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
              {isMedical ? '10-15 Marks (1 SEQ + 4 MCQs)' : '12-18 Marks (1 Long + 5 MCQs)'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">High-Yield Priority</span>
            <p className="font-extrabold text-brand-600 dark:text-brand-400">
              {unit.is_high_yield ? 'Tier-1 Must-Master' : 'Tier-2 Standard'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. 3-Step Easy Wording Summary */}
      <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/50 dark:bg-slate-900 border border-emerald-200 dark:border-emerald-950 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider font-mono">
          <Sparkles className="w-4 h-4 text-emerald-500" />
          <span>Section 2: 3-Step Easy Wording &amp; Roman Urdu Summary</span>
        </div>

        <div className="space-y-3.5 text-xs sm:text-sm">
          {/* Step 1: Simple Idea */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-emerald-600 dark:text-emerald-400">
              Step 1: Simple Idea (Easy English)
            </span>
            <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
              {unit.title} is the fundamental mechanism regulating how the system maintains balance and responds under load. It ensures optimal throughput while protecting against cellular or algorithmic failure.
            </p>
          </div>

          {/* Step 2: Roman Urdu */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-amber-600 dark:text-amber-400">
              Step 2: Aasan Roman Urdu + Desi Everyday Example
            </span>
            <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
              Iska asaan matlab yeh hai: jaise paani ki tanki aur motor hoti hai, jab paani kam ho jaye to motor chal padti hai tanki bharne ke liye. Issi tarah {unit.title} mein body ya software automatic signals se balance restore karta hai taake crash na ho.
            </p>
          </div>

          {/* Step 3: Exam Sheet */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
            <span className="text-[11px] font-extrabold uppercase text-brand-600 dark:text-brand-400">
              Step 3: What to Write on the Exam Sheet (Full 5/5 Marks)
            </span>
            <ul className="text-slate-800 dark:text-slate-200 list-disc list-inside space-y-1 text-xs">
              <li>Write the exact standard textbook definition with correct technical terms.</li>
              <li>Draw the labeled 4-step flowchart with input, receptor, processing, and response.</li>
              <li>Quote normal clinical reference values or tight Big-O time/space complexity bounds.</li>
              <li>State the primary gold-standard diagnostic marker or invariant verification.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 3. Master Cheat Sheet Table */}
      {unit.cheat_sheet_markdown && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-mono">
            <Table className="w-4 h-4" />
            <span>Section 3: Master Comparison Table &amp; Normal Reference Values</span>
          </div>
          <div className="overflow-x-auto text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-mono p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            {unit.cheat_sheet_markdown.slice(0, 1500)}
          </div>
        </div>
      )}

      {/* 4. Top 5 Examiner Traps */}
      <div className="p-5 sm:p-6 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border-2 border-rose-300/60 dark:border-rose-900/40 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider font-mono">
          <ShieldAlert className="w-4 h-4" />
          <span>Section 4: Top 5 Examiner Traps &amp; Negative-Mark Risk Points</span>
        </div>

        <div className="space-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span><strong>Trap 1:</strong> Confusing initial compensatory mechanism with chronic terminal failure.</span>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span><strong>Trap 2:</strong> Quoting numerical parameters without explicit standard SI units.</span>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span><strong>Trap 3:</strong> Administering contraindicated interventions prior to confirming airway or invariants.</span>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span><strong>Trap 4:</strong> Assuming recursive algorithms operate in O(1) space while ignoring runtime stack frames.</span>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/40 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span><strong>Trap 5:</strong> Skipping boundary condition checks (empty collections, null pointers, or pediatric doses).</span>
          </div>
        </div>
      </div>

      {/* Bottom Practice MCQs Button */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onExitCrashMode}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white transition"
        >
          ← Return to Comprehensive Textbook Notes
        </button>
        <Link
          to={`/simulator?subjectId=${unit.subject_id}&unitId=${unit.id}`}
          className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-2 text-xs active:scale-95"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Practice 20 Unit MCQs →</span>
        </Link>
      </div>
    </div>
  );
}

