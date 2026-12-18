import React, { useState } from 'react';
import {
  Sparkles, Flame, ChevronDown, ChevronUp, Zap, ArrowRight
} from 'lucide-react';

/**
 * 5 Must-Know Key Points Executive Box (top of every unit, Collapsible)
 */
const UnitExecutiveSummaryCard = ({ summary }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  if (!summary) return null;
  return (
    <div className="mb-6 rounded-2xl border border-brand-200/90 dark:border-brand-900/60 bg-brand-50/50 dark:bg-brand-950/20 overflow-hidden shadow-xs transition-all">
      {/* Clickable Header Bar */}
      <div
        className="p-3.5 sm:p-4 flex items-center justify-between cursor-pointer select-none bg-brand-100/60 dark:bg-brand-900/30 hover:bg-brand-100/90 dark:hover:bg-brand-900/40 transition-colors"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <div className="flex items-center gap-2.5">
          <Flame className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
            5 Must-Know Key Points &amp; Executive Summary
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 font-bold">
            High Yield
          </span>
        </div>
        <button
          type="button"
          className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>{isCollapsed ? 'Show Summary' : 'Hide Summary'}</span>
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Collapsible Content */}
      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-4 border-t border-brand-100 dark:border-brand-900/40">
          {/* 5 Key Points */}
          {summary.key_points && summary.key_points.length > 0 && (
            <div>
              <ol className="space-y-2">
                {summary.key_points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-snug">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-black flex items-center justify-center mt-0.5 font-mono">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Memory Mnemonic */}
          {summary.mnemonic && (
            <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex gap-3 items-start">
              <Sparkles className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-black text-teal-800 dark:text-teal-300 uppercase tracking-wide">
                  {summary.mnemonic_title || 'Memory Mnemonic'}:
                </span>
                <span className="ml-2 text-xs font-bold text-teal-900 dark:text-teal-100 font-mono">
                  {summary.mnemonic}
                </span>
                {summary.mnemonic_explanation && (
                  <p className="mt-1 text-xs text-teal-700 dark:text-teal-300 leading-relaxed">
                    {summary.mnemonic_explanation}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Core Formula / Rule */}
          {summary.core_rule_formula && (
            <div className="p-3 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 text-xs font-mono text-emerald-300 flex items-start gap-2 shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{summary.core_rule_formula}</span>
            </div>
          )}

          {/* Pathway Flow */}
          {summary.pathway_flow && summary.pathway_flow.length > 0 && (
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2 font-mono">
                Step-by-Step Flow:
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {summary.pathway_flow.map((step, si) => (
                  <React.Fragment key={si}>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-brand-200 dark:border-brand-800 text-brand-800 dark:text-brand-200 text-xs font-semibold shadow-2xs">
                      {step}
                    </span>
                    {si < summary.pathway_flow.length - 1 && (
                      <ArrowRight className="w-3 h-3 text-brand-400 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UnitExecutiveSummaryCard;
