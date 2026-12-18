import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, CheckCircle2, RotateCcw, X, Sparkles,
  Award, HelpCircle, ArrowRight, AlertTriangle, BookOpen
} from 'lucide-react';
import { mcqAPI, gamificationAPI } from '../api/client';
import { playLevelUpChime, playSuccessChime, triggerConfettiBurst } from '../utils/audioSynth';

const DEFAULT_REVIEW_ITEMS = [
  {
    id: 'd1',
    prompt: "What is the primary physiological mechanism of Na+/K+ ATPase pump?",
    answer: "Electrogenic primary active transport pumping 3 Na+ ions out of the cell and 2 K+ ions into the cell per ATP hydrolyzed.",
    roman_urdu: "3 Na+ bahir aur 2 K+ andar pump hotay hain 1 ATP ke kharch par.",
    trap: "Confusing it with passive diffusion or reversing the ion ratios (e.g. saying 2 Na+ and 3 K+)."
  },
  {
    id: 'd2',
    prompt: "In K-Map Boolean reduction, which cells form a valid 4-corner group?",
    answer: "Cells m0, m2, m8, and m10 combine into the simplified term B'D'.",
    roman_urdu: "Chaar koney wrap-around group banatay hain: m0, m2, m8, m10.",
    trap: "Forgetting wrap-around adjacency and treating corners as isolated minterms."
  },
  {
    id: 'd3',
    prompt: "What is the normal reference range for adult serum Potassium (K+)?",
    answer: "3.5 to 5.0 mEq/L (or mmol/L).",
    roman_urdu: "Potassium 3.5 se 5.0 mEq/L hota hai; direct IV push kabhi nahi dena.",
    trap: "Omitting the mEq/L units or confusing with Sodium (135-145 mEq/L)."
  },
  {
    id: 'd4',
    prompt: "What is the worst-case time complexity of QuickSort when the pivot is chosen naively?",
    answer: "O(N^2) quadratic time when the array is already sorted or reverse-sorted.",
    roman_urdu: "Sorted array pe simple pivot se execution O(N^2) tak degrade ho jati hai.",
    trap: "Claiming QuickSort is always O(N log N) in all cases without randomized pivots."
  },
  {
    id: 'd5',
    prompt: "What is the clinical definition of Cardiac Preload?",
    answer: "The end-diastolic volume (EDV) or ventricular wall stretch immediately prior to systolic contraction.",
    roman_urdu: "Preload = Ventricle bharne ke baad phelawat (end-diastolic stretch).",
    trap: "Confusing Preload (filling stretch) with Afterload (resistance against ejection)."
  },
  {
    id: 'd6',
    prompt: "Why must dynamically allocated heap memory be set to nullptr after being freed?",
    answer: "To prevent Dangling Pointer dereferencing and Use-After-Free security vulnerabilities.",
    roman_urdu: "Memory free karne ke baad pointer ko nullptr karein taake use-after-free bug na bane.",
    trap: "Assuming free(ptr) automatically clears the pointer variable to null in C/C++."
  }
];

export default function DailyMemoryModal({ isOpen, onClose, onSuccess }) {
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const todayKey = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!isOpen) return;

    const loadReviewQueue = async () => {
      setIsLoading(true);
      try {
        const mistakeRes = await mcqAPI.getMistakes().catch(() => ({ data: [] }));
        const mistakes = Array.isArray(mistakeRes.data) ? mistakeRes.data : [];

        const queue = [];
        // Pull up to 3 real mistakes
        mistakes.slice(0, 3).forEach((m, idx) => {
          queue.push({
            id: `mistake-${m.id || idx}`,
            prompt: m.stem || "Review Question",
            answer: `Correct Option: ${m.correct_option}. ${m.explanation || ''}`,
            roman_urdu: "Ghalti dobara na dohrana: concept ko samajh kar yaad rakhein.",
            trap: "Read the question stem carefully, especially EXCEPT or NOT."
          });
        });

        // Fill remaining up to 6 items from curated deck
        for (let i = 0; queue.length < 6 && i < DEFAULT_REVIEW_ITEMS.length; i++) {
          queue.push(DEFAULT_REVIEW_ITEMS[i]);
        }

        setItems(queue);
        setCurrentIndex(0);
        setIsFlipped(false);
        setIsCompleted(false);
      } catch (e) {
        setItems(DEFAULT_REVIEW_ITEMS);
      } finally {
        setIsLoading(false);
      }
    };

    loadReviewQueue();
  }, [isOpen]);

  if (!isOpen) return null;

  const currentItem = items[currentIndex] || items[0];

  const handleNext = async (mastered = false) => {
    if (mastered) {
      playSuccessChime();
    }

    if (currentIndex < items.length - 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Completed all 6 items!
      setIsCompleted(true);
      playLevelUpChime();
      triggerConfettiBurst();

      try {
        await gamificationAPI.awardXP(
          75,
          'daily_memory_queue',
          'Completed 6 daily spaced-repetition cards & unlocked streak shield'
        );
        localStorage.setItem(`prepvault_streak_shield_${todayKey}`, 'true');
        if (onSuccess) onSuccess();
      } catch (e) {
        localStorage.setItem(`prepvault_streak_shield_${todayKey}`, 'true');
        if (onSuccess) onSuccess();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {!isCompleted ? (
          <div className="p-6 sm:p-7 space-y-5">
            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  Today's 3-Minute Memory Queue
                </h3>
                <p className="text-xs text-slate-500">
                  Item {currentIndex + 1} of {items.length} • Spaced Repetition + Mistake Review
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
              />
            </div>

            {/* Flashcard Body */}
            <div className="min-h-[220px] p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  Card {currentIndex + 1}
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {currentItem?.prompt}
                </p>
              </div>

              {/* Revealable Answer or Tap Prompt */}
              {isFlipped ? (
                <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-700 space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800">
                    <strong className="block text-[11px] uppercase font-bold text-emerald-700 dark:text-emerald-300">
                      Answer:
                    </strong>
                    <p className="leading-relaxed">{currentItem?.answer}</p>
                  </div>

                  {currentItem?.roman_urdu && (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800 text-[11px]">
                      <strong>Aasan Tip: </strong>
                      <span>{currentItem.roman_urdu}</span>
                    </div>
                  )}

                  {currentItem?.trap && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border border-rose-200/80 dark:border-rose-800 text-[11px]">
                      <strong>Examiner Trap: </strong>
                      <span>{currentItem.trap}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setIsFlipped(true)}
                    className="w-full py-2.5 rounded-xl bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition shadow-xs active:scale-95"
                  >
                    Tap to Reveal Answer →
                  </button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {isFlipped && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleNext(false)}
                  className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Need Review
                </button>
                <button
                  onClick={() => handleNext(true)}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>I Knew It! (+12 XP)</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Completion Screen */
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Daily Retention Cleared
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white font-heading">
                +75 XP &amp; Streak Shield Unlocked!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                You reviewed 6 high-yield memory items. Your daily habit streak is locked and 1 Streak Freeze Shield is banked!
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="font-semibold">Streak Shield Status:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Active Protection
              </span>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-lg shadow-brand-600/30 transition active:scale-95"
            >
              Back to Dashboard →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

