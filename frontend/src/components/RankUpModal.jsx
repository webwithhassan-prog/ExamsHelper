import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Award, 
  Crown, 
  Sparkles, 
  Copy, 
  Check, 
  X, 
  Landmark, 
  Zap, 
  ShieldCheck, 
  Share2, 
  GraduationCap,
  Star
} from 'lucide-react';
import { triggerDualCannons, playLevelUpChime } from '../utils/audioSynth';

export default function RankUpModal({ isOpen, onClose, user }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      triggerDualCannons();
      playLevelUpChime();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const studentName = user?.full_name || 'Dr. Student';
  const university = user?.university_name || 'UHS Lahore';
  const rankTitle = user?.rank_title || 'Dean\'s List';
  const xpPoints = user?.xp_points || 3850;

  const handleCopyCertificate = () => {
    const certText = [
      '------------------------------------------------',
      '      PREPVAULT PK - ACADEMIC HONOR ROLL        ',
      '------------------------------------------------',
      `Student Name : ${studentName}`,
      `Campus       : ${university}`,
      `Current Rank : ${rankTitle}`,
      `Total XP     : ${xpPoints.toLocaleString()} XP`,
      `Status       : Top 5% Provincial Leaderboard`,
      '------------------------------------------------',
      'Verified by PrepVault PK Dual Academic & AI Engine',
      'https://prepvault.pk',
    ].join('\n');

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(certText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Dark Backdrop with blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        {/* Rotating Geometric SVG Sunburst / Rays */}
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
          <motion.svg
            width="800"
            height="800"
            viewBox="0 0 800 800"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
            className="w-[700px] h-[700px] sm:w-[900px] sm:h-[900px] text-indigo-500/10 dark:text-indigo-400/15"
          >
            {Array.from({ length: 16 }).map((_, i) => {
              const angle = (i * 360) / 16;
              return (
                <path
                  key={i}
                  d="M400,400 L380,0 L420,0 Z"
                  fill="currentColor"
                  transform={`rotate(${angle} 400 400)`}
                />
              );
            })}
          </motion.svg>
        </div>

        {/* Modal Dialog Card */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 15 }}
          transition={{ type: 'spring', damping: 20, stiffness: 260 }}
          className="relative z-10 w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-900/60 shadow-2xl p-6 sm:p-8 overflow-hidden text-center"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close Ceremony"
          >
            <X className="w-5 h-5" />
          </button>

          {/* 3D Spring Shield Badge */}
          <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-5">
            {/* Glowing outer pulse */}
            <div className="absolute inset-0 rounded-full bg-linear-to-tr from-indigo-500 to-amber-400 blur-xl opacity-40 animate-pulse" />

            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.1 }}
              className="relative w-full h-full rounded-3xl bg-linear-to-tr from-indigo-600 via-indigo-700 to-purple-800 border-2 border-amber-300/60 shadow-xl flex flex-col items-center justify-center text-white p-3"
            >
              <Crown className="w-10 h-10 sm:w-12 sm:h-12 text-amber-300 drop-shadow-md mb-1" />
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-200">
                  Level Up
                </span>
                <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
              </div>
            </motion.div>
          </div>

          {/* Heading */}
          <div className="mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300/50 mb-2">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              Academic Promotion Ceremony
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-heading">
              {rankTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Outstanding discipline and mastery demonstrated across Provincial Past Papers & AI Viva.
            </p>
          </div>

          {/* Student Honor Roll Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-left mb-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600/10 dark:bg-indigo-400/15 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {studentName}
                  </h4>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Landmark className="w-3 h-3 text-slate-400" />
                    <span>{university}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block">
                  Vault XP
                </span>
                <span className="text-sm font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                  {xpPoints.toLocaleString()} XP
                </span>
              </div>
            </div>

            {/* Unlocked Perks list */}
            <div className="mt-3.5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Newly Unlocked Privileges:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Unlimited Viva AI Grader</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>2x Blitz Multiplier</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Award className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>Provincial Hall of Fame</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                  <span>Final Boss Battle Arena</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions: Copy Certificate & Close */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleCopyCertificate}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Certificate Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>Copy Honor Certificate</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>Continue Studying</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

