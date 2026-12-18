import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, ChevronDown, ChevronUp, Sparkles,
  AlertTriangle, Volume2, Search, CheckCircle2
} from 'lucide-react';

export default function ExternalVivaAccordion({ vivaList }) {
  const [expandedIds, setExpandedIds] = useState(new Set([1])); // First item expanded by default
  const [searchQuery, setSearchQuery] = useState('');

  if (!vivaList || vivaList.length === 0) return null;

  const toggleExpand = (id) => {
    const updated = new Set(expandedIds);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    setExpandedIds(updated);
  };

  const expandAll = () => {
    setExpandedIds(new Set(vivaList.map((item) => item.q_id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const filtered = vivaList.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.question?.toLowerCase().includes(q) ||
      item.spoken_answer?.toLowerCase().includes(q) ||
      item.roman_urdu_hint?.toLowerCase().includes(q) ||
      item.examiner_trap?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="my-8 space-y-4">
      {/* Header Bar */}
      <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold font-heading">
              Top 10 External Examiner Viva Questions
            </h3>
            <p className="text-xs text-slate-400">
              UHS, PNC, PU &amp; FAST High-Yield Oral Board Questions &amp; Spoken Answers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={expandAll}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition"
          >
            Reveal All
          </button>
          <button
            onClick={collapseAll}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter viva questions by topic, keyword, or trap..."
          className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500/20 transition"
        />
      </div>

      {/* Accordion Items */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const isExpanded = expandedIds.has(item.q_id);

          return (
            <div
              key={item.q_id}
              className={`rounded-2xl border transition-all ${
                isExpanded
                  ? 'bg-white dark:bg-slate-900 border-brand-200 dark:border-brand-900/60 shadow-xs'
                  : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/90 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {/* Question Header (Tap to Reveal) */}
              <button
                onClick={() => toggleExpand(item.q_id)}
                className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-3 select-none"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                    Q{item.q_id}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {item.question}
                  </h4>
                </div>

                <div className="shrink-0 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* Revealable Content */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="px-4 pb-5 sm:px-5 sm:pb-5 pt-0 space-y-3.5 border-t border-slate-100 dark:border-slate-800"
                  >
                    {/* 1. Spoken English Answer */}
                    <div className="mt-3 p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Spoken English Answer (Examiner Full Marks Script):</span>
                      </div>
                      <p className="text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed font-medium">
                        "{item.spoken_answer}"
                      </p>
                    </div>

                    {/* 2. Roman Urdu Intuition */}
                    {item.roman_urdu_hint && (
                      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Aasan Roman Urdu Concept &amp; Memory Tip:</span>
                        </div>
                        <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                          {item.roman_urdu_hint}
                        </p>
                      </div>
                    )}

                    {/* 3. External Examiner Trap */}
                    {item.examiner_trap && (
                      <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900 dark:text-rose-300">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          <span>Examiner Trap &amp; Common Viva Red Flag:</span>
                        </div>
                        <p className="text-xs text-rose-950 dark:text-rose-200 leading-relaxed">
                          {item.examiner_trap}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

