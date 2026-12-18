import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Award, HelpCircle, ArrowRight } from 'lucide-react';
import { gamificationAPI } from '../api/client';
import { playSuccessChime } from '../utils/audioSynth';

export default function InlineCheckpoint({ checkpoint, onAwardXP }) {
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isAwarded, setIsAwarded] = useState(false);

  if (!checkpoint) return null;

  const handleSelect = async (idx) => {
    if (isAnswered) return;
    setSelectedIdx(idx);
    setIsAnswered(true);

    const isCorrect = idx === checkpoint.correct_option;
    if (isCorrect && !isAwarded) {
      playSuccessChime();
      setIsAwarded(true);
      try {
        await gamificationAPI.awardXP(
          checkpoint.xp_reward || 15,
          'inline_checkpoint',
          checkpoint.section_title || 'Concept Checkpoint'
        );
        if (onAwardXP) onAwardXP(checkpoint.xp_reward || 15);
      } catch (err) {
        // Silently handle if offline or failed
      }
    }
  };

  const isCorrect = selectedIdx === checkpoint.correct_option;

  return (
    <div className="my-8 p-5 sm:p-6 rounded-2xl bg-indigo-50/70 dark:bg-slate-900/90 border border-indigo-100 dark:border-indigo-950/60 shadow-xs space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-mono">
              Concept Checkpoint #{checkpoint.checkpoint_id}
            </span>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {checkpoint.section_title}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/40">
          <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>+{checkpoint.xp_reward || 15} XP</span>
        </div>
      </div>

      {/* Question Stem */}
      <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
        {checkpoint.question}
      </p>

      {/* Options */}
      <div className="grid grid-cols-1 gap-2.5">
        {(checkpoint.options || []).map((opt, idx) => {
          const isSelected = selectedIdx === idx;
          const isTargetCorrect = idx === checkpoint.correct_option;

          let btnClass = 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700';

          if (isAnswered) {
            if (isTargetCorrect) {
              btnClass = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold shadow-xs';
            } else if (isSelected) {
              btnClass = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200 line-through opacity-80';
            } else {
              btnClass = 'bg-slate-100/60 dark:bg-slate-800/40 border-slate-200/50 dark:border-slate-800/50 text-slate-400 dark:text-slate-500 opacity-60';
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={isAnswered}
              className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition flex items-center justify-between gap-3 ${btnClass}`}
            >
              <span>{opt}</span>
              {isAnswered && isTargetCorrect && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {isAnswered && isSelected && !isTargetCorrect && (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation Banner */}
      <AnimatePresence>
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-4 rounded-xl text-xs space-y-1.5 ${
              isCorrect
                ? 'bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-100/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Correct Answer! (+{checkpoint.xp_reward || 15} XP Added)</span>
                </>
              ) : (
                <>
                  <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Concept Review &amp; Explanation:</span>
                </>
              )}
            </div>
            <p className="leading-relaxed opacity-90">{checkpoint.explanation}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

